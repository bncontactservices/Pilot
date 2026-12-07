-- Paiement par Bictorys (DECISIONS §54) : droits (le client lit l'historique et la fin de période, n'écrit rien), fonctions
-- réservées à la clé de service, application d'un paiement (montant, idempotence, prolongation), expiration (lecture seule).
begin;


-- Bloc commun --------------------------------------------------------------
create extension if not exists pgtap with schema extensions;
create schema tests;
grant usage on schema tests to anon, authenticated, service_role;
create table tests.ids (cle text primary key, id uuid not null);
grant select, insert on tests.ids to anon, authenticated, service_role;
create function tests.id(p_cle text) returns uuid language sql stable
  as $$ select id from tests.ids where cle = p_cle $$;
create function tests.connecter(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create function tests.anonyme() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
end $$;
create function tests.service() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
  execute 'set local role service_role';
end $$;
create function tests.deconnecter() returns void language plpgsql as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
end $$;
grant execute on all functions in schema tests to anon, authenticated, service_role;
-- --------------------------------------------------------------------------

insert into tests.ids values
  ('admin1',   'a1000000-0000-4000-8000-000000000001'),
  ('lecteur1', 'a1000000-0000-4000-8000-000000000002'),
  ('editeur1', 'a1000000-0000-4000-8000-000000000003'),
  ('admin2',   'b2000000-0000-4000-8000-000000000001'),
  ('admin3',   'c3000000-0000-4000-8000-000000000001'),
  ('p1',   'a1000000-0000-4000-8000-000000000101'),
  ('pay1', 'd4000000-0000-4000-8000-000000000001'),
  ('pay2', 'd4000000-0000-4000-8000-000000000002'),
  ('pay3', 'd4000000-0000-4000-8000-000000000003'),
  ('pay4', 'd4000000-0000-4000-8000-000000000004'),
  ('pay5', 'd4000000-0000-4000-8000-000000000005');

insert into auth.users (id, email, raw_user_meta_data)
values (tests.id('admin1'), 'admin1@exemple.test', '{"organisation": "ONG Alpha"}');
insert into tests.ids select 'org1', org_id from public.memberships where user_id = tests.id('admin1');
insert into public.invitations (org_id, email, role, token_hash) values
  (tests.id('org1'), 'lecteur1@exemple.test', 'lecteur', encode(sha256('jeton-lecteur-org1-0123456789'::bytea), 'hex')),
  (tests.id('org1'), 'editeur1@exemple.test', 'editeur', encode(sha256('jeton-editeur-org1-0123456789'::bytea), 'hex'));
insert into auth.users (id, email, raw_user_meta_data) values
  (tests.id('lecteur1'), 'lecteur1@exemple.test', '{"invitation": "jeton-lecteur-org1-0123456789"}'),
  (tests.id('editeur1'), 'editeur1@exemple.test', '{"invitation": "jeton-editeur-org1-0123456789"}');
insert into auth.users (id, email, raw_user_meta_data)
values (tests.id('admin2'), 'admin2@exemple.test', '{"organisation": "PME Beta"}');
insert into tests.ids select 'org2', org_id from public.memberships where user_id = tests.id('admin2');
insert into auth.users (id, email, raw_user_meta_data)
values (tests.id('admin3'), 'admin3@exemple.test', '{"organisation": "Grande ONG"}');
insert into tests.ids select 'org3', org_id from public.memberships where user_id = tests.id('admin3');
update public.organisations set plan = 'enterprise' where id = tests.id('org3');
insert into public.projects (id, org_id, nom, date_debut, date_fin)
values (tests.id('p1'), tests.id('org1'), 'Projet Alpha', '2026-01-01', '2026-12-31');

select plan(62);

-- Fonctions réservées à la clé de service ---------------------------------------------------------------
select tests.connecter(tests.id('admin1'));
select throws_ok($$ select public.bictorys_appliquer_paiement(gen_random_uuid(), 'tr_pirate', true, 1, 'XOF') $$,
  '42501', null, 'un administrateur n''appelle pas bictorys_appliquer_paiement : il ne peut pas se donner un plan');
select throws_ok($$ select public.bictorys_expirer_acces() $$, '42501', null, 'ni bictorys_expirer_acces');
select throws_ok($$ insert into public.paiements (org_id, plan, periodicite, montant, devise, mode) values (tests.id('org1'), 'pro', 'annuelle', 1, 'XOF', 'live') $$,
  '42501', null, 'il ne crée aucun paiement');
select throws_ok($$ insert into public.acces_payes (org_id, plan, periodicite, periode_fin) values (tests.id('org1'), 'pro', 'annuelle', now() + interval '1 year') $$,
  '42501', null, 'ni ne s''attribue une période payée');
select tests.deconnecter();
select tests.anonyme();
select throws_ok($$ select public.bictorys_appliquer_paiement(gen_random_uuid(), 'tr_pirate', true, 1, 'XOF') $$, '42501', null, 'un anonyme non plus');
select throws_ok($$ select * from public.paiements $$, '42501', null, 'anonyme : l''historique des paiements est fermé');
select throws_ok($$ select * from public.acces_payes $$, '42501', null, 'anonyme : la période payée aussi');
select tests.deconnecter();

-- Création d'un paiement (Edge Function, clé de service) -----------------------------------------------
select tests.service();
select lives_ok($$ insert into public.paiements (id, org_id, plan, periodicite, montant, devise, mode, charge_id, cree_par)
  values (tests.id('pay1'), tests.id('org1'), 'starter', 'mensuelle', 16400, 'XOF', 'live', 'ch_1', tests.id('admin1')) $$,
  'service : enregistre un paiement Starter mensuel en attente');
select throws_ok($$ insert into public.paiements (org_id, plan, periodicite, montant, devise, mode) values (tests.id('org1'), 'pro', 'trimestrielle', 1, 'XOF', 'live') $$,
  '23514', null, 'la périodicité est mensuelle ou annuelle');
select throws_ok($$ insert into public.paiements (org_id, plan, periodicite, montant, devise, mode) values (tests.id('org1'), 'pro', 'annuelle', 0, 'XOF', 'live') $$,
  '23514', null, 'le montant est positif');
select tests.deconnecter();

-- Ce que les membres voient -----------------------------------------------------------------------------
select tests.connecter(tests.id('admin1'));
select is((select count(*) from public.paiements), 1::bigint, 'administrateur : lit l''historique des paiements de son organisation');
select lives_ok($$ select id, plan, periodicite, montant, devise, mode, statut, periode_debut, periode_fin, paye_le, created_at from public.paiements $$,
  'il lit le plan, le montant, le statut et la période');
select throws_ok($$ select charge_id from public.paiements $$, '42501', null, 'mais jamais l''identifiant Bictorys du paiement');
select throws_ok($$ select transaction_id from public.paiements $$, '42501', null, 'ni celui de la transaction');
select throws_ok($$ update public.paiements set statut = 'reussi' $$, '42501', null, 'il ne confirme pas lui-même un paiement');
select throws_ok($$ delete from public.paiements $$, '42501', null, 'ni ne le supprime');
select tests.deconnecter();
select tests.connecter(tests.id('editeur1'));
select is((select count(*) from public.paiements), 0::bigint, 'éditeur : ne voit pas l''historique des paiements');
select tests.deconnecter();
select tests.connecter(tests.id('admin2'));
select is((select count(*) from public.paiements), 0::bigint, 'administrateur d''une autre organisation : ne voit rien');
select tests.deconnecter();

-- Application d'un paiement -----------------------------------------------------------------------------
select tests.service();
select is(public.bictorys_appliquer_paiement(tests.id('pay1'), 'tr_1', false, 16400, 'XOF'), 'echoue', 'un paiement échoué est enregistré');
select is((select plan::text from public.organisations where id = tests.id('org1')), 'essai', 'sans changer le plan');
select is(public.bictorys_appliquer_paiement(tests.id('pay1'), 'tr_2', true, 100, 'XOF'), 'montant_different', 'un paiement réussi d''un autre montant n''active rien');
select is(public.bictorys_appliquer_paiement(tests.id('pay1'), 'tr_2', true, 16400, 'EUR'), 'montant_different', 'ni dans une autre devise');
select is((select plan::text from public.organisations where id = tests.id('org1')), 'essai', 'le plan est toujours « essai »');
select is(public.bictorys_appliquer_paiement(tests.id('pay1'), 'tr_2', true, 16400, 'XOF'), 'applique', 'le bon montant, dans la bonne devise, est appliqué');
select is((select plan::text from public.organisations where id = tests.id('org1')), 'starter', 'l''organisation passe en Starter');
select is((select statut || '/' || transaction_id from public.paiements where id = tests.id('pay1')), 'reussi/tr_2', 'le paiement est confirmé, avec sa transaction');
select is((select periode_fin from public.acces_payes where org_id = tests.id('org1')), now() + interval '1 month', 'la période payée court un mois à partir de maintenant');
select is(public.bictorys_appliquer_paiement(tests.id('pay1'), 'tr_2', true, 16400, 'XOF'), 'deja_traite', 'une confirmation reçue deux fois ne s''applique qu''une fois');
select is((select periode_fin from public.acces_payes where org_id = tests.id('org1')), now() + interval '1 month', 'la période n''est pas prolongée une seconde fois');
select is(public.bictorys_appliquer_paiement('00000000-0000-4000-8000-0000000000ff', 'tr_x', true, 16400, 'XOF'), 'paiement_inconnu', 'un paiement inconnu est signalé');

-- Payer avant l'échéance prolonge la période ---------------------------------------------------------------
insert into public.paiements (id, org_id, plan, periodicite, montant, devise, mode)
values (tests.id('pay2'), tests.id('org1'), 'starter', 'annuelle', 157450, 'XOF', 'live');
select is(public.bictorys_appliquer_paiement(tests.id('pay2'), 'tr_2', true, 157450, 'XOF'), 'transaction_deja_utilisee', 'une transaction ne paie qu''un seul paiement');
select is(public.bictorys_appliquer_paiement(tests.id('pay2'), 'tr_3', true, 157450, 'XOF'), 'applique', 'un second paiement Starter, annuel, est appliqué');
select is((select periode_debut from public.paiements where id = tests.id('pay2')), now() + interval '1 month', 'il commence à la fin de la période en cours');
select is((select periode_fin from public.acces_payes where org_id = tests.id('org1')), now() + interval '1 month' + interval '1 year', 'la période est prolongée d''un an');
select is((select periodicite from public.acces_payes where org_id = tests.id('org1')), 'annuelle', 'la période en cours est annuelle');
select tests.deconnecter();

select tests.connecter(tests.id('lecteur1'));
select is((select count(*) from public.acces_payes), 1::bigint, 'lecteur : voit la fin de la période payée de son organisation (bandeau d''échéance)');
select is((select count(*) from public.paiements), 0::bigint, 'mais pas l''historique des paiements');
select tests.deconnecter();
select tests.connecter(tests.id('admin2'));
select is((select count(*) from public.acces_payes), 0::bigint, 'administrateur d''une autre organisation : ne voit pas sa période payée');
select tests.deconnecter();

-- Échéance : lecture seule, données conservées -------------------------------------------------------------
select tests.service();
select is(public.bictorys_expirer_acces(), 0, 'avant l''échéance, l''expiration ne touche personne');
update public.acces_payes set periode_fin = now() - interval '1 minute' where org_id = tests.id('org1');
select is(public.bictorys_expirer_acces(), 1, 'après l''échéance, l''organisation est remise en lecture seule');
select is((select plan::text from public.organisations where id = tests.id('org1')), 'essai', 'elle repasse au plan « essai »');
select ok(not private.org_peut_ecrire(tests.id('org1')), 'elle est en lecture seule');
select is((select essai_fin from public.organisations where id = tests.id('org1')), now() - interval '1 minute', 'sa fin d''essai, passée, est la date d''échéance');
select is((select expire from public.acces_payes where org_id = tests.id('org1')), true, 'la période est marquée échue');
select is((select count(*) from public.projects where org_id = tests.id('org1')), 1::bigint, 'ses données sont conservées');
select is(public.bictorys_expirer_acces(), 0, 'une période échue n''est traitée qu''une fois');
select tests.deconnecter();
select tests.connecter(tests.id('editeur1'));
select throws_ok($$ insert into public.projects (org_id, nom, date_debut, date_fin) values (tests.id('org1'), 'Après échéance', '2026-01-01', '2026-12-31') $$,
  'P0001', 'ESSAI_EXPIRE', 'les écritures sont refusées par la base après l''échéance');
select tests.deconnecter();

-- Un paiement après l'échéance repart de maintenant ---------------------------------------------------------
select tests.service();
insert into public.paiements (id, org_id, plan, periodicite, montant, devise, mode)
values (tests.id('pay3'), tests.id('org1'), 'pro', 'annuelle', 354200, 'XOF', 'live');
select is(public.bictorys_appliquer_paiement(tests.id('pay3'), 'tr_4', true, 354200, 'XOF'), 'applique', 'un paiement Pro annuel après l''échéance est appliqué');
select is((select plan::text from public.organisations where id = tests.id('org1')), 'pro', 'l''organisation passe en Pro');
select ok(private.org_peut_ecrire(tests.id('org1')), 'elle peut de nouveau écrire');
select is((select periode_debut from public.paiements where id = tests.id('pay3')), now(), 'la période commence maintenant, pas à l''ancienne échéance');
select is((select expire from public.acces_payes where org_id = tests.id('org1')), false, 'la période n''est plus échue');

-- Un plan changé à la main n'est pas touché par l'échéance ---------------------------------------------------
update public.acces_payes set periode_fin = now() - interval '1 minute' where org_id = tests.id('org1');
update public.organisations set plan = 'starter' where id = tests.id('org1');
select is(public.bictorys_expirer_acces(), 0, 'un plan modifié depuis le paiement (virement) n''est pas remis en lecture seule');
select is((select plan::text from public.organisations where id = tests.id('org1')), 'starter', 'le plan reste celui choisi par l''équipe');

-- Plan activé à la main (enterprise) : jamais modifié ----------------------------------------------------------
insert into public.paiements (id, org_id, plan, periodicite, montant, devise, mode)
values (tests.id('pay4'), tests.id('org3'), 'starter', 'mensuelle', 16400, 'XOF', 'live');
select is(public.bictorys_appliquer_paiement(tests.id('pay4'), 'tr_5', true, 16400, 'XOF'), 'applique', 'un paiement d''une organisation enterprise est enregistré');
select is((select plan::text from public.organisations where id = tests.id('org3')), 'enterprise', 'son plan enterprise n''est pas modifié');
update public.acces_payes set periode_fin = now() - interval '1 minute' where org_id = tests.id('org3');
select is(public.bictorys_expirer_acces(), 0, 'son échéance ne la remet pas en lecture seule');
select ok(private.org_peut_ecrire(tests.id('org3')), 'elle reste en écriture');

-- Supprimer une organisation efface ses paiements ---------------------------------------------------------
insert into public.paiements (id, org_id, plan, periodicite, montant, devise, mode)
values (tests.id('pay5'), tests.id('org2'), 'pro', 'mensuelle', 32800, 'XOF', 'live');
select is(public.bictorys_appliquer_paiement(tests.id('pay5'), 'tr_6', true, 32800, 'XOF'), 'applique', 'l''organisation 2 paie un mois de Pro');
select tests.deconnecter();
select lives_ok($$ delete from public.organisations where id = tests.id('org2') $$, 'supprimer une organisation qui a payé');
select is((select count(*) from public.paiements where id = tests.id('pay5')), 0::bigint, 'ses paiements partent avec elle');
select is((select count(*) from public.acces_payes where org_id = tests.id('org2')), 0::bigint, 'et sa période payée aussi');

select * from finish();
rollback;
