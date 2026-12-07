# Placeholders

Tout contenu manquant ou provisoire. Règle d’or 2 du brief : aucune preuve inventée. Chaque ligne donne le fichier, l’emplacement et la valeur provisoire.

## Valeurs commerciales à valider

| Fichier | Emplacement | Valeur provisoire | À faire |
|---|---|---|---|
| `src/lib/constants.ts` | `PRIX_MENSUEL_EUR`, `PRIX_ANNUEL_EUR` | Starter 25 € par mois ou 240 € par an, Pro 50 € par mois ou 540 € par an | À valider avec vous. Le paiement en ligne par Bictorys facture leur équivalent en FCFA (`PRIX_XOF` dans `supabase/functions/_shared/bictorys.ts`, `DECISIONS.md` §54) : un test vérifie que les deux restent alignés |
| `src/lib/constants.ts` | `TAUX_EUR_XOF` | 655,957 | Parité fixe officielle euro / franc CFA, pour l'équivalent indicatif affiché |
| `src/lib/constants.ts` | `DUREE_ESSAI_JOURS` | 14 | Valider ; à garder égal à `private.duree_essai_jours()` dans la migration |

## Contact et identité (variables d'environnement, `.env.local` et Vercel)

| Variable | État | Effet tant qu'elle est vide |
|---|---|---|
| `VITE_EDITEUR_NOM` | **BPrestations** (fourni) | Le nom de l'éditeur n'est pas affiché dans le pied de page ni les pages légales |
| `VITE_CONTACT_EMAIL` | **fourni** | Les liens « Écrire par e-mail » ne sont pas affichés |
| `VITE_WHATSAPP_NUMBER` | **fourni** | Les boutons WhatsApp ne sont pas affichés |
| `VITE_SITE_URL` | **vide : adresse publique à fournir** | Pas de sitemap, de `canonical`, de `og:url` ni d'`og:image` (adresses absolues obligatoires) |
| `VITE_PLAUSIBLE_DOMAIN` | vide : compte Plausible à créer | Aucune mesure d'audience |
| `VITE_TURNSTILE_SITE_KEY` | **fourni** (5 décembre 2026 : widget Cloudflare « Pilot M&E - contact », mode Managed, `pilotme.org` et `www.pilotme.org`) | Pas de vérification anti-robot (le champ piège et la limite de débit restent actifs) |
| `VITE_DEMO_URL` | vide | Sans effet : la démo de la landing est le tableau de bord animé |

Ces trois variables fournies doivent aussi être définies **dans Vercel** : elles sont lues à la construction. Le compte Vercel existe ; l'état du projet (déploiement, domaine, variables) n'est pas vérifié : le connecteur n'a pas encore l'autorisation d'accéder à votre équipe Vercel.

## Secrets des Edge Functions (Supabase > Edge Functions > Secrets)

| Secret | État | Effet tant qu'il est vide |
|---|---|---|
| `RESEND_API_KEY`, `EMAIL_FROM` (invitations, **et rapport de suivi par e-mail du Lot 4b**) | **Posés.** Domaine `mail.pilotme.org` vérifié chez Resend le 30 novembre 2026 ; expéditeur `Pilot M&E <no-reply@mail.pilotme.org>`, vu dans les e-mails envoyés (exemple de rapport et notifications de demande délivrés, voir DECISIONS §51) | Ni invitation, ni notification de demande, ni rapport de suivi par e-mail (la carte « Rapport de suivi par e-mail » reste masquée). Pour un premier essai : `EMAIL_FROM` = `Pilot M&E <onboarding@resend.dev>`, qui ne livre qu'à l'adresse du propriétaire du compte Resend |
| `CONTACT_EMAIL` | **posé** (notifications de demande reçues le 5 décembre 2026) | Les demandes sont seulement enregistrées dans la table `leads` |
| `TURNSTILE_SECRET_KEY`, `IP_HASH_SALT` | `TURNSTILE_SECRET_KEY` **posé** le 5 décembre 2026 (un faux jeton est refusé, DECISIONS §51) ; `IP_HASH_SALT` facultatif | Pas de vérification Turnstile ; l'empreinte des IP utilise la clé service |

## Identité et preuves

| Élément | État |
|---|---|
| Nom du fondateur / éditeur | **BPrestations** (fourni). Dans le deck : initiales « BP », photo et parcours à compléter |
| Logo | **Monogramme retenu** (une jauge segmentée) : `src/components/brand/Logo.tsx`, `public/favicon.svg`, `public/images/og.png`. À remplacer si vous avez votre propre logo |
| Chiffres clés | Aucun affiché. Un chiffre de résultat (temps gagné) n'apparaîtra que fourni avec sa source |
| Témoignages | Aucun : la landing présente le programme pilotes (« Bientôt ») |
| Photos | Aucune : le hero est un fond sombre, aucune photo ne peut passer pour celle d'un client |
| Vidéo de démonstration | Non fournie : la démo est le tableau de bord réel animé, sur des données de démonstration étiquetées |
| Secteurs ciblés, expertise du fondateur | Non fournis |

## Affirmations de la landing à valider ou à mesurer

| Texte (clé i18n) | Statut |
|---|---|
| « Saisir en 30 secondes » (`landing.solution.saisir`) | Objectif du brief, **à mesurer** chez les pilotes |
| « Notre objectif est de moins de 5 minutes » (FAQ `demarrer`) | Objectif, chronométré par le parcours de bout en bout du Lot 1d |
| « Nous répondons en jours ouvrés » (FAQ `support`) | Engagement du support : **à valider** (horaires, délai) |
| Sauvegardes quotidiennes (FAQ `securite`) | **Phrase retirée** : vraie seulement avec Supabase Pro. À remettre une fois activé |
| Conformité à la loi sénégalaise n° 2008-12 (FAQ `securite`) | **Phrase retirée** : à faire valider par un juriste |
| Chiffrement « au repos chez notre hébergeur, dans l'Union européenne (Irlande) » | Exact pour le projet actuel (eu-west-1). À revoir si la région change |
| Prix (Starter 25 € et Pro 50 € par mois ; en annuel 240 € et 540 €, soit −20 % et −10 %), équivalent FCFA indicatif, essai de 14 jours | À valider (voir « Valeurs commerciales »). Paiement en ligne par Bictorys en FCFA, à la parité fixe (§54) |

## Présentation client (`/deck`, `src/components/deck/Diapos.tsx`)

Depuis le 28 novembre 2026, `/deck` n'est plus un pitch investisseur mais une **présentation pour les prospects** (12 diapositives, `DECISIONS.md` §38). Les diapositives investisseur (marché TAM/SAM, revenu récurrent, demande de financement) sont retirées, et avec elles leurs champs « à compléter ». `/deck?pour=Nom de l'organisation` ajoute « Préparé pour … » sur la première diapositive (et donc dans le PDF).

| Diapositive | Élément | État |
|---|---|---|
| 1 Titre, 11 Le fondateur, 12 Prochaine étape | Nom du fondateur | **Retiré sur votre demande (30 novembre 2026)** : la présentation ne donne ni votre nom ni vos initiales. La diapositive 1 dit « Présentation · mois année », la 11 « Construit par un praticien du suivi-évaluation », la 12 garde le logo, l'e-mail, WhatsApp et le site |
| 11 Le fondateur | Parcours | **Anonymisé sur votre demande (30 novembre 2026)** : « une agence publique sénégalaise » (depuis 2024), « un cabinet de conseil » (2023 - 2024, évaluations pour des bailleurs comme la GIZ, l'USAID ou Oxfam), « une banque de la zone UMOA » (2020 - 2022), Master 2 en économétrie appliquée sans nom d'université, certifications AFD, Save the Children et Power BI. Ni nom, ni initiales, ni photo |
| 2 Le constat | « Scène type » du lundi 17 h | Illustration, étiquetée comme telle : pas un cas client |
| 4, 5, 7 | Indicateurs, Gantt, taux d'avancement | Projet exemple, étiqueté « Données de démonstration » ; mêmes composants et mêmes calculs que l'application (`src/lib/demo-deck.ts`) |
| 8, 10, 12 | « Une démonstration de 30 minutes » et le **Démarrage accompagné** (une heure avec le fondateur : import du fichier Excel, cadre logique, objectif du premier rapport PDF en fin de séance ; inclus dans l'essai) | Offres de votre part, ajoutées le 29 novembre 2026 (approche Hormozi) : à tenir. La garantie de remboursement et la limite de cinq démarrages par mois ne figurent **pas** dans la présentation tant que vous ne les avez pas décidées |
| 10 L'offre | Prix, FCFA, prix annuels | Les mêmes que la landing : Starter 25 € par mois ou 240 € par an (−20 %), Pro 50 € par mois ou 540 € par an (−10 %). Aligné le 29 novembre 2026 (`DECISIONS.md` §39) ; le PDF de `marketing/` a été régénéré |
| 12 Prochaine étape | Adresse du site | Affichée seulement si `VITE_SITE_URL` est défini (c'est le cas sur Vercel ; le PDF de `marketing/` a été produit avec l'adresse de production) |

## Pages légales (`src/pages/legal/`)

Trois pages, rédigées en entier sur la base de la loi sénégalaise n° 2008-12 (données personnelles), de la loi n° 2008-08 et du décret n° 2008-718 (transactions et commerce électroniques) : **mentions légales**, **politique de confidentialité**, **conditions générales d'utilisation** (`/conditions-utilisation`, nouvelle). Chacune est datée (`src/lib/legal.ts`) et porte « provisoire, à valider par un juriste ». Ce qui n'est pas établi s'affiche « [... — à compléter] » sur fond orangé : **je n'invente aucun fait juridique**.

### À fournir par vous (faits)

| Page | Valeurs |
|---|---|
| Mentions légales | Sans ligne de version ni mention « provisoire, à valider par un juriste » (retirées sur votre demande, comme sur les conditions d'utilisation et sur la politique de confidentialité : plus aucune page légale ne les affiche). Réduites aux rubriques de Farata.net (`DECISIONS.md` §34). Siège social : « Dakar, Sénégal », donné par vous le 27 novembre 2026 (sans adresse de rue). Tribunaux compétents : « Dakar », donné par vous le même jour (l'article 18 des conditions d'utilisation garde son champ « ville de la juridiction » à compléter). Statut : « Entreprise individuelle », donné par vous le même jour. Ligne « Éditeur » remise (variable `VITE_EDITEUR_NOM`, que les conditions et la confidentialité citent). Plus rien à compléter dans cette page, sauf l'éditeur et l'e-mail de contact tant que `VITE_EDITEUR_NOM` et `VITE_CONTACT_EMAIL` manquent (le directeur ou la directrice de la publication est dit « le gérant ou la gérante », sans nom, comme chez Farata), e-mail de contact (variable `VITE_CONTACT_EMAIL`). L'adresse de Vercel (440 N Barranca Avenue #4133, Covina, CA 91723) vient de l'avis de confidentialité de Vercel, lu le 27 novembre 2026. **Retirés sur votre demande** : raison sociale, capital, RCCM, NINEA, téléphone et WhatsApp, adresse postale, Supabase comme hébergeur des données (toujours cité dans la politique de confidentialité), prix, responsabilité et signalement (article 13 des conditions d'utilisation) |
| Confidentialité | Plus aucun champ à compléter dans cette page (l'e-mail de contact vient de `VITE_CONTACT_EMAIL`). Le recours à la CDP et le numéro de déclaration ont été supprimés de la rubrique « Vos droits » sur votre demande, et la rubrique d'hébergement ne parle plus du transfert hors du Sénégal (`DECISIONS.md` §36 et §37). **La déclaration à la CDP reste à faire** (voir la liste des démarches plus bas) : la politique n'en parle plus |
| Conditions d'utilisation | Tribunaux de Dakar (article 18, donné par vous le 27 novembre 2026) ; la mention du courrier et de l'adresse postale (article 19) est supprimée sur votre demande. La phrase « et s'entendent hors taxes ou toutes taxes comprises » de l'article 5 a été supprimée sur votre demande : les conditions ne disent plus si les prix sont hors taxes ou toutes taxes comprises (à trancher avec le juriste et la TVA) |

### Démarches à accomplir par vous (je ne peux pas les faire)

1. **Déclarer le traitement à la CDP avant l'ouverture au public** (loi 2008-12, art. 18 et 22) : seul le récépissé autorise la mise en œuvre ; la déclaration doit mentionner le transfert vers un pays tiers (ici l'Irlande). Le numéro du récépissé alimente la politique de confidentialité.
2. **Accepter les contrats de traitement des données** (DPA) proposés par Supabase, Vercel, Resend et Cloudflare (Turnstile, depuis le 5 décembre 2026) : la loi exige un contrat écrit avec chaque sous-traitant (art. 39 et 70).
   - **Cloudflare** (vérifié le 5 décembre 2026 sur ses pages officielles) : rien à signer. Son DPA est intégré par référence au « Self-Serve Subscription Agreement », accepté à la création du compte, et inclut les clauses contractuelles types de l'UE pour les transferts hors d'Europe. Dernière version trouvée : v6.4 du 3 avril 2026, à télécharger depuis https://www.cloudflare.com/trust-hub/gdpr/ et à garder avec les autres contrats, comme preuve. Une case d'acceptation existerait dans les réglages du compte (« Configurations » > « Preferences », d'après la communauté, non officiel) : à cocher si elle est présente. Un exemplaire signé n'est à demander à Cloudflare que si un contrôle l'exige.
   - Données traitées par Cloudflare : adresse IP et données techniques du navigateur, le temps de la vérification anti-robot du formulaire de contact. Cloudflare est une société américaine au réseau mondial : à citer aussi parmi les transferts dans la déclaration à la CDP (point 1). La politique de confidentialité le mentionne déjà.
3. **Faire valider les textes par un juriste sénégalais** (voir ci-dessous).

### Choix proposés par défaut, à confirmer

Ce sont des décisions commerciales ou de gestion, écrites dans les textes par souci de complétude. Elles se changent en un endroit (`src/lib/legal.ts` pour les durées, les pages pour le reste).

| Choix | Valeur proposée |
|---|---|
| Suppression des données après fermeture du compte | 90 jours (ou plus tôt sur demande écrite) |
| Consultation et export après la fin de l'abonnement ; remise d'une copie sur demande | 30 jours ; 30 jours |
| Conservation des demandes de contact | 24 mois après le dernier échange |
| Préavis avant modification des conditions ou des prix | 30 jours, par e-mail à l'administrateur |
| Paiement | Virement, d'avance pour la période, à réception de la facture. Le paiement en ligne par Bictorys est construit mais pas encore actif (`DECISIONS.md` §54) : au passage en réel, changer l'article 5 et citer Bictorys dans la politique de confidentialité |
| Impayé | Suspension de l'écriture puis résiliation 15 jours après rappel écrit |
| Renouvellement | Tacite, sur paiement ; résiliation à tout moment, effective en fin de période, période commencée non remboursée |
| Mise en demeure avant résiliation pour manquement | 15 jours |
| Plafond de responsabilité | Sommes payées sur les 12 derniers mois ; rien de dû pour un dommage subi pendant l'essai gratuit |
| Litiges | Droit sénégalais, phase amiable de 30 jours |
| Sauvegardes | Aucun engagement de restitution (Supabase Pro n'est pas activé) |
| Réponse aux demandes de droits | 1 mois (c'est le délai de la loi pour la rectification et la suppression ; appliqué aussi à l'accès) |

### À faire valider par un juriste

- Le **régime du transfert vers l'Irlande** (art. 49 à 51 : « niveau de protection suffisant », information préalable de la CDP, autorisation si le niveau est jugé insuffisant). La loi ne donne pas de liste de pays adéquats.
- La qualification de Pilot M&E : **responsable du traitement** pour les comptes et les demandes de contact, **sous-traitant** pour les données saisies par les organisations ; la clause de sous-traitance de l'article 9 des conditions.
- Le statut d'**éditeur ou d'hébergeur** (loi 2008-08, art. 3 et 5) et la procédure de signalement de contenus illicites.
- La limitation de responsabilité, le renouvellement tacite, le choix du droit sénégalais et de la juridiction.
- Que la loi 2008-12 n'ait pas été modifiée ou remplacée : un projet de réforme est évoqué depuis 2019 et rien n'indique qu'il soit voté, mais je n'ai pas pu le confirmer.
- Le service est présenté comme **réservé aux professionnels** : les règles propres aux consommateurs (rétractation de 7 jours ouvrables, décret 2008-718, art. 12 et suivants) ne sont donc pas reprises.

**Acceptation à l'inscription** : une case à cocher (jamais précochée) est obligatoire ; la version acceptée est transmise avec l'inscription et **la base l'enregistre dans le profil avec sa propre horloge** (`profiles.conditions_version` et `conditions_acceptees_le`, que le client ne peut pas modifier). Les comptes créés avant ce changement, ou hors formulaire, ont NULL. Pour retrouver qui a accepté quoi : `select p.email, p.conditions_version, p.conditions_acceptees_le from public.profiles p order by p.conditions_acceptees_le;` dans l'éditeur SQL. À chaque nouvelle version des textes, changer `VERSION_CONDITIONS` dans `src/lib/legal.ts` (c'est aussi la date affichée en haut des pages) ; il n'existe pas encore de réacceptation demandée aux comptes existants.

**Fichiers d'un projet supprimé** : la suppression d'un document ou d'un projet retire maintenant aussi les fichiers du stockage, par l'application, avec rattrapage automatique si cela échoue (`DECISIONS.md` section 18). Reste à faire à la main, pour **la fermeture d'un compte** (suppression « fichiers compris » sous 90 jours, ou sur demande de l'administrateur), car la suppression d'une organisation entière ne passe pas par l'application :

1. Dans l'éditeur SQL : supprimer l'organisation, ce qui supprime ses données en cascade et inscrit les chemins de ses fichiers dans la file : `delete from public.organisations where id = '<identifiant de l'organisation>';`
2. Dans le tableau de bord Supabase, Storage, bucket `documents` : supprimer le dossier portant l'identifiant de l'organisation.
3. Vider la file de ces chemins : `delete from private.fichiers_a_retirer where org_id = '<identifiant de l'organisation>';`

Sauvegardez ou remettez d'abord à l'administrateur l'export de ses données si elles lui sont dues (30 jours après la fin de l'abonnement, conditions d'utilisation, article 8). Les chemins d'une organisation dont l'essai est terminé restent en attente, avec leurs fichiers, jusqu'à ce qu'elle puisse écrire à nouveau ou que vous la supprimiez.

## Cœur suivi-évaluation (Lot 2)

| Élément | État |
|---|---|
| Projet d'exemple | Données **fictives**, étiquetées « Exemple » partout où elles s'affichent |
| Export PDF d'un état d'avancement | Non fait : à décider |
| Quota de stockage de fichiers par plan | Aucun : seule la limite de 20 Mo par fichier existe |
| Nettoyage des fichiers d'un projet supprimé | Fait (file en base, vidée par l'application) ; la fermeture d'un compte reste manuelle (voir ci-dessus) |

## Finances et budgets (Lot 3a)

| Élément | État |
|---|---|
| Budget et dépenses du projet exemple | Données **fictives** (250 000 000 FCFA sur trois exercices, fournisseurs suivis de « (fictif) »), comme le reste de l'exemple |
| Devise | Celle du projet ; aucune conversion entre devises. Un programme ne somme jamais les montants de ses projets (ils peuvent avoir des devises différentes) : il consolide les taux |
| Qui écrit | **Les dépenses sont réservées aux administrateurs** (votre choix du 25 novembre) ; le budget (lignes par poste et par année) reste géré par les admins et les éditeurs ; éditeurs et lecteurs consultent et téléchargent les justificatifs |
| Postes de dépense | Texte libre, avec suggestion des postes déjà utilisés. Pas de plan comptable ni de catégories de bailleur : à décider avec les clients pilotes |
| Export | Non fait : pas d'export PDF ni Excel du budget et des dépenses, ni d'import de budget par fichier |
| Rapport PDF du projet | Ne contient pas encore la partie financière |

## Composantes et planning (Lot 3b)

| Élément | État |
|---|---|
| Composantes du projet exemple | Quatre composantes **fictives** dont les dates et le statut se déduisent des activités de l'exemple |
| Définition | Une composante est un axe du projet (un groupe de résultats ou de travaux), distinct d'une phase (macro-période), d'une étape (jalon daté) et d'une prochaine étape (action de court terme) |
| Avancement d'une composante | Moyenne de l'avancement de ses activités du plan de travail (hors annulées) ; sans activité, pas de taux |
| Rattachement | Une activité appartient à une composante au plus, choisie dans le formulaire du plan de travail ; le cadre logique et les réalisations ne sont pas reliés aux composantes |
| Export | Pas d'export du planning (image ou PDF) : à décider avec les clients pilotes |

## Acteurs et bénéficiaires (Lot 3c)

| Élément | État |
|---|---|
| Acteurs du projet exemple | Quatre acteurs **fictifs** (leur nom dit « fictif »), marqués « Exemple » et **retirés de l'annuaire** quand le projet exemple est supprimé |
| Annuaire | Propre à l'organisation ; un acteur peut intervenir dans plusieurs projets, avec un rôle par projet. Créer et modifier : admins et éditeurs ; **supprimer : admins** (cela retire aussi ses rôles) |
| Coordonnées d'un acteur | Nom, fonction ou service à contacter, e-mail et téléphone, **saisis par l'organisation** : ce sont des données personnelles de tiers si une personne est nommée. La page « Confidentialité » le dit ; elle reste provisoire (à faire relire par un juriste) |
| **Bénéficiaires** | **Aucune fiche nominative** : seulement des effectifs agrégés par période, catégorie, sexe et tranche d'âge. Si un client demande des fiches nominatives, c'est une décision à part : base légale, permissions renforcées, déclaration à la CDP |
| Tranches d'âge | Fixes (0-4, 5-14, 15-24, 25-59, 60 et plus, non précisé) pour que les ventilations restent comparables d'un projet à l'autre : à valider avec les clients pilotes |
| Lieu | Texte libre en attendant le référentiel de localités du sous-lot 3d |
| Cumul des effectifs | Présenté comme tel, avec l'avertissement qu'une même personne peut être comptée à chaque période ; la synthèse par défaut porte sur une seule période |
| Export | Pas d'export des acteurs ni des effectifs |

## Rapport de programme (Lot 3e)

| Élément | État |
|---|---|
| Rapport PDF consolidé d'un programme | Construit : avancement consolidé (résultats, physique, financier), tableau des projets, points d'attention. Reste disponible pour tous les rôles, y compris après la fin d'essai |
| Consolidation | **Moyenne simple** des taux des projets, sans pondération, comme sur la page du programme ; le rapport le dit. Les montants de projets de devises différentes ne sont jamais additionnés |
| **Rapports automatiques programmés** | **Non construits.** Ils exigent un domaine d'envoi vérifié chez Resend (aucun domaine n'est enregistré, voir plus haut), un planificateur côté Supabase et un consentement des destinataires. Ils restent annoncés « Bientôt » sur la landing |
| Vérification réelle | Jouée le 25 novembre 2026 avec de vrais comptes (administrateur et lecteur) : téléchargement d'un vrai PDF, contenu regardé, accessibilité de la page, téléphone 375 px, et après la fin d'essai. Annoncé « Disponible » sur la landing |

## Localités, zones et carte (Lot 3d)

| Élément | État |
|---|---|
| Référentiel de la plateforme | **Vide, volontairement** : aucune localité n'est préchargée (le référentiel de Yoff livré d'abord a été retiré, `DECISIONS.md` §32). Le mécanisme existe encore (lignes sans organisation, lecture seule pour le client) : il ne servirait qu'à charger plus tard un jeu de données complet, daté et sourcé |
| Localités de l'organisation | Créées par les admins et éditeurs (nom, niveau, rattachement, coordonnées et source facultatives) : c'est la seule source de localités. Le projet exemple n'a plus de zone |
| Fond de carte | OpenStreetMap (gratuit, usage raisonnable, sans garantie). Pour un fournisseur sous contrat : `VITE_CARTE_TUILES_URL` **et** `img-src` dans `vercel.json` |
| Politique de confidentialité | Dit que la carte charge des images depuis OpenStreetMap (adresse IP visible). À faire relire avec le reste par un juriste |

## Paiement en ligne et rapports programmés (décisions du 25 novembre 2026)

| Élément | État |
|---|---|
| Rapports automatiques programmés | **Reportés.** Resend n'a aucun domaine ; il faut un domaine dont vous gérez le DNS, une clé d'API posée par vous en secret Supabase, et `pg_cron` + `pg_net` à activer. Destinataires prévus : les membres de l'organisation, par choix |
| Paiement en ligne | **Stripe abandonné le 7 décembre 2026** : compte en France, impossible pour une entreprise au Sénégal ; secrets et trois fonctions `stripe-…` supprimés par vous le même jour (vérifié : 404). **Bictorys construit, en attente de votre compte** (Mobile Money et carte, en FCFA, paiement d'avance par période, sans prélèvement automatique ; `DECISIONS.md`, section 54). Rien n'est visible dans l'application tant que Bictorys n'est pas configuré ; en mode test, seulement pour les organisations de `BICTORYS_ORGS_TEST`. Il manque, de votre part : le compte Bictorys et les réponses sur l'éligibilité d'une entreprise individuelle, les commissions, les cartes étrangères et le versement sur compte bancaire ; les secrets `BICTORYS_SECRET_KEY`, `BICTORYS_MODE`, `BICTORYS_WEBHOOK_SECRET`, `BICTORYS_ORGS_TEST` posés par vous ; le point d'entrée déclaré chez Bictorys. De mon côté, sur votre accord : appliquer la migration et déployer les deux fonctions. Pas de rappel par e-mail avant l'échéance (bandeau seulement). La landing et les conditions disent encore « par virement » : elles changeront après un vrai paiement de test |

## Page d’accueil

La landing complète est en place (Lot 1c) et distingue désormais ce qui est disponible de ce qui est annoncé « Bientôt » (Lot 2d). Restent à fournir pour l'améliorer : adresse publique, témoignages et chiffres sourcés des pilotes, vidéo, logo définitif.
