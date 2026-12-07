-- =============================================================================
-- Pilot M&E — Migration : paiement en ligne par Bictorys (Wave, Orange Money, carte…), en remplacement de Stripe
-- Voir DECISIONS.md, section 54.
--
-- Principe : un paiement par période, pas d'abonnement prélevé. L'administrateur paie un mois ou un an de Starter ou de
-- Pro sur la page de paiement de Bictorys ; quand Bictorys confirme le paiement, l'organisation passe au plan payé jusqu'à
-- la fin de la période. Payer avant la fin prolonge la période en cours. À l'échéance, sans nouveau paiement,
-- l'organisation passe en lecture seule (plan « essai » à la fin passée), comme à la fin d'un essai : rien n'est supprimé.
--
-- Choix :
--   - **Aucune écriture du client.** Les paiements sont créés par l'Edge Function bictorys-paiement (clé de service) et
--     confirmés par bictorys-webhook via bictorys_appliquer_paiement(), réservée à service_role.
--   - Le montant attendu est enregistré à la création du paiement : un paiement confirmé pour un autre montant ou une
--     autre devise n'active rien.
--   - Idempotence : un paiement déjà confirmé ne s'applique pas deux fois, et une transaction Bictorys ne sert qu'à un
--     seul paiement.
--   - Une organisation « enterprise » ne change jamais de plan (activé à la main).
--   - L'expiration passe par pg_cron, tous les quarts d'heure : au plus quinze minutes d'accès en plus. Elle ne touche une
--     organisation que si son plan est encore celui qui a été payé, et une seule fois par période (colonne expire).
--   - Les tables Stripe (abonnements, evenements_stripe) restent en place, vides : plus rien ne les écrit.
-- =============================================================================

create table public.paiements (
  -- Sert aussi de référence chez Bictorys (merchantReference) : la confirmation retrouve le paiement par cet identifiant.
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations (id) on delete cascade,
  plan public.plan_choisi not null,
  periodicite text not null check (periodicite in ('mensuelle', 'annuelle')),
  montant integer not null check (montant > 0),
  devise text not null check (devise ~ '^[A-Z]{3}$'),
  mode text not null check (mode in ('test', 'live')),
  charge_id text check (char_length(charge_id) between 1 and 200),
  transaction_id text unique check (char_length(transaction_id) between 1 and 200),
  statut text not null default 'initie' check (statut in ('initie', 'reussi', 'echoue')),
  periode_debut timestamptz,
  periode_fin timestamptz,
  paye_le timestamptz,
  cree_par uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index paiements_org_idx on public.paiements (org_id, created_at desc);

-- La période payée en cours (ou la dernière) de chaque organisation.
create table public.acces_payes (
  org_id uuid primary key references public.organisations (id) on delete cascade,
  plan public.plan_choisi not null,
  periodicite text not null check (periodicite in ('mensuelle', 'annuelle')),
  periode_fin timestamptz not null,
  -- Vrai une fois l'échéance passée et l'organisation remise en lecture seule.
  expire boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger t90_updated_at before update on public.paiements
  for each row execute function private.maj_updated_at();
create trigger t90_updated_at before update on public.acces_payes
  for each row execute function private.maj_updated_at();

-- Droits ------------------------------------------------------------------------------------------------------
revoke all on public.paiements, public.acces_payes from anon, authenticated;
-- Les administrateurs lisent l'historique des paiements, jamais les identifiants Bictorys ni l'auteur.
grant select (id, org_id, plan, periodicite, montant, devise, mode, statut, periode_debut, periode_fin, paye_le, created_at)
  on public.paiements to authenticated;
-- Tous les membres voient la fin de la période payée (bandeau d'échéance).
grant select (org_id, plan, periodicite, periode_fin, expire, updated_at) on public.acces_payes to authenticated;
grant select, insert, update, delete on public.paiements, public.acces_payes to service_role;

alter table public.paiements enable row level security;
alter table public.acces_payes enable row level security;
create policy "paiements : lecture par les admins" on public.paiements
  for select to authenticated using (private.est_admin(org_id));
create policy "acces_payes : lecture par les membres" on public.acces_payes
  for select to authenticated using (private.is_org_member(org_id));

-- Fonctions réservées à la clé de service ----------------------------------------------------------------------

-- Applique la confirmation d'un paiement (vérifiée auprès de Bictorys par l'Edge Function). Renvoie :
--   applique | deja_traite | echoue | paiement_inconnu | transaction_deja_utilisee | montant_different
create function public.bictorys_appliquer_paiement(
  p_paiement uuid,
  p_transaction text,
  p_reussi boolean,
  p_montant integer,
  p_devise text
)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_p public.paiements;
  v_acces public.acces_payes;
  v_debut timestamptz := now();
  v_fin timestamptz;
  v_plan_org public.plan_org;
begin
  select * into v_p from public.paiements p where p.id = p_paiement for update;
  if not found then
    return 'paiement_inconnu';
  end if;
  if v_p.statut = 'reussi' then
    return 'deja_traite';
  end if;
  if exists (select 1 from public.paiements p where p.transaction_id = p_transaction and p.id <> v_p.id) then
    return 'transaction_deja_utilisee';
  end if;

  if not p_reussi then
    update public.paiements set statut = 'echoue', transaction_id = p_transaction where id = v_p.id;
    return 'echoue';
  end if;
  if p_montant is distinct from v_p.montant or p_devise is distinct from v_p.devise then
    return 'montant_different';
  end if;

  -- Un paiement du même plan avant l'échéance prolonge la période en cours ; sinon la période commence maintenant.
  select * into v_acces from public.acces_payes a where a.org_id = v_p.org_id for update;
  if found and not v_acces.expire and v_acces.periode_fin > now() and v_acces.plan = v_p.plan then
    v_debut := v_acces.periode_fin;
  end if;
  v_fin := v_debut + case v_p.periodicite when 'mensuelle' then interval '1 month' else interval '1 year' end;

  update public.paiements set
    statut = 'reussi', transaction_id = p_transaction, paye_le = now(), periode_debut = v_debut, periode_fin = v_fin
  where id = v_p.id;
  insert into public.acces_payes (org_id, plan, periodicite, periode_fin, expire)
  values (v_p.org_id, v_p.plan, v_p.periodicite, v_fin, false)
  on conflict (org_id) do update set
    plan = excluded.plan, periodicite = excluded.periodicite, periode_fin = excluded.periode_fin, expire = false;

  select o.plan into v_plan_org from public.organisations o where o.id = v_p.org_id for update;
  if v_plan_org <> 'enterprise' then
    update public.organisations set plan = v_p.plan::text::public.plan_org where id = v_p.org_id;
  end if;
  return 'applique';
end
$$;

-- Remet en lecture seule les organisations dont la période payée est échue. Renvoie le nombre d'organisations touchées.
create function public.bictorys_expirer_acces()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_nombre integer;
begin
  with echues as (
    update public.acces_payes a set expire = true
    where not a.expire and a.periode_fin <= now()
    returning a.org_id, a.plan, a.periode_fin
  )
  update public.organisations o
  -- La fin d'essai prend la date d'échéance (passée) : c'est elle que l'application affiche en lecture seule.
  set plan = 'essai', essai_fin = e.periode_fin
  from echues e
  where o.id = e.org_id and o.plan::text = e.plan::text;
  get diagnostics v_nombre = row_count;
  return v_nombre;
end
$$;

revoke all on function public.bictorys_appliquer_paiement(uuid, text, boolean, integer, text)
  from public, anon, authenticated;
revoke all on function public.bictorys_expirer_acces() from public, anon, authenticated;
grant execute on function public.bictorys_appliquer_paiement(uuid, text, boolean, integer, text) to service_role;
grant execute on function public.bictorys_expirer_acces() to service_role;

-- Planificateur : pg_cron existe sur Supabase mais pas sur le Postgres embarqué des tests locaux.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    -- Un nom de tâche identique remplace l'ancienne : la migration peut être rejouée.
    perform cron.schedule('bictorys-expiration', '*/15 * * * *', 'select public.bictorys_expirer_acces()');
  end if;
end
$$;
