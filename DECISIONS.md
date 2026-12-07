# Décisions

Format : décision, raison, alternative écartée. Les sections 1 et 2 viennent du brief v3 (section 3.1) et des réponses de démarrage ; la section 3 liste les choix faits pendant la construction du Lot 0.

## 1. Réponses aux questions de démarrage

| Question | Réponse |
|---|---|
| Identité | Pilot M&E, baseline « Pilotez vos projets avec des données fiables, en temps réel. » Nom du fondateur : non fourni (placeholder, voir `PLACEHOLDERS.md`) |
| Direction esthétique | Preset A, « Clarté Institutionnelle » |
| Offres et devise | Offres par défaut en USD avec équivalent FCFA indicatif (taux dans `src/lib/constants.ts`) |
| Éléments de preuve | À fournir avant la landing et le deck ; aucun chiffre non mesuré n’est affiché |

## 2. Décisions arrêtées du brief (3.1)

| Sujet | Décision | Alternative écartée |
|---|---|---|
| Essai | 14 jours, sans carte, limites du plan Pro | Limites Starter : impossible de tester l’équipe et les rôles |
| Fin d’essai | Lecture seule, erreur `ESSAI_EXPIRE` | Blocage complet : données inaccessibles |
| Organisations | Une seule par utilisateur (`unique(user_id)`) | Multi-organisation : demande un sélecteur et complexifie la RLS |
| Styles | Tailwind CSS v4 | Tailwind v3.4 |
| Routage | React Router v7 en mode framework, `ssr: false`, pré-rendu de `/`, `/mentions-legales`, `/confidentialite` | Mode bibliothèque : pas de pré-rendu natif |
| Calcul des KPI | TypeScript uniquement au Lot 1 | Double calcul TypeScript + SQL |
| E-mails | Fournisseur dédié (Resend par défaut) | SMTP par défaut de Supabase |

## 3. Décisions du Lot 0

**Versions.** React Router **7.18** : le brief impose la v7, alors qu’une v8 existe à la date du scaffold (migration à étudier après le MVP). TypeScript **6.0.3**, pas 7 : le plugin React Router 7.18 n’accepte que `^5.1 || ^6`. Vite 8, Vitest 5, Zod 4, Node 24 LTS (`engines` dans `package.json`).

**Composants d’interface écrits à la main.** Le dossier `src/components/ui` suit le modèle de shadcn/ui (primitives `radix-ui`, `class-variance-authority`, tokens du preset) sans passer par la CLI `shadcn`, dont l’initialisation interactive aurait réécrit `index.css` et imposé son propre thème. Les composants s’ajoutent au besoin, un par un.

**Tokens.** `--accent` (aplats) et `--accent-ink` (texte) sont distincts ; les statuts KPI ont leurs propres tokens `--status-*` (section 5 du brief). Le token « accent » de shadcn/ui, qui sert au survol des menus, s’appelle ici `--subtle` pour ne pas le confondre avec l’accent de marque. Dans l’app, l’accent n’est jamais une couleur de statut.

**Bordure des champs.** `--input` vaut `#8a929b` (≥ 3:1 sur blanc, WCAG 1.4.11) au lieu d’une bordure pâle.

**Bruit et motifs de la landing.** Non appliqués dans l’app (brief 6.1) ; ils arrivent avec la landing au Lot 1.

**Polices auto-hébergées.** `@fontsource` : Plus Jakarta Sans 400 à 800, IBM Plex Mono 400 à 600, Cormorant Garamond italique 500 et 600 uniquement (usage dramatique). La police du titre (800) est préchargée.

**Landing provisoire.** `/` n’est qu’une page d’accueil minimale (promesse, essai, connexion) : la landing complète (sections A à I) est au Lot 1. Elle ne présente que ce qui existe.

**Découpage des routes.** Les routes qui dépendent de la session (connexion, inscription, réinitialisation, `/app`) sont sous `SessionLayout`, qui monte React Query et le contexte d’authentification. La landing et les pages légales ne chargent ni `supabase-js` ni React Query (vérifié dans le build : aucun `createClient` dans les scripts de `/`).

**Client Supabase.** Créé à la demande (`getSupabase()`), jamais pendant le pré-rendu. Sans variables d’environnement, l’application s’affiche et indique clairement que Supabase n’est pas configuré, au lieu de planter.

**Tests SQL sans Docker.** Docker n’est pas installé sur le poste de développement. `npm run db:test:local` applique les migrations sur un Postgres 17 embarqué (`embedded-postgres`) avec une imitation minimale du socle Supabase (`scripts/db-test/supabase-stub.sql`) et exécute les tests pgTAP. **Limite assumée :** ce n’est pas Supabase. `supabase test db` reste la référence et doit passer avant le Point de contrôle 1.

**Modèle de données (écarts avec le brief v3).**
- `memberships.user_id` référence `profiles(id)` et non `auth.users(id)`, pour permettre à l’API de joindre le profil d’un membre en une requête. `profiles.id` référence déjà `auth.users`.
- `profiles.email` copie l’adresse de connexion (maintenue par trigger) : l’Edge Function d’invitation en a besoin et `auth.users` n’est pas lisible côté client.
- Le contrôle de fin d’essai ne s’applique qu’aux clients (`anon`, `authenticated`) ; les quotas de plan et la protection du projet exemple s’appliquent à tous, clé service comprise (l’Edge Function d’invitation s’appuie sur le quota d’utilisateurs de la base).
- Le chargement du projet exemple désactive l’audit pour ne pas encombrer l’historique ; la durée de l’essai est une constante SQL (`private.duree_essai_jours()`), à garder égale à `DUREE_ESSAI_JOURS`.

**Invitations.** Le jeton n’est jamais stocké en clair (SHA-256). L’inscription n’accepte une invitation que si l’adresse e-mail correspond à celle invitée. Le lien est toujours renvoyé à l’admin, même sans fournisseur d’e-mails.

**Mots de passe.** 8 caractères minimum avec lettres et chiffres, côté formulaire et dans `supabase/config.toml` (`letters_digits`). Confirmation d’e-mail obligatoire (`enable_confirmations = true`).

**Redirection après connexion.** Seuls les chemins internes de l’application sont acceptés (`destinationSure`, testé) : pas de redirection ouverte.

**Script `start` supprimé.** Il n’avait jamais été vérifié ; on développe avec `npm run dev` et on déploie sur Vercel.

## 4. Projet Supabase réel (24 novembre 2026)

**Projet.** « Pilot M&E », référence `rdhjfdfbtopkgamaifda`, organisation BPrestations, Postgres 17.12. Le front s’y relie par `VITE_SUPABASE_URL` et la clé publique (« publishable ») dans `.env.local`, ignoré par git. La clé `sb_publishable_…` est préférée à la clé anon JWT historique.

**Région : Irlande (eu-west-1), pas Paris ni Francfort.** Le brief demandait Paris ou Francfort pour la latence depuis Dakar ; la région a été choisie à la création du projet. Elle reste dans l’Union européenne ; la latence supplémentaire n’a pas été mesurée. En changer impose de recréer le projet et de réappliquer la migration.

**Migration appliquée par le MCP Supabase** (version distante `20261124100755`, nom `lot0_lot1`), contenu identique au fichier local. La procédure d’alignement de l’historique est dans le README.

**Tests rejoués sur le vrai Supabase.** Les trois fichiers pgTAP ont été exécutés en SQL, avec trois adaptations : pas de `begin`/`rollback` explicites, chaque résultat d’assertion rangé dans une table `tests.sortie`, et une exception finale qui annule toute la transaction en rapportant le total. Résultat : 60/60, 29/29 et 31/31. Contrôle après coup : aucun utilisateur, organisation, schéma `tests` ni extension `pgtap` ne subsiste.

**Conseils de sécurité Supabase (advisors).**
- `leads` sans politique : voulu (aucun accès client, écriture par Edge Function).
- `invitation_apercu` exécutable par `anon` : voulu (page d’inscription par invitation) ; il ne renvoie que le nom de l’organisation et un e-mail masqué, pour un jeton valide.
- `charger_projet_exemple` exécutable par `authenticated` : voulu ; refuse les lecteurs, les anonymes et les organisations en lecture seule (testé).
- `rls_auto_enable` : fonction de la plateforme (déclencheur d’événement qui active la RLS sur les nouvelles tables), non créée par ce projet et laissée telle quelle.

**Authentification hébergée.** Les inscriptions sont ouvertes et la confirmation d’e-mail est active. Le fichier `supabase/config.toml` ne s’applique qu’en local : la longueur minimale du mot de passe et les URL de redirection du projet distant se règlent dans le tableau de bord. Le formulaire impose déjà 8 caractères avec lettres et chiffres.

**Limite de la vérification.** Le rôle interne d’Auth (`supabase_auth_admin`) ne peut pas être endossé depuis le MCP : le trigger d’inscription a été testé avec des insertions faites par le rôle administrateur, pas encore par une vraie inscription.

**Edge Function `invite-member` déployée** (version 1, 24 novembre 2026) par le MCP Supabase, avec `verify_jwt` désactivé. Raison : la fonction authentifie elle-même l’appelant (`auth.getUser` sur son jeton, puis contrôle du rôle admin, de l’essai et du quota) ; la vérification de la passerelle dépend du type de clé de signature du projet et bloquerait la requête CORS préalable, qui n’a pas d’en-tête `Authorization`. `config.toml` porte le même réglage pour les futurs déploiements par la CLI. Alternative écartée : laisser `verify_jwt` actif, avec le risque de refus selon la clé de signature.

**Durcissement avant déploiement.** L’adresse d’origine envoyée par le navigateur ne sert qu’à construire le lien montré à l’administrateur. Un e-mail n’est envoyé que si `APP_URL` est configurée, pour qu’aucun appelant ne puisse imposer le domaine du lien dans un e-mail envoyé depuis l’expéditeur du produit.

**Vérifié :** appel sans jeton (401), jeton invalide (401), mauvaise méthode (405), et la requête CORS préalable depuis `localhost:5173`. **Non vérifié :** le cas nominal, qui demande un administrateur connecté.

## 5. Défaut trouvé à l’usage : l’invitation échouait (24 novembre 2026)

**Symptôme.** Sur la page Équipe, « Inviter » échouait. Les journaux de la fonction montraient des réponses 403 : la fonction `invite-member` concluait à un refus de droits.

**Cause.** Sur ce projet Supabase, les tables créées par une migration ne donnent à `service_role` (la clé service, utilisée par les Edge Functions) que `truncate`, `references`, `trigger` et `maintain` : aucune lecture ni écriture. La fonction n’arrivait donc pas à lire le membre, et confondait cette panne avec « pas administrateur ». Mes tests ne l’avaient pas vu pour deux raisons : ils s’exécutaient avec le rôle administrateur de la base, et l’imitation locale de Supabase accordait tout par défaut, ce qui masquait le problème.

**Correctifs.**
- Migration `20261124120000_droits_service_role.sql` : droits de lecture et d’écriture accordés explicitement à `service_role`, y compris par défaut pour les futures tables. Appliquée sur le projet.
- La fonction journalise désormais les erreurs de base et répond 500 au lieu de 403 (version 2 déployée).
- L’imitation locale de Supabase reproduit maintenant les droits par défaut relevés sur le vrai projet.
- Nouveau test `04_service_role.test.sql` (14 assertions) : il échoue avec « permission denied for table memberships » sans la migration, et passe avec. Il vérifie aussi que `anon` et `authenticated` n’ont ni `truncate`, ni `references`, ni `trigger` sur les tables. Au total, 134 assertions.

**Sécurité, par effet de bord.** Les droits par défaut donnaient aussi `truncate` à `anon` et `authenticated`, ce qui permettrait de vider une table en contournant la RLS. La première migration les retirait déjà (`revoke all`) ; le nouveau test le garantit désormais.

**Vérifié sur le vrai projet :** `service_role` lit et écrit sur les 10 tables ; aucun privilège dangereux pour les rôles clients ; l’insertion d’une invitation par la clé service sur l’organisation réelle fonctionne (annulée ensuite). **Non vérifié :** l’appel complet depuis la page Équipe, qui demande votre session.

## 6. Point ouvert : statuts du projet exemple (24 novembre 2026)

En préparant la présentation, j’ai recalculé à la main les pourcentages d’atteinte du projet exemple avec les formules du brief (6.4) : les 8 indicateurs tombent **sous 60 %, donc tous « en retard »**, alors que le commentaire de la migration annonce « 2 en avance, 3 en vigilance, 2 en retard, 1 sans saisie récente ». Cause : le projet dure 24 mois et en est à mi-parcours, alors que les seuils 90/60 comparent la valeur à la cible **de fin de projet**.

À trancher au Lot 1, quand `src/lib/kpi.ts` existera : soit appliquer les seuils à l’avancement **par rapport à la trajectoire** attendue à la date du jour (le brief prévoit déjà cet écart), soit recaler les dates et les valeurs du projet exemple. En attendant, aucun écran ni aucune présentation n’affirme ces statuts. Le commentaire de la migration est donc inexact sur ce point ; il sera corrigé avec la décision.

## 7. E-mail d’invitation depuis la page Équipe (24 novembre 2026)

**Demande.** Envoyer l’invitation par e-mail en plus du lien à copier.

**Fait.** La fonction `invite-member` (version 3) envoie l’e-mail par Resend quand `APP_URL`, `RESEND_API_KEY` et `EMAIL_FROM` sont configurés, et renvoie un statut (`envoye`, `non_configure`, `echec`) que la page affiche clairement. Le lien reste toujours disponible. Les invitations en attente ont un bouton « Renvoyer » : l’ancien lien est invalidé et un nouveau est créé.

**Pas encore actif.** Aucun secret n’est posé : l’envoi réel demande un compte Resend, un domaine vérifié et les trois secrets (voir le README). L’appel de Resend n’a donc jamais été exécuté.

**Alternative écartée : l’invitation intégrée de Supabase Auth** (`inviteUserByEmail`). Elle crée le compte dès l’invitation, ce qui ferait compter la personne dans le quota et la ferait apparaître comme membre avant qu’elle ait accepté, et son service d’e-mails par défaut n’écrit qu’aux membres de l’organisation Supabase.

## 8. Statuts des indicateurs : écart à la trajectoire (24 novembre 2026)

**Décision** (elle tranche le point ouvert de la section 6). Le pourcentage d’atteinte affiché reste celui du brief (valeur actuelle par rapport à la **cible de fin de projet**). La **couleur de statut** compare, elle, l’avancement à la **trajectoire** attendue à la date du jour : ratio = pourcentage d’atteinte ÷ pourcentage de la trajectoire écoulé, avec les seuils 90 / 60 du brief. Un ratio ≥ 90 % est vert, entre 60 % et 90 % ambre, sous 60 % rouge. Sans trajectoire calculable (date du jour avant le début du projet, ou durée nulle), on retombe sur le pourcentage d’atteinte seul.

**Raison.** Le brief définit « rouge » comme « en retard ». Comparer à la cible finale rendrait tous les indicateurs rouges à mi-parcours, ce qui est trompeur. Le brief demande déjà l’écart à la trajectoire ; on s’en sert pour la couleur. Le projet exemple, conçu avec cette lecture, donne bien 2 verts, 3 ambres, 2 rouges et 1 indicateur à saisie en retard (calcul à la main, à confirmer par les tests de `kpi.ts`).

**Alternative écartée :** appliquer les seuils à la cible finale et recaler le projet exemple en fin de parcours.

## 9. Lot 1a : indicateurs, saisie, tableau de bord (24 novembre 2026)

**Périmètre.** Page d’un projet à trois onglets (Tableau de bord, Indicateurs, Saisie), cartes d’indicateurs, graphique d’évolution, jauge segmentée sur la liste des projets, temps réel. L’export PDF et l’import (onglets Rapports et Import du brief) arrivent avec le Lot 1b : aucun onglet mort n’est affiché. L’onglet « Équipe » du brief n’est pas dupliqué dans le projet : la page Équipe est celle de l’organisation.

**Remplacer une saisie sans `upsert`.** Les droits de colonne n’autorisent la modification que de `date`, `valeur` et `commentaire`. Un `upsert` écrirait aussi `kpi_id`, ce que la base refuse. Le remplacement fait donc un `update` explicite, après confirmation (« Une valeur existe déjà à cette date : la remplacer ? »).

**Lecture page par page.** PostgREST plafonne chaque réponse à 1 000 lignes : les saisies sont lues par pages triées (date, identifiant), sans quoi un projet chargé afficherait des calculs faux sans erreur.

**Temps réel.** Abonnement aux changements de `kpi_entries` filtrés par organisation, avec regroupement des rafales en un seul rafraîchissement (300 ms). Migration `20261124130000_realtime_replica_identity.sql` : `replica identity full`, pour que la suppression d’une saisie sur un autre appareil soit aussi diffusée (sans elle, l’événement ne porte que la clé primaire et le filtre l’écarte).

**Graphique.** Recharts, chargé à la demande : environ 116 Ko compressés dans un fichier à part, téléchargé seulement à l’ouverture du tableau de bord. La courbe réelle, la cible (tirets verts) et la trajectoire attendue (pointillés gris) sont tracées ; les couleurs sont écrites en clair car les attributs SVG ne résolvent pas `var(--…)`. Une description textuelle et le tableau des dernières saisies servent d’alternative aux lecteurs d’écran.

**Période du tableau de bord.** « Depuis le début », 12, 6 ou 3 derniers mois, ou dates libres. Le statut est évalué à la fin de la période (ou aujourd’hui si elle est plus récente) ; la valeur d’un cumul va toujours du début du projet à la fin de la période.

**Saisie.** Date future refusée. Pour un cumul, une date antérieure au début du projet est acceptée mais signalée comme non comptée. Une valeur aberrante déclenche une alerte confirmable ; une valeur déjà saisie à la même date propose le remplacement. La saisie apparaît tout de suite (mise à jour optimiste) et disparaît si la base la refuse ; deux nouvelles tentatives sont faites seulement en cas de coupure réseau.

**Indicateurs.** « Tableau éditable » du brief réalisé comme une liste réordonnable (glisser-déposer et clavier) avec un panneau latéral de création et de modification ; l’édition directe dans les cellules n’est pas faite. Le projet exemple autorise le réordonnancement et l’épinglage, pas la création, la modification ni la suppression, comme la base.

**Non vérifié.** Aucun de ces écrans n’a été exercé dans le navigateur avec une session réelle (cela demande un compte de test dans votre projet Supabase, que je n’ai pas créé sans votre accord). Vérifié : calculs (50 tests, dont le projet exemple), cartes d’indicateurs (5 tests), types, lint, build, compilation de chaque écran dans le serveur de développement.

## 10. Lot 1b : import CSV/Excel et export PDF (24 novembre 2026)

**Périmètre.** Onglets **Import** et **Rapports** de la page d’un projet, bouton « Exporter en PDF » du tableau de bord, et téléversement du logo de l’organisation dans les Paramètres (il en faut un pour que le PDF affiche « le logo de l’organisation » demandé par le brief).

### Import

**Une fonction SQL plutôt qu’un `upsert`.** Même contrainte qu’à la saisie (section 9) : les droits par colonne interdisent à un client de réécrire `kpi_id`, ce que ferait l’`upsert` de PostgREST. La migration `20261125100000_importer_saisies.sql` ajoute `importer_saisies(lignes jsonb, remplacer boolean)` : une transaction par lot de 500 lignes au plus, `on conflict (kpi_id, date) do update set valeur, commentaire` (ou `do nothing` en mode « ignorer »), et un compte des lignes insérées, remplacées et ignorées. Elle est en **`security invoker`** : la sécurité par ligne (admin et éditeur seulement), la fin d’essai, l’historique d’audit s’appliquent comme pour une saisie manuelle. Refusée à l’anonyme. 25 assertions pgTAP.

**Le projet exemple accepte l’import**, comme la saisie manuelle : la base ne fige que ses indicateurs.

**Format du fichier.** Une ligne par saisie : indicateur, date, valeur, commentaire facultatif. Sans colonne d’indicateur, on choisit l’indicateur concerné (cas du fichier d’un seul indicateur). **Non pris en charge :** le format « large » (une colonne par indicateur) ; à ajouter si les pilotes le demandent.

**Lecture.** CSV en UTF-8 ou Windows-1252 (Excel en français), séparateur deviné (`;`, `,`, tabulation, `|`) ; Excel `.xlsx`/`.xls` via SheetJS **0.20.3**, installé depuis `cdn.sheetjs.com` comme l’exige le brief (c’est la dernière version publiée sur ce CDN à ce jour ; le paquet npm `xlsx` est abandonné). Une cellule au format date devient `aaaa-mm-jj` à partir de son numéro de série, sans passer par un objet `Date` (pas de décalage de fuseau). Les formules ne sont pas exécutées : on lit la valeur calculée. La lecture se fait **dans un Web Worker** (128 Ko compressés, chargés au dépôt du fichier). Limites : 10 Mo, 20 000 lignes, 60 colonnes.

**Règles de validation** (testées, 78 tests pour la validation et la lecture des fichiers) :
- les dates `jj/mm/aaaa` sont lues **jour d’abord** (`03/12/2026` = 3 décembre) ; l’année sur 2 chiffres est refusée ; entre 2000 et 2100 ;
- **date dans le futur refusée**, comme à la saisie manuelle : une inversion jour/mois en produit souvent une, et la ligne apparaît alors dans le rapport d’erreurs ;
- nombres avec virgule ou point décimal, espaces et espaces insécables, séparateurs de milliers, `%`, notation `1E+05`. **Une virgule ou un point isolé est un séparateur décimal** (`1,234` vaut 1,234) ; valeur absolue < 10¹² ;
- l’indicateur est reconnu sans tenir compte des accents, de la casse ni de la ponctuation ; refusé s’il est inconnu ou si deux indicateurs du projet portent le même nom ;
- **même indicateur et même date deux fois dans le fichier : la première ligne est retenue**, les suivantes sont rejetées et renvoient à la première ;
- date déjà saisie en base : au choix **ignorer** (par défaut, rien n’est écrasé sans accord) ou **remplacer** la valeur et le commentaire ;
- le rapport d’erreurs (CSV `;` avec BOM, ouvert directement par Excel) donne le numéro de ligne du fichier, la colonne, la valeur lue et le problème ; les cellules qu’un tableur lirait comme des formules (`=`, `+`, `-`, `@`) sont neutralisées.

**Atomicité.** Chaque lot de 500 lignes est atomique, **pas l’import entier** : si le réseau coupe au troisième lot, les deux premiers sont enregistrés. L’écran le dit (« l’import s’est arrêté après N lignes ») et indique de relancer en mode « ignorer » pour reprendre sans doublon.

**Modèle téléchargeable** : un CSV avec les en-têtes attendus et une ligne d’exemple (relue sans erreur par l’import, test à l’appui).

### Export PDF

**Contenu.** Page 1 : logo (ou nom de l’organisation), titre, période, jauge segmentée et progression globale, tableau des indicateurs (valeur, cible, atteint, statut en toutes lettres). Ensuite, une carte par indicateur : chiffres, écart à la trajectoire, action suggérée si vigilance ou retard, graphique, derniers commentaires de la période (3 au plus). Pied de page : produit, projet, numéro de page. « Projet exemple » est mentionné pour le projet exemple. Nom de fichier : `Nom-du-projet_début_fin.pdf`.

**Une seule source de calcul.** Le PDF réutilise `evaluerProjet`, `serieEvolution` et `valeurAttendue` de `kpi.ts` : mêmes chiffres, mêmes statuts que l’écran (un test le vérifie). La période est celle du tableau de bord ; sur « depuis le début », le graphique va jusqu’à la fin prévue du projet, comme à l’écran.

**Graphique en vectoriel** avec les primitives SVG de `@react-pdf`, d’après `chart-geometry.ts` (`geometrieGraphique`, `graduationsNettes`, `ticksMois`, 7 nouveaux tests) comme le prévoit le brief ; `ticksMois` y a été déplacé pour être partagé avec le graphique de l’écran.

**Polices.** Les fichiers **WOFF** de `@fontsource` (Plus Jakarta Sans 400/600/700/800, IBM Plex Mono 400/500), servis par Vite : aucun appel à un service de polices. Ces fichiers ne couvrent que les caractères latins : le point « ● » des statuts n’en fait pas partie et s’affichait comme « Ï » ; il est donc dessiné. Les espaces fines insécables produites par `Intl` pour les milliers sont remplacées par des espaces insécables ordinaires. La césure automatique est coupée (elle est conçue pour l’anglais).

**Logo.** Lu dans le bucket privé `logos`, converti en PNG par un canvas (le PDF ne lit ni WebP ni SVG), 480 px au plus. Un logo absent ou illisible ne fait jamais échouer le rapport : le nom de l’organisation s’affiche à la place. Téléversement dans Paramètres, réservé aux admins : PNG, JPEG ou WebP, 1 Mo (limite du bucket), nouveau nom de fichier à chaque envoi, ancien fichier supprimé.

**Disponibilité.** L’export est ouvert à tous les rôles et reste disponible en lecture seule après la fin d’essai (brief 6.2) ; il ne dépend d’aucun droit d’écriture.

**Poids.** `@react-pdf/renderer` n’est chargé qu’au clic : environ 463 Ko compressés, dans un fichier à part. Le JS initial est inchangé (`entry.client` : 66 Ko compressés).

**Génération sur le thread principal.** `@react-pdf` n’est pas conçu pour un worker ; la durée mesurée dans le navigateur de développement est d’environ 3 s pour 2 indicateurs, premier chargement du module compris. Le bouton passe à l’état « Génération du PDF… ». À surveiller sur un projet de 20 indicateurs et plusieurs centaines de saisies.

### Pour le Lot 1c (`vercel.json`)

La politique de sécurité devra autoriser : `worker-src 'self'` (lecture des fichiers), `img-src 'self' data: blob:` (aperçu du logo) et `connect-src` vers le projet Supabase (`https` et `wss`).

### Vérifié et non vérifié

**Vérifié :** les 159 assertions pgTAP (dont 25 pour l’import), 180 tests Vitest, types, lint, build. Le **parcours d’import** est exercé au niveau de l’interface (dépôt d’un fichier, colonnes, vérification, remplacement, lots de 500, interruption, accès par rôle) avec la vraie lecture de fichier et une base simulée. La **génération du PDF** a été faite dans le vrai navigateur (fichier valide, polices chargées) et la mise en page relue à l’œil sur des pages rendues. La **lecture CSV et Excel par le Web Worker** a été exécutée dans le navigateur.

**Non vérifié :** l’écran d’import et l’onglet Rapports avec une **session réelle** et la **vraie base** (l’appel `importer_saisies` n’a été joué que dans les tests SQL), le téléversement du logo vers le bucket réel, et l’aspect visuel de ces écrans (pas de capture, faute de session). Le PDF n’a pas été ouvert dans Acrobat ou un lecteur de téléphone.

## 11. Lot 1c : landing complète, formulaire de contact, sécurité du front (24 novembre 2026)

**Éléments fournis par vous.** Éditeur : « BPrestations » ; e-mail et WhatsApp de contact ; logo laissé à mon choix. Ils sont posés dans `.env.local` (jamais commité) sous `VITE_EDITEUR_NOM`, `VITE_CONTACT_EMAIL` et `VITE_WHATSAPP_NUMBER`, et non dans le code : le même réglage alimente la landing, les mentions légales, la confidentialité et la page des paramètres. Ils sont repris à la construction : **définissez ces trois variables dans Vercel** pour qu'elles existent en ligne.

**Logo.** Je retiens le monogramme déjà dessiné pour le Lot 0 (une jauge segmentée, l'instrument de pilotage, avec son aiguille) : il n'est plus « provisoire ». Une image d'aperçu de partage (`public/images/og.png`, 1200 × 630) est générée par `scripts/og-image.swift` (macOS).

### Sections

Les neuf blocs du brief (A à I), en français, avec les éléments du preset A : navbar pilule, hero, constat, solution, démo, pilotes, tarifs, FAQ, appel final et pied de page.

- **Contenu lisible sans animation ni JavaScript.** La page est pré-rendue complète. GSAP (et ScrollTrigger) se charge après le premier rendu (≈ 45 Ko compressés, jamais dans le JS initial), dans un `gsap.context()` annulé au démontage, seulement si le mouvement est autorisé, et toutes les animations partent de l'état visible (`gsap.from`).
- **Hero sans photo.** Le brief laisse le choix entre un fond sombre et une photo. J'ai pris le fond sombre (dégradés et grille) : aucune photo ne peut passer pour celle d'un client, rien n'est à télécharger, aucune image ne peut casser. `scripts/check-images.mjs` n'a donc pas d'objet : il n'y a pas d'image distante. La maquette est faite de vraies pièces de l'application (badge de statut, sparkline, calculs de `kpi.ts`) et de la courbe SVG de `chart-geometry.ts`.
- **Données de démonstration étiquetées.** Un projet fictif, évalué par `kpi.ts` à une date de référence fixe (la page est pré-rendue : un « aujourd'hui » variable donnerait un HTML différent à chaque construction). L'étiquette « Données de démonstration » est affichée partout où elles apparaissent.
- **Démo.** À défaut de vidéo fournie, le vrai tableau de bord (les cartes `CarteKpi` de l'application) s'anime dans un cadre de navigateur, avec quatre repères cliquables au clavier. Pas de vidéo, donc pas de sous-titres à produire.
- **Solution.** Quatre cartes empilées en CSS (`position: sticky`) sur grand écran, et en flux normal sur mobile ; ScrollTrigger réduit les cartes précédentes au fil du défilement. Écart au brief : pas de « pin » ScrollTrigger, dont les espaceurs cassent facilement la mise en page ; l'effet visuel est le même.
- **Pilotes.** Aucun témoignage : section « Programme pilotes » avec badge « Bientôt » et formulaire (`type_demande = 'pilote'`).
- **Tarifs.** Starter 25 $, Pro 50 $, Enterprise sur devis, annuel −20 % avec le prix mensuel équivalent et le total annuel, équivalent FCFA indicatif arrondi à 50 FCFA, limites lues dans `LIMITES_PLAN` (pas de chiffres saisis à la main). « Commencer » ouvre `/inscription?plan=starter|pro` ; « Parler à l'équipe » présélectionne le type Enterprise du formulaire final. Les prix restent **à valider** (`PLACEHOLDERS.md`).
- **FAQ.** Six questions en accordéon (`aria-expanded`, `aria-controls`), hauteur animée par GSAP. **Deux affirmations du brief sont volontairement absentes** parce qu'elles ne sont pas vraies aujourd'hui : les « sauvegardes quotidiennes » (elles exigent le plan Supabase Pro, voir 11.1 du brief) et la « conformité à la loi n° 2008-12 » (à faire valider par un juriste). Un test vérifie que ces mots n'apparaissent pas dans la FAQ. À réintroduire quand elles seront vraies.
- **Pied de page.** Indicateur d'état **réel** : un `GET /auth/v1/health` après le premier rendu (« En ligne » si le backend répond, « Service perturbé » sinon, rien si le backend n'est pas configuré). Vérifié dans le navigateur : « En ligne ».

### Formulaire de contact et `submit-lead`

- **Fonction déployée** sur votre projet Supabase (verify_jwt désactivé : formulaire public). Contrôles dans l'ordre : méthode et taille (10 Ko) → validation → champ piège → Turnstile (si le secret est posé) → limite de débit → insertion avec la clé service → notification e-mail (si `RESEND_API_KEY`, `EMAIL_FROM` et `CONTACT_EMAIL` sont posés ; sinon l'enregistrement en base suffit).
- **Une seule règle de validation** : `supabase/functions/submit-lead/lead.ts` (sans dépendance) sert à la fois la fonction et le formulaire. Ses bornes sont celles des contraintes de la table `leads`. Le formulaire « client pilote » ne demande que l'organisation et l'e-mail.
- **Adresse IP jamais en clair** : empreinte HMAC-SHA256 stockée. La clé est `IP_HASH_SALT` ; à défaut, la clé service, afin qu'une base sans sel configuré ne contienne jamais d'empreinte devinable (un SHA-256 simple d'une IPv4 se retrouve par force brute).
- **Limite de débit** : 5 demandes par heure et 15 par jour et par adresse (429 au-delà).
- **Champ piège** : une demande qui le remplit reçoit un succès sans rien enregistrer (le robot n'apprend pas qu'il est repéré).
- **Testé pour de vrai** sur la fonction déployée : méthode refusée, JSON illisible, validation, type inconnu, corps trop gros, champ piège (rien enregistré), cinq insertions puis refus 429, empreinte de 64 caractères hexadécimaux. Puis la soumission complète depuis l'interface. **Mes lignes de test ont été supprimées** : la table `leads` est vide.
- **Notification, Turnstile : non exercés** (aucun secret n'est posé). Le code d'envoi est celui d'`invite-member` ; le composant Turnstile et la vérification serveur sont écrits mais jamais lancés.
- **Sans backend configuré**, le formulaire est remplacé par des liens WhatsApp et e-mail plutôt que d'afficher un formulaire qui ne marche pas.

### Mesure d'audience, référencement, sécurité

- **Plausible** : script et file d'attente d'événements injectés dans `<head>` seulement si `VITE_PLAUSIBLE_DOMAIN` est défini. Événements : `Demo CTA Click` (propriété `emplacement` : navbar, hero, contact), `Lead Submit` (propriété `type`), `Signup` (propriété `plan`, à l'inscription réussie). Non vérifié en ligne (pas de domaine déclaré).
- **SEO** : titre, description, Open Graph, `lang="fr"`, pages pré-rendues complètes. **Sans adresse publique, pas de `og:image`, pas de `og:url`, pas de `canonical` ni de sitemap** : ils exigent des adresses absolues. Dès que `VITE_SITE_URL` est défini, la construction les produit (`scripts/generer-sitemap.mjs`, lancé automatiquement après `npm run build`). `robots.txt` interdit `/app` et `/deck`.
- **`vercel.json`** : réécriture vers le repli SPA, en-têtes (CSP, `X-Frame-Options`, `Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`, HSTS), cache long des fichiers à empreinte, `noindex` sur `/app` et `/deck`. Vérifié en local avec `npm run apercu` (qui sert le build avec ces mêmes en-têtes) : cela a révélé une première erreur (voir plus bas).
- **Deux écarts de sécurité à connaître.** (1) `script-src` contient `'unsafe-inline'` : React Router insère des scripts en ligne dans chaque page pré-rendue (contexte de route, flux de données). Un filtrage par empreinte ou par nonce exigerait soit du rendu côté serveur, soit de recalculer les empreintes à chaque construction et de les écrire dans les en-têtes avant le déploiement ; ce n'est pas faisable proprement avec un hébergement statique. Les autres directives restent strictes (`object-src 'none'`, `base-uri`, `form-action`, `frame-ancestors 'none'`). (2) L'adresse du projet Supabase est écrite dans `connect-src` : à changer si le projet change.
- **Erreur trouvée et corrigée par cette vérification** : la CSP bloquait des polices. Vite incorpore en `data:` les très petits fichiers (sous-ensembles cyrillique et grec de `@fontsource`) ; `font-src` autorise donc `data:`, qui reste local au document.
- **Accessibilité** : contrôle automatisé axe-core (WCAG 2 A/AA, 2.1 AA et bonnes pratiques) sur chaque section, sans violation. Il a trouvé : le texte vert de statut (`#1e7a32` du brief) à **4,39:1** sur la pastille posée sur le fond Sable, donc sous 4,5:1 ; `--status-ok-ink` passe à `#1a722d` (4,89:1), dans toute l'application. Il a aussi trouvé un nom accessible du logo qui ne reprenait pas son texte visible (espace manquante entre « Pilot » et « M&E ») et des `aria-label` sur des paragraphes. Les contrastes sur le fond en dégradé du hero, que l'outil ne sait pas calculer, ont été calculés à la main (blanc 85 % sur Bleu Nuit, accent sur Bleu Nuit ≈ 6,3:1).

### Poids

JS initial de la landing : **≈ 198 Ko compressés** (632 Ko bruts mesurés dans le navigateur sur le build), contre une limite de 200 Ko : **la marge est de 2 Ko.** Ni `supabase-js`, ni `react-query`, ni Recharts, ni `@react-pdf`, ni SheetJS n'y figurent (vérifié sur les fichiers réellement chargés). Pistes si une page de plus ou un ajout dépasse : découper `fr.json` (14 Ko compressés, dont la majorité sert à l'application), alléger `tailwind-merge`.

### Vérifié et non vérifié

**Vérifié :** 240 tests Vitest au total (dont 18 sur la landing, 14 sur le formulaire, 16 sur la validation, 8 sur le client d'envoi, 4 sur les tarifs) et 159 assertions pgTAP, types, lint, build, la landing en 1280 px et en 375 px (sans débordement horizontal), le formulaire de bout en bout contre la vraie fonction, les en-têtes de `vercel.json` sur le build, axe-core.

**Non vérifié :** Lighthouse (prévu au Lot 1d avec le parcours de bout en bout), le rendu sur de vrais téléphones et dans Safari, l'image de partage telle qu'affichée par WhatsApp ou LinkedIn (elle exige une adresse publique), Plausible, Turnstile et la notification par e-mail (rien de configuré), et le déploiement sur Vercel lui-même.

## 12. Lot 1d : pitch deck, tests de bout en bout, Lighthouse (24 novembre 2026)

### Pitch deck (`/deck`)

- **Dix diapositives 16:9**, navigation aux flèches, à l'espace, aux pages, au début et à la fin, au balayage tactile, avec boutons visibles et plein écran (touche « f ») ; barre de progression ; l'adresse suit la diapositive (`#4`). La route est en `noindex` (balise, en-tête `X-Robots-Tag` et `robots.txt`).
- **Mise à l'échelle par le `rem`** : la page règle `1 rem = 1/80 de la largeur de la scène`, donc toute la mise en page (écrite en rem pour 1280 × 720) suit l'écran, sans calcul. À l'impression, `1 rem = 16 px` : la diapositive de 80 × 45 rem remplit exactement la page de 13,333 × 7,5 pouces.
- **Mockups réels** : cartes `CarteKpi`, jauge segmentée, badges de statut et courbe SVG de l'application, sur les données de démonstration (étiquetées).
- **Aucune donnée inventée.** Les effectifs de marché (TAM, SAM) ne sont pas affichés : les périmètres sont posés et chaque effectif porte « [chiffre sourcé — à compléter] ». Le revenu récurrent est une arithmétique (10 organisations × 50 $ = 500 $ par mois), marquée « hypothèse » et « aucun client payant à ce jour ». Dans la concurrence, seuls les constats du brief sont notés « Non » ; le reste est « Non évalué ». Équipe et montant demandé sont des emplacements « à compléter ». Tout est listé dans `PLACEHOLDERS.md`.
- **Impression** (vérifiée en générant le PDF avec Chrome, puis en lisant chaque page rendue) : une diapositive par page, 10 pages de 960 × 540 pt, fonds conservés, navigation et barre masquées. À l'événement `beforeprint` (et au passage en média « print »), toutes les chronologies GSAP sont créées puis amenées à leur état final : le test lance l'impression au milieu d'une animation et vérifie qu'aucun élément n'est resté invisible.
- **Trois défauts de l'impression trouvés et corrigés** : une **onzième page blanche**, au format par défaut (les éléments hors du deck, notifications et scripts, changeaient de page nommée : la page nommée `deck` s'applique maintenant au corps de page) ; des **ombres floues rastérisées en rectangles gris** (remplacées par un filet en impression) ; et la structure d'accessibilité du deck (pas de titre de niveau 1, barre de progression hors d'un repère).

### Tests de bout en bout (Playwright, Chrome du poste, aucun téléchargement de navigateur)

Ils visent le **build** servi avec les en-têtes de `vercel.json` (`npm run apercu`), pas le serveur de développement : c'est ce qui sera déployé, avec sa politique de sécurité.

- **Sans compte** (`landing`, `deck`, `accessibilite` : 32 tests, bureau et mobile 375 px) : contenu et console sans erreur ni violation de politique de sécurité, aucun débordement horizontal, ancres, validation du formulaire, bascule des tarifs, FAQ au clavier, indicateur d'état réel, mouvement réduit (GSAP jamais chargé, contenu visible), navigation du deck et balayage tactile, impression PDF, et **axe-core sur la landing, les pages d'authentification, les pages légales et les dix diapositives : aucune violation**.
- **Avec comptes** (`parcours`, `api` : 17 tests), contre le **vrai Supabase**, avec une organisation de test et trois comptes (administrateur, éditeur, lecteur) créés par SQL (l'inscription par l'interface envoie un e-mail de confirmation que le SMTP par défaut refuse pour des adresses fictives). Tout a été **supprimé ensuite** et le retour à l'état initial vérifié table par table (y compris l'historique d'audit, qui ne suit pas la suppression de l'organisation). Modèles réutilisables : `supabase/e2e/`.
  - **Parcours chronométré** : connexion, création du projet, 3 indicateurs, 6 saisies et tableau de bord avec valeurs et statuts : **15 à 20 secondes** (critère : moins de 5 minutes). L'inscription n'en fait pas partie (voir plus bas).
  - **Export PDF** réel (nom `Projet-Période.pdf`, en-tête `%PDF-`), **import CSV** réel (aperçu, vérification ligne par ligne, rapport d'erreurs téléchargé, remplacement, résumé, et tableau de bord mis à jour : 3 + 4 + 9 + 6 = 22).
  - **Limites du plan** : le 4ᵉ projet est refusé par la base et l'interface affiche « Limite de votre plan atteinte » ; le quota d'utilisateurs est annoncé, et une invitation de trop est refusée.
  - **Invitation par lien** : lien affiché, page « Rejoindre Organisation E2E (test) » sans champ de création d'organisation.
  - **Temps réel** : une saisie de l'éditeur apparaît chez l'administrateur sans rechargement (22 → 30).
  - **Rôles** (interface) : le lecteur ne peut rien modifier, l'éditeur saisit et importe mais ne gère ni l'équipe ni les suppressions, l'administrateur voit tout. **Côté API, avec de vraies sessions** : un utilisateur ne lit que son organisation ; un lecteur ne peut rien écrire (403) ; un éditeur ne supprime rien et n'invite pas ; un admin ne peut changer ni `plan`, ni `essai_fin`, ni `plan_souhaite`, ne crée pas de projet `is_demo` et ne lit pas `leads`.
  - **Fin d'essai simulée** (organisation passée en essai terminé) : lecture seule, import désactivé, création de projet impossible, données consultables, **export PDF toujours disponible** ; et la base refuse toute écriture directe avec `ESSAI_EXPIRE` (saisie, import par lots, création de projet).
  - Mobile 375 px (tableau de bord, saisie, import, rapports sans débordement) et mouvement réduit dans l'application.

### Défauts réels que ces tests ont révélés (et corrigés)

1. **L'export PDF était cassé en production.** Le moteur de mise en page de `@react-pdf` charge un module WebAssembly en ligne : la politique de sécurité de `vercel.json` le bloquait (`script-src` sans `'wasm-unsafe-eval'`, `connect-src` sans `data:`). Tout avait marché en développement, sans politique. Corrigé ; le test d'export passe maintenant sous la politique de production. `'wasm-unsafe-eval'` autorise WebAssembly sans autoriser `eval`.
2. **Un envoi du formulaire de contact trop rapide partait en HTML natif** et rechargeait la page avec le nom, l'organisation et l'e-mail **dans l'adresse**. Le bouton d'envoi reste désactivé tant que React n'est pas en place.
3. **Débordements horizontaux sur mobile dans l'application** : des grilles à colonne implicite (la liste d'onglets d'un projet, devenue plus large avec Import et Rapports, élargissait toute la page), des cartes qui ne pouvaient pas rétrécir, et des éléments « lecteur d'écran » placés en absolu qui s'échappaient des tableaux défilants.
4. **Liens d'ancre de la landing qui dépassaient leur cible**, à cause de l'estimation de hauteur des sections ignorées (`content-visibility`) : les hauteurs sont mesurées à 375, 768 et 1280 px, et un correcteur rejoint la cible à l'arrivée (aussi pour `/#faq` à l'ouverture).
5. **Étiquettes du logo** sur les pages d'authentification et légales qui ne reprenaient pas leur texte visible.

Une observation, non modifiée : après l'enregistrement d'une saisie, le formulaire se vide ; une valeur déjà tapée pour la saisie suivante pendant ce délai est effacée.

### Lighthouse (mobile, 4G lente simulée)

**Accessibilité 100, bonnes pratiques 100, SEO 100. Performance : non atteinte sur ce poste, médiane 80 (passes de 71 à 94).** FCP et LCP ≈ 1,0 s, CLS 0 ; c'est le **temps de blocage total (≈ 800 ms)** qui pèse. La mesure est très bruitée : la machine avait une charge moyenne de 40 à 60 pendant les passes, et la note varie de plus de 20 points d'une passe à l'autre. Ce que j'ai fait, mesuré à chaque étape : GSAP n'est plus chargé qu'à la première interaction (il pesait dans la fenêtre de chargement), l'entrée du hero est en CSS pur (elle ne démarre plus après le chargement de GSAP), le titre du hero reste visible dès le premier rendu (l'animer retardait le LCP à 2-3 s), `content-visibility` sur les sections sans animation de défilement, hydratation par sections (`React.lazy`). Le brief exige 90 : **à confirmer sur PageSpeed Insights après le déploiement** (machine moins chargée, réseau réel). Pistes si besoin : réduire le DOM de la landing, découper `fr.json`, inliner le CSS critique.

### Ce qui n'a pas été exercé

- **L'inscription par l'interface**, de bout en bout : elle envoie un e-mail de confirmation (SMTP par défaut de Supabase impossible pour des adresses fictives). Le déclencheur d'inscription et le rattachement par invitation sont couverts par pgTAP (159 assertions), et l'interface d'invitation par la page « Rejoindre » ; mais le parcours « un invité s'inscrit par le lien » n'a pas été joué dans l'interface.
- **Le téléversement du logo** de l'organisation vers le stockage réel et son apparition dans le PDF.
- **L'import d'un fichier Excel `.xlsx`** par l'interface (la lecture Excel est testée en unitaire et dans le navigateur, l'import de bout en bout n'a été joué qu'avec un CSV).
- **axe-core sur les écrans de l'application** (derrière la connexion) ; les couleurs de statut ont été calculées à la main.
- **Safari, téléphones réels, Plausible, Turnstile, notification par e-mail, déploiement Vercel** ; `supabase test db` (Docker indisponible : les pgTAP tournent sur un Postgres embarqué et, pour les 120 premières assertions, sur le vrai projet).

## 13. Lot 2a : socle du cœur S&E, paramètres, programmes, taux d'avancement (26 novembre 2026)

### Découpage du Lot 2

Le brief décrit le Lot 2 en un bloc (« parcours complet d'un projet suivi de bout en bout »). Comme le Lot 1, il est construit en quatre points de contrôle, avec **une seule migration** qui porte tout le schéma (`20261126100000_lot2_coeur_se.sql`) pour que les tests SQL précèdent les écrans.

| Étape | Contenu | État |
|---|---|---|
| **2a** | Schéma et RLS de tout le Lot 2, tests pgTAP, contenu du projet exemple, paramètres S&E appliqués aux calculs, programmes, taux d'avancement (résultats et physique) | **Fait** |
| 2b | Cadre logique (arbre et matrice), phases et étapes, plan de travail annuel (calendrier) | **Fait** (section 14) |
| 2c | États d'avancement, réalisations, prochaines étapes (dont le bouton « Créer une prochaine étape » depuis une alerte d'indicateur), documents, étiquettes | **Fait** (section 15) |
| 2d | Parcours E2E avec comptes de test, accessibilité des écrans de l'application, landing (badges « Bientôt » → livré), README | **Fait** (section 16) |

### Modèle de données

- **Mêmes règles que le Lot 1** : RLS partout, `org_id` dérivé du projet par déclencheur et immuable (droits par colonne : un client ne peut jamais l'écrire ni le modifier), `created_by` forcé à l'auteur, fin d'essai en lecture seule (`ESSAI_EXPIRE`) sur **toutes** les nouvelles tables, y compris `parametres_se`. Lecture par les membres ; écriture par admin et éditeur ; suppression d'un **programme** réservée aux admins (comme celle d'un projet). Le stockage `documents` refuse aussi les dépôts après la fin d'essai et n'accepte plus que des types de fichiers courants (PDF, images, Office, CSV, texte, zip) : un fichier HTML déposé dans un bucket ne doit pas pouvoir s'afficher comme une page.
- **Statut de travail unique** (`a_faire`, `en_cours`, `termine`, `reporte`, `annule`) pour les activités du PTA, les étapes et les prochaines étapes. « En retard » n'est **pas stocké** : c'est une échéance dépassée sur un élément ni terminé ni annulé.
- **Cadre logique** : hiérarchie stricte OG > OS > résultat > activité, appliquée par la base (`CADRE_PARENT_INVALIDE`), un seul objectif global par projet. Les **codes (OG, OS1, R1.1, A1.1.1) sont calculés** par la base à chaque ajout, déplacement, réordonnancement ou suppression (le client ne peut pas les écrire) : saisis à la main, ils se décaleraient à la première suppression. Supprimer une ligne supprime ce qu'elle porte ; les indicateurs reliés sont détachés, pas supprimés. Un indicateur se relie à une ligne de n'importe quel niveau ; une réalisation à un résultat ou une activité ; une activité du PTA à une activité du cadre logique (`RATTACHEMENT_INVALIDE` sinon, y compris pour un élément d'un autre projet).
- **PTA** : une activité a un trimestre **ou** des dates ; `annee` est l'année fiscale (l'année où elle commence, d'après `mois_debut_annee_fiscale`). Contraintes SQL : terminée = 100 %, à faire = 0 %. Le **responsable est un texte libre** (partenaires et prestataires ne sont pas des utilisateurs), proposé à la saisie à partir des membres.
- **États d'avancement** : les taux de résultats et physique sont **figés à la création** par la base (le client ne peut pas les fournir) : un état raconte la situation de son époque, une saisie ultérieure ne le réécrit pas.
- **Réalisations** : le lieu est un texte libre ; le référentiel de localités et `localite_id` arrivent au Lot 3, comme prévu par le brief.
- **Documents** : le chemin de stockage doit être `{org_id}/{project_id}/…` (vérifié par la base, sans remontée de dossier) ; une pièce peut être jointe à une réalisation et survit à sa suppression. **Limite connue, corrigée le 25 novembre 2026 (§18)** : supprimer un projet supprimait ses lignes `documents` mais pas les fichiers du stockage (orphelins, invisibles, mais occupant de la place) ; une file de fichiers à retirer les nettoie maintenant.
- **Étiquettes** : minuscules, espaces simplifiés, dix au plus par projet.
- **Paramètres S&E** : une ligne par organisation, créée avec elle (les organisations existantes ont été complétées). La **devise** n'est pas dupliquée : on garde `organisations.devise_defaut`, déjà réglable dans « Organisation ». Seuils : 0 < ambre < vert ≤ 100 (contrainte SQL).

### Taux d'avancement

- Trois taux : **résultats** (moyenne des atteintes plafonnées à 100 des indicateurs qui ont des données, calcul de `kpi.ts`), **physique** (moyenne du % de réalisation des activités du PTA, hors annulées ; une activité reportée compte à son % actuel), **financier** (Lot 3, affiché « Bientôt »).
- **Deux implémentations, un seul jeu de cas** : TypeScript (`kpi.ts`, `avancement.ts`) pour les écrans et le PDF, vues SQL `v_kpi_atteinte`, `v_avancement`, `v_avancement_programme` (`security_invoker = true`, la RLS de l'appelant s'applique) pour la consolidation. `avancement.test.ts` et `07_lot2_regles.test.sql` vérifient les **mêmes chiffres** (49,5 % de résultats, 37,5 % de physique, statuts vert/ambre/rouge selon les seuils, projet pas commencé, durée nulle, valeurs négatives, dépassement). Écart connu : SQL utilise la date du serveur (UTC), l'interface la date locale ; à minuit, un écran peut avoir un jour de décalage.
- **Programme** : moyenne **simple** des taux des projets qui en ont un (pas de pondération ; la pondération par budget a un sens avec le suivi financier du Lot 3). Un projet exemple n'est pas rattachable à un programme (le projet exemple n'est pas modifiable).
- Les **seuils de l'organisation** s'appliquent partout : tableau de bord, liste des projets, en-tête de projet, rapport PDF, vue SQL. Les unités personnalisées et la fréquence par défaut alimentent le formulaire d'indicateur.

### Projet exemple

Le contenu du Lot 2 (12 lignes de cadre logique, 5 phases, 7 étapes dont une en retard, 9 activités au PTA — 4 terminées, 3 en cours, 1 reportée, 1 à venir —, 5 réalisations, 4 prochaines étapes dont 2 nées d'une alerte d'indicateur, un état d'avancement, 3 étiquettes) est généré avec des **dates relatives à aujourd'hui** : l'exemple raconte toujours une histoire actuelle. Dans l'exemple, ces contenus restent **librement modifiables** (comme les saisies), seules la définition des indicateurs et le projet lui-même restent figés.
**Effet sur vos données** : la migration a ajouté ce contenu au projet exemple **déjà chargé** dans votre Supabase ; vos propres projets n'ont pas été touchés (2 projets, 9 indicateurs, 12 lignes d'historique, comme avant).

### Vérifié et non vérifié

- **Vérifié, tests automatiques** : 283 nouvelles assertions pgTAP (isolation entre organisations, droits par rôle et par colonne sur chaque table, fin d'essai, stockage, règles métier, formules d'avancement, contenu de l'exemple), soit 442 au total (159 du Lot 1), toutes vertes sur le Postgres embarqué ; typage, lint, 262 tests Vitest, build. Les écrans sont aussi testés avec une base simulée (`src/test/fausse-base.ts`).
- **Vérifié avec une session réelle** (comptes de test créés dans votre Supabase **avec votre accord**, puis supprimés ; base revenue à l'état d'avant, table par table : 1 utilisateur, 1 organisation, 2 projets, 9 indicateurs, 77 saisies, 1 programme à vous, 14 lignes d'historique) :
  - création du programme, du projet avec son programme, rattachement et détachement depuis l'en-tête du projet ;
  - chargement du projet exemple par un utilisateur réel : 12 lignes de cadre logique avec leurs codes, 8 indicateurs reliés, état d'avancement aux taux figés ;
  - réglages S&E : refus d'un seuil ambre trop haut, enregistrement, effet immédiat sur les couleurs du tableau de bord, fréquence par défaut et unités proposées dans le formulaire d'indicateur ;
  - consolidation d'un programme : 40 % / 40 % en SQL, identique à l'en-tête du projet calculé en TypeScript ;
  - lecteur : réglages en lecture seule, aucun bouton d'édition ni de suppression ;
  - **API réelle** : l'anonyme est refusé (401) sur les tables et vues du Lot 2, un lecteur ne peut pas créer de programme (403) ni modifier les paramètres (aucune ligne touchée) ;
  - mobile 375 px sans défilement horizontal (liste, programme, projet, paramètres) ; **axe-core sans violation** sur 6 écrans de l'application (premier passage sur l'app, jusqu'ici non joué).
- **Défauts trouvés à l'usage et corrigés** : après « Charger un projet exemple », le taux physique restait vide jusqu'au rechargement (le cache des taux n'était pas invalidé) ; une saisie faite sur un autre appareil ne rafraîchissait pas les taux consolidés d'un programme (ils dépendent des saisies : le temps réel les invalide maintenant) ; l'en-tête de projet affichait « Aucune activité planifiée » sur trois lignes (remplacé par « — » avec le texte pour les lecteurs d'écran) ; phrase « 1 projet(s) avec des données » remplacée par un vrai pluriel.
- **Non vérifié** : le rôle éditeur dans l'interface (couvert par pgTAP et par les tests d'écran) ; les pgTAP du Lot 2 n'ont pas été rejouées sur le vrai Supabase (elles créent des utilisateurs, même annulés) ; Safari et téléphones réels.

## 14. Lot 2b : cadre logique, phases et étapes, plan de travail annuel (26 novembre 2026)

Trois nouveaux onglets de projet, dans l'ordre du raisonnement S&E : Tableau de bord, **Cadre logique**, Indicateurs, Saisie, **Plan de travail**, **Phases et étapes**, Import, Rapports. L'onglet actif est ramené dans la zone visible de la barre d'onglets, qui défile sur téléphone (8 onglets).

### Cadre logique (`/projets/:id/cadre-logique`)

- **Deux vues du même arbre** : « Arbre » (lignes repliables, indicateurs reliés sous chaque ligne, bouton d'ajout du niveau suivant) et « Matrice » (le tableau classique : logique d'intervention, indicateurs, moyens de vérification, hypothèses et risques). La base calcule les codes ; l'écran ne fait que les afficher.
- **Réordonner = « Monter / Descendre » parmi les frères**, pas de glisser-déposer. Alternative écartée : `@dnd-kit` comme pour les indicateurs. Raison : la hiérarchie est stricte (une activité ne peut être déposée que sous un résultat), un glisser-déposer entre niveaux serait ambigu et difficile au clavier. Changer de parent se fait dans le panneau de la ligne (« Rattaché à », limité aux lignes du bon niveau).
- **Indicateurs reliés** depuis le panneau de la ligne (cases à cocher). Un indicateur n'a qu'une ligne : cocher un indicateur déjà relié ailleurs le **déplace** (le panneau le dit, avec le code actuel). Chaque indicateur affiche son statut (icône et texte, jamais la couleur seule) avec les seuils de l'organisation.
- **Suppression** : le message annonce le nombre de lignes emportées ; les indicateurs reliés sont détachés, pas supprimés.
- Dans le projet exemple, le cadre logique est modifiable (décision 13) ; lecteur et fin d'essai : aucune action, bandeau explicatif.

### Phases et étapes (`/phases`)

- **Cinq phases types en un clic** sur un projet vide (Conception, Démarrage, Mise en œuvre, Suivi-évaluation, Clôture, sans dates : « dates à préciser »). Les phases sont ensuite libres (ajout, renommage, dates, ordre, suppression).
- **Chronologie en SVG** : une barre par phase datée, les étapes en marqueurs (losange = jalon, carré = livrable ; plein vert = atteinte, rouge = en retard, contour = à venir), la date du jour en pointillés. C'est une **vue d'ensemble** : tout le détail est écrit dans les listes dessous, la figure porte un libellé pour les lecteurs d'écran. L'axe s'élargit à tout ce qui déborde du projet ; sur téléphone elle défile horizontalement plutôt que de se réduire à l'illisible.
- **Statut d'une étape modifiable en place** ; passer à « Terminé » date la réalisation du jour si aucune date réelle n'est saisie. « En retard » n'est pas stocké : échéance dépassée, ni terminée ni annulée, avec le nombre de jours.
- Supprimer une phase garde ses étapes (sans phase), elles apparaissent dans « Étapes sans phase ».

### Plan de travail annuel (`/plan-de-travail`)

- **Année fiscale** choisie dans une liste (années du projet, années déjà planifiées, année courante) ; elle suit le mois de début des paramètres S&E (« 2026–2027 » avec un début en juillet). Les trimestres comptent à partir de ce mois.
- **Un trimestre ou des dates précises** à la saisie. Avec des dates, l'année fiscale est celle de la date de début (pas de champ à renseigner en double).
- **Calendrier** (douze colonnes de mois, barre sur la période, partie sombre = réalisation d'une activité en cours, date du jour) **ou Liste** (tableau avec statut modifiable en place). Le calendrier est une aide visuelle : période, statut et avancement sont écrits à gauche ; il défile horizontalement sur téléphone.
- **Cohérence statut / pourcentage** : terminée = 100 %, à faire = 0 % (la base le refuse sinon). L'écran applique la règle quand on change le statut, et le dit sous le champ.
- Le résumé de la page est celui de **l'année affichée** (« Avancement de l'année ») ; le taux physique du projet (en-tête, cartes, programmes) couvre toutes les années. Le budget prévu exclut les activités annulées.
- **Responsable** : texte libre avec suggestions (membres de l'organisation et responsables déjà saisis).
- Une activité se relie à une activité du cadre logique (liste « A1.1.1 — … ») et à une phase.

### Vérifié et non vérifié

- **Tests automatiques** : 52 nouveaux tests Vitest (314 au total) : fonctions pures du cadre logique (arbre, ordre, parents possibles, réordonnancement) et du PTA (années fiscales dont juillet et bissextile, trimestres, positions sur le calendrier), puis les trois écrans avec une base simulée (contenu, lecture seule, fin d'essai, création, validation, statut, pourcentage). Lint, types et build verts ; pgTAP inchangés (442).
- **Session réelle** (comptes de test avec votre accord, supprimés ; base revenue à l'état d'avant, table par table : 1 utilisateur, 1 organisation, 2 projets, 9 indicateurs, 77 saisies, 1 programme à vous, 14 lignes d'historique) :
  - cadre logique : ajout d'une activité avec un indicateur déplacé depuis un autre résultat, code calculé par la base (A1.2.2), « Monter » (les deux codes s'échangent), suppression avec confirmation (renumérotation, indicateur détaché mais conservé) ;
  - plan de travail : création d'une activité au T4 reliée à A1.2.1, taux physique du projet recalculé (59,7 % → 56,7 %), passage à « Terminé » (pourcentage mis à 100 %) ;
  - chronologie, calendrier, listes affichés avec les données du projet exemple ; **axe-core sans violation** sur les trois écrans ; mobile 375 px sans débordement ;
  - lecteur : aucun bouton d'action, aucun statut modifiable, bandeau de lecture seule ; **API réelle** : insertion refusée (403) sur cadre logique, phases et PTA, modification et suppression sans effet, colonne `code` non modifiable (403), anonyme refusé (401).
- **Défauts trouvés à l'usage et corrigés** : colonnes de la matrice écrasées (tableau à colonnes fixes) ; noms d'indicateurs tronqués dans la matrice (retour à la ligne) ; nom de la dernière phase et dernière graduation coupés au bord droit de la chronologie ; listes de statut trop étroites dans les tableaux ; budget débordant de 2 px sur téléphone ; « 1 sur 1 étapes terminées » (pluriel).
- **Non vérifié par l'interface réelle** : création, modification et suppression d'une phase ou d'une étape (testées avec la base simulée ; la base elle-même est couverte par pgTAP) ; rôle éditeur ; calendrier d'une année fiscale décalée (testé en unitaire) ; axe-core sur la vue Matrice ; Safari et téléphones réels.

## 15. Lot 2c : réalisations, prochaines étapes, états d'avancement, documents, étiquettes (24 novembre 2026)

Aucune migration : tout le schéma, les droits, le stockage et le contenu de l'exemple venaient du 2a. Le 2c n'ajoute que des écrans, la lecture et l'écriture de ces tables, et un traitement des erreurs du stockage.

### Navigation du projet : douze pages, trois rubriques

Avec quatre pages de plus, la barre d'onglets du projet en comptait douze et **débordait même sur un écran de bureau** (constaté dans le navigateur : « Documents » n'était plus visible sans faire défiler). Elle est remplacée par deux niveaux : trois rubriques, puis les pages de la rubrique ouverte.

| Rubrique | Pages |
|---|---|
| **Pilotage** | Tableau de bord, Indicateurs, Saisie, Import, Rapports |
| **Planification** | Cadre logique, Plan de travail, Phases et étapes |
| **Mise en œuvre** | Réalisations, Prochaines étapes, États d'avancement, Documents |

Les adresses ne changent pas. La barre de pages garde le nom accessible « Sections du projet » (les tests de bout en bout existants naviguent dans Pilotage et continuent donc de fonctionner) ; les rubriques sont dans une barre « Rubriques du projet ». Sur téléphone, les trois rubriques tiennent sur une ligne et la barre de pages défile.

### Réalisations (`/realisations`)

- Une réalisation : date, intitulé, description, quantité, unité, lieu (texte libre), lien avec un **résultat ou une activité** du cadre logique et avec une activité du plan de travail. Les objectifs globaux et spécifiques ne sont pas proposés (la base les refuserait : `RATTACHEMENT_INVALIDE`).
- **Preuves jointes** : un document déposé « pour » une réalisation. Une réalisation sans pièce l'affiche franchement (« Aucune preuve jointe », avec le bouton pour en joindre une) et le résumé de la page compte celles qui en ont (« 6 réalisations, dont 1 avec preuve jointe ») : **aucune preuve n'est inventée ni présumée**. Supprimer une réalisation garde ses pièces dans les documents.
- Un lecteur peut télécharger les preuves mais ne peut rien écrire.

### Prochaines étapes (`/prochaines-etapes`)

- Libellé, responsable (texte libre, avec les noms des membres en suggestion), échéance, statut (les mêmes cinq statuts que partout), indicateur d'origine facultatif. « En retard » n'est pas stocké : échéance dépassée sur une action ni terminée ni annulée.
- **Tri** : le retard d'abord (le plus ancien en tête), puis les échéances à venir, puis les actions sans date, puis ce qui est fini. **Affichage par défaut : les actions ouvertes** (à faire, en cours, reportées), avec un filtre « Terminées » et « Toutes ». Le statut se change en place.
- **Depuis une alerte d'indicateur** : sur le tableau de bord, une carte d'indicateur en vigilance ou en retard propose « Créer une prochaine étape » à un éditeur ou un administrateur. Le formulaire est prérempli (texte suggéré, modifiable ; indicateur lié) ; la responsabilité et l'échéance restent à la personne. **Si une action ouverte existe déjà pour cet indicateur, la carte la signale (« 1 prochaine étape en cours », lien vers la page) au lieu d'en proposer une de plus**, pour ne pas multiplier les doublons. Le bouton n'apparaît ni pour un lecteur, ni pendant le chargement, ni sur la landing et le deck qui réutilisent la même carte.

### États d'avancement (`/etats-avancement`)

- Un état : titre, période, faits marquants, difficultés, risques. **La période proposée suit le dernier état** (lendemain de sa fin, jusqu'à aujourd'hui, sans dépasser la fin du projet) ; le formulaire dit combien de réalisations tombent dans la période.
- **Les taux de résultats et physique sont figés par la base à la création** (décision 13) ; l'écran les montre en information avant l'enregistrement, avec la mention qu'ils ne changeront plus. Ils ne sont jamais envoyés par le client, et la base refuse de les modifier (vérifié par l'API réelle : 42501). Écart connu : le formulaire calcule les taux du jour côté client, la base côté serveur (date UTC) ; à minuit, ils peuvent différer d'un jour de données.
- Les textes d'un état restent modifiables ; ses taux, jamais. **Pas d'export PDF d'un état** à ce stade (non fait, à décider avec les rapports du Lot 3).

### Documents (`/documents`) et stockage

- Dépôt dans le bucket privé `documents`, au chemin `{organisation}/{projet}/{identifiant}-{nom sans accents ni espaces}.{extension}` (le chemin est vérifié par la base : `DOCUMENT_CHEMIN_INVALIDE` pour un autre dossier ou une remontée `..`). Catégorie (rapport, contrat, justificatif, autre), description, preuve d'une réalisation.
- **Types acceptés** : PDF, images PNG/JPEG/WebP, Office et OpenDocument, CSV, texte, zip ; **20 Mo au plus**. Le refus se fait d'abord dans le formulaire (message clair), puis par le bucket (vérifié à la main : un fichier HTML est refusé en 415, un dépôt dans le dossier d'une autre organisation en 403). Le type est celui annoncé par le navigateur, complété par l'extension quand il est vide : le bucket filtre sur ce type annoncé, il n'inspecte pas le contenu du fichier (pas d'antivirus).
- **Échec à moitié fait** : le fichier est déposé puis sa ligne enregistrée ; si la ligne échoue, le fichier est retiré. À la suppression, la ligne part d'abord puis le fichier ; si le fichier ne peut pas être retiré, la personne en est prévenue (il reste invisible et occupe de la place). Limite déjà connue (décision 13) : supprimer un **projet** laisse ses fichiers.
- **Téléchargement** par lien signé qui expire au bout d'une minute, nommé d'après le document avec l'extension d'origine. Pas d'aperçu intégré, pas de versions d'un même document.
- Les erreurs du stockage (fichier trop gros, type refusé, droits) ont leurs propres messages ; elles n'ont pas de code Postgres, elles sont reconnues par leur texte.

### Étiquettes

- Sous le titre du projet : étiquettes libres (typologie d'intervention : formation, infrastructure, plaidoyer…), **dix au plus**, en minuscules, espaces simplifiés (même normalisation que la base). Ajout et retrait pour un éditeur ou un administrateur, y compris sur le projet exemple (décision 13). Les étiquettes déjà utilisées dans l'organisation sont proposées à la saisie.
- Dans la **liste des projets** : les étiquettes s'affichent sur chaque carte et une liste « Étiquette » filtre les projets (elle n'apparaît que si au moins une étiquette existe).

### Accessibilité

axe-core a trouvé un vrai défaut sur les trois premiers écrans écrits : des titres de niveau 3 sans titre de niveau 2 au-dessus (l'ordre des titres saute). Les cartes sont maintenant des titres de niveau 2. Le **tableau de bord** avait le même défaut depuis le Lot 1 (cartes d'indicateurs en niveau 3 juste sous le titre de la page) : un titre de niveau 2 masqué visuellement (« Indicateurs du tableau de bord ») a été ajouté.

### Vérifié et non vérifié

- **Tests automatiques** : 391 tests Vitest (77 nouveaux) : fonctions pures du suivi (tri et retard des actions, période suggérée, types et tailles de fichiers, chemin de stockage, normalisation des étiquettes, taille lisible), erreurs de stockage, puis chaque écran avec une base simulée qui sait maintenant enregistrer les dépôts, retraits et liens signés du stockage (contenu, lecture seule, fin d'essai, création, validation, statut en place, suppression avec confirmation, dépôt et refus de fichier, téléchargement, taux jamais envoyés), la carte d'indicateur avec son bouton, les étiquettes et la navigation en rubriques (chacune des douze pages appartient à une rubrique et une seule). Types, lint et build verts ; pgTAP inchangés (442), aucune migration.
- **Session réelle** (comptes de test créés dans votre Supabase **avec votre accord**, puis supprimés ; base revenue à l'état d'avant, table par table, stockage compris : 1 utilisateur, 1 organisation, 1 programme à vous, 2 projets, 9 indicateurs, 77 saisies, 12 lignes de cadre logique, 5 phases, 7 étapes, 9 activités, 5 réalisations, 4 prochaines étapes, 1 état, 3 étiquettes, 21 lignes d'historique, 0 fichier) :
  - **rôle éditeur, pour la première fois** : dépôt d'un vrai PDF comme preuve d'une réalisation (fichier présent dans le stockage, ligne en base avec le bon chemin, bon auteur, lien avec la réalisation), création d'une réalisation avec quantité décimale et lien A2.1.1, création d'une prochaine étape depuis l'alerte d'un indicateur (la carte passe de « Créer une prochaine étape » à « 1 prochaine étape en cours »), passage de cette action à « Terminé », rédaction d'un état d'avancement (taux enregistrés par la base : 34,32 % et 59,67 %, identiques à la vue SQL), ajout d'étiquettes (normalisation, doublon refusé, plafond de dix), suppression d'un document (ligne et fichier partis ensemble) ;
  - **lecteur** : aucun bouton d'écriture sur les cinq écrans, étiquettes figées, téléchargement possible ; **API réelle** : insertion refusée (403/42501) sur réalisations, prochaines étapes, états, documents, étiquettes et dépôt de fichier, suppression et modification sans effet ; anonyme refusé (401) sur les tables et la vue, liste du stockage vide ;
  - **règles de la base** : fichier HTML refusé (415), dossier d'une autre organisation refusé (403), chemin hors du projet et remontée `..` refusés (`DOCUMENT_CHEMIN_INVALIDE`), onzième étiquette refusée (`ETIQUETTES_MAX`), taux d'un état non modifiables (42501) ;
  - **lien signé** : le fichier se lit (200, contenu intact) ;
  - **axe-core sans violation** sur les quatre écrans, avec le formulaire de chaque écran ouvert, et sur le tableau de bord ; mobile 375 px sans débordement horizontal sur les cinq écrans.
- **Défauts trouvés à l'usage et corrigés** : la barre d'onglets débordait à douze pages, même sur bureau (→ rubriques) ; les trois rubriques passaient sur deux lignes sur téléphone ; avec dix étiquettes, la carte d'avancement de l'en-tête était écrasée (→ largeur fixe) ; l'ordre des titres (voir plus haut).
- **Non vérifié** : le nom du fichier téléchargé (le navigateur intégré ne montre pas l'en-tête `Content-Disposition` ; le téléchargement par lien signé est vérifié, pas la boîte de dialogue du navigateur) ; le **glisser-déposer** d'un fichier (le choix par bouton est exercé, le dépôt par glisser n'est testé nulle part) ; un fichier proche de 20 Mo ; la modification d'un document, d'une réalisation ou d'une prochaine étape par l'interface réelle (testée avec la base simulée) ; la fin d'essai sur le stockage (couverte par pgTAP, pas rejouée en réel) ; le rôle administrateur sur ces écrans ; axe-core sur les écrans de la rubrique Planification après le changement de navigation ; Safari et téléphones réels.

## 16. Lot 2d : parcours de bout en bout, accessibilité des écrans, landing (24 novembre 2026)

Le Lot 2 est complet. Ce dernier point de contrôle ne change pas le schéma ; il ajoute les tests de bout en bout qui manquaient au cœur S&E, rend la landing fidèle à ce qui existe, et a fait remonter un défaut réel.

### Landing : « Disponible » et « Bientôt »

- Le bloc sous les quatre fonctions de la section « Solution » est scindé en deux : **« Disponible »** (programmes et taux d'avancement, cadre logique, plan de travail annuel, phases et étapes, réalisations et preuves jointes, prochaines étapes, états d'avancement, documents du projet) et **« Bientôt »** (carte des zones, suivi budgétaire, rapports automatiques programmés, saisie hors ligne).
- **Règle** : une fonction passe de « Bientôt » à « Disponible » quand elle est livrée **et exercée dans l'application**, pas avant. Le test de landing vérifie qu'aucune fonction n'est dans les deux listes et que ce qui est annoncé « Bientôt » n'y figure pas déjà.
- La réponse de la FAQ « bailleurs » ne dit plus que le cadre logique est « prévu pour une prochaine étape » : elle décrit le cadre logique, le plan de travail annuel et les preuves jointes qui existent.
- Inchangés, parce que ces fonctions n'existent toujours pas : « Rapports automatiques programmés » dans les tarifs (badge « Bientôt »), « Programme pilotes » (badge « Bientôt »), le paiement en ligne.

### Tests de bout en bout (Playwright, Chrome du poste, vrai Supabase)

Tout est décrit dans `e2e/README.md`. Aides communes dans `e2e/aide.ts` (comptes, connexion, session d'un rôle, navigation par rubriques, axe-core, débordement horizontal) ; `parcours.spec.ts` et `accessibilite.spec.ts` les réutilisent.

| Fichier | Ce qu'il joue |
|---|---|
| `coeur-se.spec.ts` | Un projet suivi de bout en bout avec les trois rôles (neuf tests de la phase 1, un de la phase 2) : projet, indicateurs, cadre logique à quatre niveaux avec codes calculés, indicateur relié, cinq phases types, jalon atteint, activité du plan de travail (le taux physique du projet suit), saisie, alerte d'indicateur → prochaine étape → terminée, état d'avancement aux taux figés (une saisie de plus change le projet, pas l'état), étiquettes, programme et consolidation, filtre de la liste ; l'éditeur enregistre une réalisation et dépose une preuve (HTML et plus de 20 Mo refusés, vrai PDF, téléchargement), la modifie puis la supprime (le fichier part avec) ; le lecteur consulte et télécharge, rien ne s'écrit ; nettoyage par l'administrateur. Phase 2 : bandeau de fin d'essai et aucune action d'écriture sur sept écrans. |
| `accessibilite-app.spec.ts` | axe-core sur **chaque écran de l'application** (liste des projets, programmes, équipe, paramètres, les douze pages du projet), **chaque formulaire ouvert** (nouveau projet, nouveau programme, réalisation, prochaine étape, état, dépôt de document, phase, étape, activité, ligne du cadre logique) et les vues alternatives (matrice du cadre logique, liste du plan de travail). Sur téléphone (375 px) : aucun débordement horizontal sur seize écrans, trois rubriques sur une ligne. Le projet d'exemple fournit le contenu ; il est chargé puis supprimé. |
| `api.spec.ts` (complété) | Lecteur refusé (403) sur réalisations, prochaines étapes, états, documents, étiquettes et dépôt de fichier ; éditeur : HTML refusé, dossier d'une autre organisation refusé, PDF accepté puis retiré, chemin de document invalide refusé, taux d'un état non modifiables, rattachement invalide refusé ; anonyme refusé (401) sur huit tables et vues ; phase 2 : `ESSAI_EXPIRE` sur les nouvelles tables et dépôt de fichier refusé. |

Le parcours du cœur S&E a besoin de **place dans le quota de trois projets de l'essai** : s'il n'y en a pas, il le dit et s'arrête (`test.skip` explicite) au lieu d'échouer sans explication. Entre deux passages, `supabase/e2e/creer_comptes.sql` donne les requêtes de nettoyage (projets, programmes, fichiers).

### Défaut réel trouvé par ces tests : le nom du fichier téléchargé

Un document « Bon de réception » se téléchargeait sous le nom **« Bon de r%C3%A9ception.pdf »**. La cause est dans `supabase-js` : l'option `download` de `createSignedUrl` encode le nom, puis la bibliothèque encode l'adresse entière une seconde fois ; le serveur décode une fois et renvoie le texte encore encodé. Contournement : le lien signé est demandé sans l'option et le nom (avec l'extension du fichier d'origine) est ajouté à l'adresse, encodé une seule fois (`src/lib/documents.ts`). Le serveur renvoie alors `filename*=UTF-8''…` correct (vérifié sur l'en-tête réel) et le test de bout en bout lit « Bon de réception.pdf ». Cinq tests unitaires verrouillent le cas (accents, apostrophe, tiret long, lien sans paramètre, erreur du stockage). C'était exactement ce que la décision 15 listait comme « non vérifié » ; le jouer en navigateur réel l'a démenti.

Autres constats, côté tests seulement : la notification de succès est annoncée deux fois dans le DOM (un texte visible et un texte pour lecteurs d'écran) : les tests cherchent donc `.first()` ; une saisie « aberrante » (écart net avec les valeurs précédentes) demande une confirmation avant d'être enregistrée, ce qui est voulu ; **sans délai d'action, Playwright attendait un bouton absent pendant dix minutes** : `actionTimeout: 20 s` est maintenant dans `playwright.config.ts`, un élément manquant échoue en vingt secondes.

### Vérifié et non vérifié

- **Tests automatiques** : 398 tests Vitest (7 de plus qu'au 2c : le nom du fichier téléchargé, la landing), typage, lint et build verts ; pgTAP inchangés (442), aucune migration.
- **Tests de bout en bout joués pour de vrai** (trois comptes de test et une organisation de test créés dans votre Supabase **avec votre accord**, puis supprimés ; base revenue à l'état d'avant, table par table, stockage compris : 1 utilisateur, 1 organisation, 1 programme à vous, 2 projets, 9 indicateurs, 77 saisies, 12 lignes de cadre logique, 5 phases, 7 étapes, 9 activités, 5 réalisations, 4 prochaines étapes, 1 état, 3 étiquettes, 21 lignes d'historique, 1 invitation, 0 fichier ; fichier d'identifiants et traces Playwright, qui contiennent les mots de passe de test, supprimés) :
  - **phase 1, passe complète sur la suite entière** (bureau et téléphone) : 60 réussis, 51 ignorés par construction (tests réservés au bureau, au téléphone ou à la phase 2), **1 échec** : un contrôle d'API du Lot 1 qui supposait qu'un projet et un indicateur traînent déjà dans l'organisation (corrigé : la spec d'API crée et supprime son propre projet). Landing, deck et accessibilité des pages publiques sont passés avec la nouvelle landing ;
  - **après ces corrections, rejoués séparément** : API 7 réussis ; parcours du Lot 1 10 réussis ; cœur S&E 9 réussis ; accessibilité des écrans 1 réussi au bureau (**aucune violation** sur tous les écrans, formulaires et vues alternatives, dont la **matrice du cadre logique**, jusqu'ici jamais contrôlée) et 1 réussi sur téléphone ;
  - **phase 2 (essai terminé)** : parcours du Lot 1, API (deux tests) et cœur S&E : tous réussis ;
  - je n'ai **pas** rejoué la suite entière d'une seule traite après le dernier jeu de corrections : chaque morceau modifié l'a été, séparément.
- **Lighthouse (mobile, médiane de trois passes)** après le changement de landing : accessibilité, bonnes pratiques et SEO **100** ; performance **89** (passes : 78, 89, 89). Le point ouvert du Lot 1 (performance sous 90, médiane de 80 alors) reste ouvert, à 1 point du seuil, sans régression due à la landing.
- **Défauts trouvés par ces tests** : le nom du fichier téléchargé (corrigé, plus haut) ; côté tests, plusieurs courses et suppositions fausses, toutes corrigées : une suppression « constatée » avant d'avoir eu lieu (tant qu'une confirmation est ouverte, le reste de la page est masqué aux technologies d'assistance et `getByRole` ne voit plus rien) qui laissait un projet de test derrière elle ; un projet créé en double dans le test des limites de plan du Lot 1 quand le formulaire était rouvert pendant sa fermeture (la cause exacte côté application n'est pas établie : en usage humain, deux créations en 0,6 s avec le même nom sont improbables) ; un décompte de projets lu avant le chargement de la liste.
- **Non vérifié** : Safari et téléphones réels (les tests utilisent Chrome et l'émulation d'un téléphone) ; le parcours du cœur S&E sur téléphone (il est volontairement réservé au bureau ; seul le débordement des écrans est contrôlé sur téléphone) ; le glisser-déposer d'un fichier (le choix par bouton est joué, pas le glisser) ; un fichier proche de 20 Mo réellement envoyé (seul le refus au-delà de la limite est joué) ; le rôle administrateur sur les écrans du suivi (le parcours utilise l'administrateur pour créer et supprimer, sans contrôler ses droits propres sur ces écrans).

### Ce qui reste, hors du Lot 2

Le Lot 3 (localités et carte, acteurs, bénéficiaires, finances et budgets, planning des composantes, rapports de programme, rapports programmés, paiement en ligne) n'est pas commencé : il exige votre instruction explicite. Restent aussi les éléments à fournir par vous (domaine, envoi d'e-mails, etc., voir `PLACEHOLDERS.md`) et le point de performance de la landing.

## 17. Pages légales : conditions d'utilisation, confidentialité, mentions légales (25 novembre 2026)

Sur votre demande (« procéder à la meilleure des manières, conformément à ce qui se fait de mieux au Sénégal »), les trois textes ont été rédigés ou refaits à partir de la loi elle-même, pas de modèles de sites.

### Sources lues

- **Loi n° 2008-12** (données à caractère personnel) : texte intégral lu (WIPO Lex). Retenu : définitions (art. 4), cas où le consentement n'est pas requis (art. 33), déclaration préalable et récépissé (art. 18, 22), transfert à l'étranger (art. 49 à 51), contrat écrit avec les sous-traitants (art. 39, 70), sécurité (art. 71), les neuf informations à donner à la collecte (art. 58), droits d'accès (art. 62), d'opposition (art. 68), de rectification et de suppression avec **délai d'un mois** (art. 69), traceurs (art. 61).
- **Loi n° 2008-08** (transactions électroniques) : articles 1 à 24 lus ; art. 5 (éditeur et hébergeur) et art. 10 (informations à rendre accessibles : raison sociale, adresse, e-mail, **téléphone**, RCCM, capital, NINEA, prix) ; art. 24 (conditions contractuelles accessibles, conservables et reproductibles). **Décret n° 2008-718** : lu en entier (art. 8 : mentions pour le consommateur ; art. 34 à 39 : contrats électroniques entre professionnels, conditions « datées », version applicable à produire en cas de litige).
- **Modèles consultés** : jourbeni.com (confidentialité et conditions) pour la structure d'un contrat de SaaS ; farata.sn était injoignable. Aucun des deux ne sert de référence juridique : celui qui a pu être lu ne cite aucune loi sénégalaise.

### Ce que cela a changé

- **Plus d'« intérêt légitime ».** La loi sénégalaise ne connaît pas cette base (art. 33 : consentement, obligation légale, mission d'intérêt public, exécution d'un contrat, sauvegarde des intérêts de la personne). L'ancienne politique s'en réclamait pour la sécurité et la mesure d'audience ; elle s'appuie maintenant sur l'exécution du contrat, l'obligation de sécurité (art. 71) et, pour les demandes de contact, le consentement et les mesures précontractuelles.
- **Politique de confidentialité** : les neuf informations de l'article 58 sont toutes présentes (responsable, finalités, catégories de données et caractère obligatoire ou facultatif, destinataires, durée, droits, possibilité de ne plus figurer au fichier, transfert à l'étranger) ; **délai de réponse d'un mois**, qui est celui de la loi ; sous-traitants nommés ; cookies et stockage local décrits tels que le code les utilise (la session est dans le stockage local du navigateur, aucun cookie publicitaire) ; mention de l'Irlande comme transfert à déclarer à la CDP.
- **Mentions légales** : alignées sur l'article 10 de la loi 2008-08 (téléphone, adresse, RCCM, capital, NINEA, hébergeur avec adresse et téléphone, prix hors taxes ou toutes taxes comprises, réclamations par e-mail et par courrier).
- **Conditions générales d'utilisation (nouvelle page, 19 articles)** : service **réservé aux professionnels** (ce qui écarte les règles propres aux consommateurs, dont la rétractation de 7 jours ouvrables) ; comptes et rôles tels que le produit les applique ; essai de 14 jours puis **lecture seule** (c'est ce que fait la base) ; prix et paiement par virement ou mobile money, sans paiement en ligne ; résiliation ; règles d'usage (20 Mo, types de fichiers) ; données de l'organisation, restitution et suppression ; **clause de sous-traitance** (art. 9) qui tient lieu du contrat écrit exigé par les articles 39 et 70 ; disponibilité sans engagement de sauvegarde (Supabase Pro n'est pas activé) ; responsabilité plafonnée ; signalement de contenus illicites (les éléments de l'article 3 de la loi 2008-08) ; modification avec préavis ; droit sénégalais.
- **Acceptation expresse à l'inscription** : une case à cocher, jamais précochée, bloque la création du compte (inscription directe et invitation). Elle transmet **la version** acceptée avec la demande d'inscription ; depuis le §18, la base l'enregistre dans le profil avec **sa propre horloge** (`conditions_version`, `conditions_acceptees_le`), ce qui permet de produire la version applicable (décret 2008-718, art. 36). Les deux textes s'ouvrent dans un nouvel onglet pour ne pas perdre le formulaire.
- **Une seule source** : `src/lib/legal.ts` porte la version et les durées (90 jours, 30 jours, 24 mois, préavis de 30 jours) pour que les pages et l'enregistrement ne divergent pas. Les valeurs sont des **choix proposés**, listés dans `PLACEHOLDERS.md`.

### Limites, dites franchement

- **Aucun avocat n'a relu ces textes** ; chaque page l'affiche. Ils sont une base sérieuse, pas un avis juridique.
- **Preuve de l'acceptation** : à l'origine (version du 25 novembre au matin), elle ne reposait que sur les métadonnées du compte, modifiables par l'utilisateur, avec la date de son navigateur. Cette limite est levée au §18 (colonnes protégées, horloge de la base). Les comptes créés avant ce changement n'ont aucune acceptation enregistrée.
- **Non lu** : articles 25 à 54 de la loi 2008-08 (formation du contrat, signature, conservation précise) ; la règle d'un éventuel « double clic » n'a donc pas été vérifiée, la case à cocher en tient lieu. Les normes simplifiées et le formulaire de déclaration de la CDP (art. 19) n'ont pas été lus.
- **Réforme** : un projet de loi remplaçant la loi 2008-12 est évoqué depuis 2019 ; je n'ai trouvé aucune preuve qu'il ait été voté, sans pouvoir l'exclure.
- **Régime du transfert vers l'Irlande** (art. 49 à 51) : à trancher par un juriste ; la loi ne donne pas de liste de pays adéquats.
- **À votre charge** : déclarer le traitement à la CDP avant l'ouverture au public (seul le récépissé autorise la mise en œuvre), accepter les contrats de traitement des données de Supabase, Vercel et Resend, et fournir les faits listés dans `PLACEHOLDERS.md`.

### Vérifié

Types, lint et 412 tests Vitest verts (dont les nouveaux : chaque page couvre les rubriques exigées, signale en évidence ce qui reste à compléter, ne contient aucun fait inventé ; l'inscription refuse sans acceptation et enregistre la version et la date). Accessibilité automatique (axe) sans violation sur les trois pages légales et l'inscription. Pages prérendues et ajoutées au plan du site. Rien n'a été joué avec un compte réel : aucune inscription n'a été créée.

## 18. Acceptation protégée et nettoyage des fichiers de projets supprimés (25 novembre 2026)

Les deux points proposés à la fin du §17 (« Vas-y ») : une preuve d'acceptation que le client ne peut pas écrire, et la suppression réelle des fichiers d'un projet supprimé. Deux migrations, **écrites, testées en local (477 assertions pgTAP) puis appliquées sur le vrai Supabase** : `20261126110000_acceptation_conditions.sql` et `20261126120000_fichiers_a_retirer.sql` (versions du projet distant : `20261125100814`, `20261125100843`).

### Acceptation des conditions, enregistrée par la base

- Deux colonnes sur `public.profiles` : `conditions_version` (étiquette `aaaa-mm-jj`, validée par son format) et `conditions_acceptees_le` (**horloge de la base**, au moment de la création du compte). Elles sont renseignées ensemble ou pas du tout (contrainte). Les droits par colonne existants (écriture limitée à nom, téléphone, langue) les protègent déjà : un membre ne peut pas les modifier, ce qui est testé (refus `42501`).
- Le déclencheur d'inscription `private.creer_compte` lit `conditions_version` dans les métadonnées d'inscription (le formulaire l'envoie), ignore toute date envoyée par le client, et fonctionne pour l'inscription directe comme sur invitation. Le formulaire n'envoie plus de date.
- **Choix : la base n'impose pas l'acceptation.** Un compte créé sans version (script d'administration, tableau de bord, appel direct à l'API) est accepté avec NULL, ce qui le rend repérable. Imposer la version aurait cassé la création de comptes hors formulaire et les scripts de test ; c'est durcissable plus tard si une inscription par un tiers (Google, par exemple) est ajoutée avec son propre écran d'acceptation.
- **Ce que cela prouve, et ne prouve pas** : la base horodate l'inscription et conserve l'étiquette de version déclarée ; elle ne voit pas la case cochée. Un appel direct à l'API d'authentification peut déclarer une version sans passer par l'écran. En cas de litige, la version se retrouve dans l'historique du dépôt (`src/lib/legal.ts`, pages légales). Une réacceptation à chaque nouvelle version n'existe pas encore : la colonne garde la dernière acceptation à l'inscription seulement.
- Aucun compte existant n'est modifié : le seul profil de la base garde NULL.

### Fichiers des documents supprimés : une file tenue par la base, vidée par l'application

- **Le problème** : supprimer un projet supprime ses lignes `documents` en cascade, pas les fichiers du bucket. La base ne peut pas les retirer elle-même (supprimer dans `storage.objects` n'enlève que la ligne de métadonnées, pas le fichier). Seule l'API de stockage supprime vraiment.
- **La solution, sans tâche planifiée ni clé de service** : un déclencheur `AFTER DELETE` sur `documents` inscrit chaque chemin dans `private.fichiers_a_retirer` (table privée, illisible par les clients), quel que soit le chemin de la suppression : document seul, projet, organisation. Deux fonctions : `fichiers_a_retirer()` (chemins que la personne peut retirer) et `fichiers_retires(chemins)` (vide la file). L'application retire les fichiers par l'API de stockage avec les droits de la personne connectée (`retirerFichiersOrphelins`, `src/lib/documents.ts`), puis vide la file.
- **Quand** : juste après la suppression d'un projet ; après la suppression d'un document ; et au chargement de l'application par un admin ou un éditeur (`useNettoyageFichiers`). Un échec (réseau, onglet fermé) se rattrape donc tout seul à la session suivante.
- **Droits** : les mêmes que la politique de stockage « suppression par admin et éditeur » (rôle admin ou éditeur, organisation autorisée à écrire). Sans cela, l'API de stockage répondrait « succès » sans rien supprimer (la sécurité par ligne masque les fichiers) et la file serait vidée à tort. Un lecteur ne voit rien ; une organisation dont l'essai est terminé garde ses chemins en file, invisibles, jusqu'à ce qu'elle puisse écrire.
- **Une organisation supprimée** laisse ses chemins en file (pas de clé étrangère, exprès). Procédure d'exploitation, dans cet ordre : supprimer l'organisation en SQL (les chemins entrent en file, testé), supprimer le dossier `{org_id}/` du bucket `documents` depuis le tableau de bord Supabase (Storage), puis `delete from private.fichiers_a_retirer where org_id = '…'` (voir `PLACEHOLDERS.md`). Le même geste sert à la fermeture d'un compte promise dans les conditions (90 jours).
- **Non traité** : les fichiers qui seraient orphelins sans qu'une ligne `documents` n'ait jamais existé (échec du retrait après un dépôt dont l'enregistrement a échoué : rare, l'application tente déjà de les retirer). La base contenait 0 fichier et 0 document au moment de la migration : rien à rattraper.

### Vérifié et non vérifié

- **Vérifié** : 477 assertions pgTAP passent en local (442 → 477 : 14 pour l'acceptation, 21 pour la file, dont la suppression d'une organisation à l'essai terminé) ; 425 tests Vitest ; types et lint propres. Sur le vrai Supabase : colonnes, droits (le client ne peut ni écrire ni insérer les colonnes, `anon` ne les lit pas), fonction d'inscription à jour, déclencheur et fonctions présents, droits d'exécution (`anon` refusé), table de file illisible, aucune donnée modifiée. Les conseillers de sécurité ne signalent rien de nouveau, hormis les deux fonctions exécutables par `authenticated` (voulu : elles vérifient le rôle elles-mêmes) et la table de file sans règle (voulu : tout refus).
- **Vérifié en réel (même jour, comptes de test avec votre accord, tous supprimés ensuite)** : `e2e/fichiers-acceptation.spec.ts`, 5 tests, avec de vraies sessions sur le vrai Supabase. (1) Le déclencheur d'inscription réel, sur la vraie table des comptes, enregistre la version et une date de la base pour l'administrateur (inscription directe) et pour l'éditeur (inscription sur invitation), et rien pour le lecteur sans version. (2) Un membre ne peut ni modifier ni forger son acceptation (refus 403, code 42501, valeurs intactes), mais modifie toujours ses autres champs. (3) Le lecteur ne voit rien dans la file et ne peut rien en retirer ; l'anonyme est refusé. (4) Supprimer un projet **dans l'application** retire son fichier du bucket réel et vide la file. (5) Supprimer un projet par l'API seule, sans nettoyage, laisse le fichier et son chemin en file ; l'éditeur qui ouvre l'application le retire tout seul. Les parcours existants (`coeur-se`, `api` : 16 réussis, 3 ignorés car hors phase) passent toujours, dont la suppression d'un document puis celle du projet avec ses fichiers. Après suppression des comptes, la base est identique à son état de départ, table par table (1 utilisateur, 1 organisation, 2 projets, 0 document, 0 fichier, file vide).
- **Toujours non vérifié** : l'inscription **par le formulaire** (la confirmation d'e-mail exige un SMTP : Resend sans domaine, voir `PLACEHOLDERS.md`) ; le chemin réel du formulaire jusqu'aux métadonnées est couvert par un test d'écran, et le déclencheur par le test réel ci-dessus, mais pas bout en bout. La phase 2 (fin d'essai) n'a pas été rejouée pour la file (couverte en pgTAP). Lighthouse et les autres points du §16 restent ouverts.

## 19. Lot 3a : finances et budgets (25 novembre 2026)

Sur « Commit et poursuis » : le commit `65e16bb` contient tout le travail précédent ; le Lot 3 est démarré, par sous-lots, dans l'ordre ci-dessous. Chaque sous-lot suit le même rituel que le Lot 2 (migration, tests de base, écrans, états vides, point de contrôle).

### Découpage du Lot 3

| Sous-lot | Contenu | État |
|---|---|---|
| **3a** | Budgets par poste et par année, dépenses avec justificatif, taux financier | Construit (ce §) ; parcours réel à rejouer |
| 3b | Composantes et planning (Gantt en SVG maison) | Non commencé |
| 3c | Annuaire d'acteurs ; bénéficiaires (effectifs agrégés, jamais de fiches nominatives par défaut) | Non commencé |
| 3d | Localités (région, département, commune, village) et carte | Non commencé. **Demande des données géographiques réelles et sourcées** (référentiel des localités du Sénégal, fonds de carte) : je n'inventerai ni noms ni coordonnées |
| 3e | Rapport consolidé de programme ; rapports programmés | Non commencé. Le programmé exige un domaine d'envoi vérifié (Resend, voir `PLACEHOLDERS.md`) |
| 3f | Paiement en ligne | Non commencé. Exige un compte chez un prestataire de paiement : à votre initiative, pas la mienne (règle d'or 7) |

### Modèle de données (migration `20261126130000_lot3a_finances.sql`, appliquée : version distante `20261125105250`)

- **`budget_lignes`** : un poste de dépense pour une année (`annee`, `poste`, `montant_prevu`, `notes`). Unique par projet, année et poste sans tenir compte de la casse. **`depenses`** : date, libellé, montant strictement positif, fournisseur, numéro de pièce, ligne du budget, justificatif facultatif (un document du même projet).
- Mêmes règles que les lots précédents : RLS (lecture par les membres, écriture par admin et éditeur), `org_id` dérivé du projet et immuable, droits par colonne, `ESSAI_EXPIRE` après la fin d'essai, `created_by` forcé.
- **Une ligne qui a des dépenses ne se supprime pas** (clé étrangère sans action : erreur 23503, traduite par l'application « élément utilisé ailleurs »). Choix de la clé « sans action » plutôt que « restreindre » : la suppression d'un projet efface lignes et dépenses dans la même instruction et doit aboutir, ce que « restreindre » aurait empêché selon l'ordre des cascades.
- **Un justificatif supprimé laisse la dépense**, sans pièce (« sans justificatif » est dit à l'écran). Le fichier d'un justificatif part avec son document, par la file du §18.
- **Aucune conversion de devise.** Les sommes d'un projet sont dans sa devise.

### Taux financier

- **Projet** : dépenses / somme des lignes budgétaires, en %, **sans plafond** : 130 % est une information (dépassement), pas une erreur. Sans ligne budgétaire, ou avec un budget total nul, il n'y a **pas de taux** (jamais de division par zéro, jamais un 0 % trompeur). Un budget sans dépense donne 0 %.
- **Programme** : moyenne simple des taux des projets qui ont un budget, **chacun plafonné à 100** (comme le taux de résultats), avec le nombre de projets en dépassement. On ne somme jamais les montants d'un programme.
- **État d'avancement** : le taux financier est figé à la rédaction, comme les deux autres (colonne `taux_financier`, déclencheur existant). Les états déjà rédigés gardent NULL.
- Affiché partout où l'étaient les deux autres taux (en-tête du projet, listes de programmes, détail d'un programme, états d'avancement) ; le « Bientôt » qui tenait la place du financier est remplacé. Un dépassement est dit en toutes lettres (« Budget dépassé »), pas seulement par la valeur ni par la couleur.
- **Défaut trouvé par les tests de base** : `least(100, NULL)` vaut 100 en SQL ; sans filtre, un projet sans budget comptait pour 100 % dans la moyenne du programme (73 % au lieu de 60 % sur le cas de test). Corrigé avant l'application de la migration, avec le cas dans les tests.

### Écrans

- Une page **Finances** dans la rubrique « Mise en œuvre » : synthèse (prévu, dépensé, reste ou dépassement, taux), budget par poste et par année (tableau accessible, badge « Dépassé » avec icône et texte), liste des dépenses filtrable par ligne, avec téléchargement du justificatif ; formulaires de ligne et de dépense. Le formulaire de dépense propose « Déposer un nouveau fichier » (déposé comme document de catégorie justificatif, retiré si la dépense n'est pas enregistrée), ou un document déjà déposé.
- Un écart entre le budget saisi à la création du projet et la somme des lignes est signalé, jamais corrigé.
- Les dépenses futures sont refusées par l'écran (une dépense enregistrée est une dépense effectuée) ; la base n'impose que des bornes plausibles (2000 à 2100).
- **Projet exemple** : budget et dépenses fictifs (15 lignes, 15 dépenses, 250 000 000 FCFA, 24,8 % d'exécution à la date du chargement), dont un poste en dépassement pour montrer l'alerte ; ajoutés par un déclencheur sur la création du projet exemple et au projet exemple déjà chargé.

### Limites

- Pas d'export PDF ou Excel du budget et des dépenses, pas d'import de budget par fichier, pas de partie financière dans le rapport PDF du projet.
- « Année » suit la convention du plan de travail (l'année où l'exercice commence) mais la base ne vérifie pas qu'une dépense tombe dans l'exercice de sa ligne ; le mois de début d'exercice des paramètres S&E n'est pas encore utilisé ici.
- Les dépenses ne sont pas réservées aux admins : tout éditeur peut en enregistrer (à valider, voir `PLACEHOLDERS.md`).

### Vérifié et non vérifié

- **Vérifié** : 544 assertions pgTAP (dont 67 pour ce lot : isolation, rôles, règles, fin d'essai, vues, programme, états figés, projet exemple) ; 473 tests Vitest (dont 25 pour la page Finances, la synthèse et les formulaires) ; types et lint propres. Sur le vrai Supabase : migration appliquée, projet exemple rempli (15 et 15, 250 000 000 prévus, 62 100 000 dépensés, 24,8 %), droits et RLS vérifiés, aucune alerte de sécurité nouvelle.
- **Vérifié en réel (même jour, comptes de test avec votre accord, tous supprimés ensuite)** : `e2e/finances.spec.ts`, 5 tests sur le vrai Supabase. Un éditeur crée deux lignes de budget (un doublon est refusé en le disant), enregistre une dépense avec un vrai PDF comme justificatif (téléchargé, il commence par `%PDF-`) puis une dépense sans justificatif qui dépasse son poste (centimes conservés, « Dépassé » à 130 %), et le taux financier de 70 % apparaît dans la synthèse et dans l'en-tête du projet. Un état d'avancement fige ce 70 % : après une dépense de plus, l'en-tête passe à 77 % et l'état reste à 70 %. Le lecteur consulte et télécharge, sans aucun bouton d'écriture ; l'API lui refuse l'écriture. La base refuse la suppression d'une ligne qui a des dépenses (409, code 23503), un montant nul ou négatif et une date de 1999 (400, code 23514). Supprimer le projet retire ses dépenses, ses lignes et le fichier du justificatif du stockage.
- **Accessibilité (axe) et débordement sur téléphone** : la page Finances et ses deux formulaires ont été ajoutés à `accessibilite-app.spec.ts`. **Défaut trouvé et corrigé** : sur téléphone (375 px), la page débordait de 348 px, car les libellés masqués du tableau (`sr-only`, positionnés en absolu) échappaient au conteneur défilant ; le conteneur est maintenant le bloc de référence (`relative overflow-x-auto`), le même motif que les autres tableaux, et la page tient dans l'écran (largeur du document = 375 px). Plus aucune violation axe.
- **Suite complète rejouée** (bureau et téléphone) : 72 réussis, 62 ignorés (phase 2 et cas propres à un seul format), 0 échec ; elle comprend les parcours des Lots 1 et 2 (états d'avancement, programmes, documents, rôles, temps réel). **Intermittence constatée** : le contrôle d'accessibilité des écrans a échoué deux fois sur environ neuf passages (page encore blanche après 10 s, puis une fenêtre non ouverte), sans violation ; il a ensuite passé cinq fois de suite. Je l'attribue à la lenteur du chargement depuis ce poste et j'ai porté l'attente du titre de page de 10 à 20 s ; je ne peux pas exclure une cause dans l'application.
- Après suppression des comptes de test, la base est **identique à son état de départ**, table par table (1 utilisateur, 1 organisation, 2 projets, 15 lignes et 15 dépenses du projet exemple, 0 document, 0 fichier, file vide).
- **La landing** annonce maintenant « Budget, dépenses et taux financier » dans « Disponible » (il était dans « Bientôt »), puisque c'est livré et exercé.
- **Toujours non vérifié** : Safari et téléphones réels ; l'export PDF des états d'avancement et la partie financière du rapport PDF n'existent pas.

## 20. Dépenses réservées aux administrateurs, et Lot 3b : composantes et planning (25 novembre 2026)

Sur « Oui, poursuis » (réponse à la question du point de contrôle 3a, puis suite du Lot 3).

### Dépenses réservées aux administrateurs

- **Choix de l'utilisateur** : enregistrer, modifier ou supprimer une dépense est réservé aux administrateurs. Les lignes budgétaires restent gérées par les admins et les éditeurs (c'est de la planification) ; éditeurs et lecteurs lisent les dépenses et téléchargent les justificatifs. La question ne portait que sur les dépenses : je n'ai pas restreint les lignes budgétaires.
- Migration `20261126140000_depenses_reservees_aux_admins.sql` (appliquée, version distante `20261125120102`) : trois règles de sécurité par ligne remplacées (`est_admin` au lieu de `peut_editer`). La fin d'essai reste appliquée par le déclencheur existant ; le projet exemple, rempli par une fonction de la base, n'est pas concerné.
- Écran : un éditeur voit le budget et les dépenses, peut gérer les lignes, n'a ni bouton « Enregistrer une dépense » ni menu d'actions sur les dépenses, et une phrase lui dit que les dépenses sont enregistrées par les administrateurs. Le menu d'une ligne du budget ne propose plus d'enregistrer une dépense qu'à un admin.
- Tests : 72 assertions pgTAP pour le lot 3a (dont l'éditeur refusé à l'insertion et sans effet sur la modification ou la suppression) ; 2 tests d'écran de plus ; `e2e/finances.spec.ts` réécrit par rôle (l'éditeur crée les lignes, l'administrateur enregistre les dépenses) mais **pas encore rejoué en réel** depuis ce changement.

### Lot 3b : composantes et planning

- **Définition** (brief, vocabulaire de référence) : une composante est un **axe** du projet, distinct d'une phase (macro-période), d'une étape (jalon daté) et d'une prochaine étape (action de court terme). Elle a un nom, une description, un responsable, un statut, des dates (la paire entière ou aucune) et un ordre.
- **Modèle** (migration `20261126150000_lot3b_composantes.sql`, appliquée, version distante `20261125121653`) : table `composantes` (mêmes règles de sécurité que les lots précédents : lecture par les membres, écriture par admin et éditeur, `org_id` dérivé du projet, `ESSAI_EXPIRE`) ; nom unique par projet sans tenir compte de la casse ; `pta_activites.composante_id` (une activité appartient à une composante au plus, du même projet, `RATTACHEMENT_INVALIDE` sinon) ; supprimer une composante **détache** ses activités sans les supprimer.
- **Sans dates, une composante est « à planifier »** : listée, jamais dessinée. Un statut saisi (même énumération que les activités) ; « en retard » se calcule (fin passée, ni terminée ni annulée), comme pour les prochaines étapes.
- **Avancement d'une composante** = moyenne de l'avancement de ses activités (hors annulées), même formule que le taux physique du projet ; sans activité, pas de taux plutôt qu'un 0 % trompeur.
- **Diagramme de Gantt en SVG maison** (brief 11) : une barre par composante datée avec son avancement, ses activités en barres fines dessous, les activités sans composante à part, la date du jour en pointillés, l'axe en mois. Le statut se lit par la forme autant que par la couleur (contour pour « à faire », hachures pour « reporté », mot « En retard » dans la légende) ; le diagramme porte un résumé accessible et la **vue Liste est son équivalent accessible** (statut, période, responsable, avancement, activités). L'échelle de temps est partagée avec la chronologie des phases (`src/lib/gantt.ts`).
- **Écran** : page « Composantes et planning » dans la rubrique Planification (bascule Planning / Liste, comme le plan de travail) ; le formulaire du plan de travail propose « Composante » quand le projet en a.
- **Projet exemple** : quatre composantes fictives (eau potable, gouvernance des points d'eau, hygiène et assainissement, suivi-évaluation) dont les dates (activités les plus tôt et les plus tard, marge de deux semaines) et le statut se déduisent des neuf activités de l'exemple, toutes rattachées. Le contenu est ajouté par un déclencheur **différé jusqu'à la fin de la transaction** : les activités de l'exemple sont créées après le projet, il faut attendre qu'elles existent. Le projet exemple déjà chargé les a reçues.
- **Non fait** : les composantes ne sont pas reliées au cadre logique, aux réalisations ni au budget ; pas d'export du planning ; pas de glisser-déposer des barres (les dates se modifient dans le formulaire).

### Vérifié et non vérifié

- **Vérifié** : 590 assertions pgTAP (dont 41 pour les composantes : isolation, rôles, règles, rattachement, fin d'essai, projet exemple, dont le déclencheur différé) ; 503 tests Vitest ; types et lint propres. Sur le vrai Supabase : migrations appliquées, projet exemple rempli (quatre composantes, neuf activités rattachées), droits et RLS vérifiés, aucune alerte de sécurité nouvelle.
- **Vérifié en réel (même jour, comptes de test avec votre accord, tous supprimés ensuite)** :
  - `e2e/finances.spec.ts` (5 tests), réécrit par rôle : l'éditeur crée les lignes du budget et n'a ni bouton ni menu de dépense, avec la phrase qui explique pourquoi ; l'administrateur enregistre les dépenses (avec un vrai PDF comme justificatif) ; la base refuse l'écriture d'un lecteur.
  - `e2e/composantes.spec.ts` (3 tests) : une composante datée et une à planifier, un doublon de nom et une date seule refusés en le disant, le diagramme (« Planning de 1 composante datée »), une activité rattachée depuis le plan de travail (la liste montre « 1 activité rattachée »), lecture seule du lecteur, refus de la base (lecteur 403, rattachement à un autre projet 400, doublon 409), et suppression d'une composante qui détache ses deux activités sans les supprimer.
  - **Suite Playwright complète** (bureau et téléphone) : 75 réussis, 65 ignorés (phase 2 et cas propres à un seul format), 0 échec. Elle comprend l'accessibilité (axe) de la page Composantes, de ses deux vues et de son formulaire, de la page Finances et de ses formulaires, et le contrôle de débordement horizontal sur téléphone (375 px) de ces deux pages.
  - Après suppression des comptes de test, la base est **identique à son état de départ**, table par table (dont les 4 composantes, 15 lignes de budget et 15 dépenses du projet exemple).
- **Honnêteté sur le parcours** : les deux premiers passages ont échoué à cause de **mes tests**, pas du produit (un sélecteur qui visait le mauvais projet de test, un lien resté sur la page de l'éditeur après le changement de rôle, un nom de bouton de menu mal écrit). Aucun défaut du produit n'a été trouvé dans cette série.
- **La landing** annonce aussi « Composantes et planning en diagramme de Gantt » dans « Disponible ».
- **Toujours non vérifié** : Safari et téléphones réels ; l'aspect visuel du diagramme n'a été regardé que par ses contrôles automatiques (axe, débordement), pas par une personne.

## 21. Lot 3c : acteurs et bénéficiaires (25 novembre 2026)

Sur « Poursuis » : le sous-lot suivant du §19.

### Acteurs

- **Annuaire de l'organisation** (`acteurs`) : nom, type (bailleur, partenaire de mise en œuvre, prestataire, autorité locale, autre), description, personne ou service à contacter, e-mail, téléphone, notes. Le nom est unique dans l'organisation sans tenir compte de la casse. Un acteur peut intervenir dans plusieurs projets.
- **Rôle par projet** (`projet_acteurs`) : un rôle en texte libre (« Bailleur principal », « Partenaire de mise en œuvre »…) par acteur et par projet. L'acteur doit appartenir à l'organisation du projet (`RATTACHEMENT_INVALIDE` sinon) ; son identité ne se change pas (on retire et on rajoute).
- **Droits** : lecture par les membres ; créer et modifier par admin et éditeur ; **supprimer un acteur : admins seulement**, car cela retire ses rôles dans tous les projets (comme les programmes, qui sont aussi propres à l'organisation). Retirer un acteur d'un projet : admin et éditeur.
- **Données personnelles** : l'annuaire contient des coordonnées d'une personne à contacter, **saisies par l'organisation** (qui en est responsable ; Pilot M&E est son sous-traitant). Le formulaire invite à saisir une fonction ou un service plutôt qu'un nom. La page de confidentialité le mentionne désormais, sans changer la date de version : elle reste provisoire et à faire relire.
- **Projet exemple** : quatre acteurs fictifs avec leur rôle. Comme l'annuaire appartient à l'organisation et non au projet, ces acteurs sont marqués (`acteurs.exemple`, que le client ne peut ni écrire ni modifier : refus 42501) et un déclencheur les **retire de l'annuaire quand le projet exemple est supprimé** ; sinon des données fictives resteraient dans l'annuaire réel de l'organisation. Un acteur de même nom déjà saisi par l'organisation n'est pas touché.

### Bénéficiaires : des effectifs, pas des personnes

- **Aucune fiche nominative.** Le brief ne les admet que si elles sont nécessaires, avec une base légale et des permissions renforcées (loi sénégalaise 2008-12). On ne stocke que des **effectifs agrégés** : une ligne = un nombre de personnes pour une période, une catégorie, un sexe, une tranche d'âge et un lieu (texte libre jusqu'au sous-lot 3d). Cela évite de traiter des données personnelles de bénéficiaires, et donc d'ajouter une déclaration à la CDP à ce titre.
- **Une combinaison n'existe qu'une fois** (index unique sur le projet, la période, la catégorie, le sexe, la tranche et le lieu, sans tenir compte de la casse) : pas de double saisie qui gonflerait les totaux. Un effectif est un entier de 0 à 100 000 000 ; la fin de période ne précède pas le début.
- **Pas d'additions trompeuses.** Des effectifs de périodes différentes ne s'additionnent pas toujours (une personne peut être comptée à chaque période). La synthèse porte donc par défaut sur **une seule période** (la plus récente) ; le cumul de toutes les périodes est un autre choix, étiqueté « Cumul des effectifs », avec un bandeau qui le dit.
- **Synthèse** : total, femmes, hommes, part des femmes **parmi les sexes connus seulement** (aucune part, pas un 0 % trompeur, quand aucun sexe n'est précisé), part des effectifs sans sexe ou sans tranche d'âge (qui dit la qualité de la ventilation), tableau tranche d'âge × sexe (les tranches vides ne sont pas montrées), totaux par catégorie, détail éditable.
- **Tranches d'âge fixes** pour que les ventilations soient comparables d'un projet à l'autre ; « non précisé » pour ce qui n'a pas été ventilé.
- **Projet exemple** : vingt effectifs fictifs sur deux semestres glissants, aucune période dans le futur.

### Écrans

- Page **Acteurs** de l'organisation (menu principal) : recherche sans tenir compte des accents, filtre par type, et pour chaque acteur les projets où il intervient avec son rôle (liens vers le projet).
- Dans un projet : **Acteurs** (rubrique Planification : rattacher un acteur de l'annuaire, en créer un qui s'ouvre aussitôt sur son rôle, modifier le rôle, retirer du projet) et **Bénéficiaires** (rubrique Mise en œuvre).

### Vérifié et non vérifié

- **Vérifié** : 646 assertions pgTAP (dont 56 pour ce lot : isolation, rôles, règles, rattachement, doublons, fin d'essai, projet exemple, retrait des acteurs fictifs) ; 549 tests Vitest ; types et lint propres. Sur le vrai Supabase : migration appliquée (version distante `20261125125152`), projet exemple rempli (4 acteurs, 4 rôles, 20 effectifs), droits et RLS vérifiés.
- **Vérifié en réel (même jour, comptes de test avec votre accord, tous supprimés ensuite)** :
  - `e2e/acteurs-beneficiaires.spec.ts` (5 tests, passés du premier coup) : l'éditeur ajoute un acteur à l'annuaire, un doublon de nom (casse différente) et une adresse mal formée sont refusés en le disant ; il le rattache à un projet avec son rôle, crée un second acteur **depuis le projet** (le rôle s'ouvre aussitôt avec l'acteur présélectionné) ; l'annuaire dit dans quels projets chacun intervient ; l'éditeur n'a pas de menu « Supprimer » ; il saisit des effectifs (1 800 femmes + 1 200 hommes = 3 000, part des femmes 60 %), le doublon est refusé, un second semestre fait apparaître le cumul (5 000) avec son avertissement ; le lecteur consulte sans rien écrire ; la base refuse le lecteur (403), le marquage « exemple » (403, 42501), un effectif négatif et une période à l'envers (400, 23514) ; seul l'administrateur supprime un acteur, ses rôles partent avec lui ; supprimer le projet retire ses rôles et ses effectifs mais pas l'annuaire.
  - **Suite Playwright complète** (bureau et téléphone) : 79 réussis, 69 ignorés, avec l'accessibilité (axe) des pages Acteurs (annuaire et projet), Bénéficiaires et de leurs formulaires, et le contrôle de débordement sur téléphone.
  - **Défaut de conception trouvé par la suite complète et corrigé** : sur le projet exemple, tous les acteurs de l'annuaire sont déjà rattachés, donc le bouton « Rattacher un acteur » était **grisé sans explication**. Il ne l'est plus : il ouvre le formulaire, qui dit « Tous les acteurs de l'annuaire sont déjà rattachés à ce projet. » (test ajouté).
  - Après suppression des comptes de test, la base est **identique à son état de départ**, table par table (dont 4 acteurs, 4 rôles et 20 effectifs du projet exemple).
- **La landing** annonce « Annuaire d'acteurs et rôle par projet » et « Effectifs de bénéficiaires par sexe et âge » dans « Disponible ».
- **Toujours non vérifié** : Safari et téléphones réels.
- **Non fait** : pas d'export des acteurs ni des effectifs ; pas de lien entre un effectif et un indicateur du projet ; pas de saisie par lot (un effectif à la fois) ; le lieu est un texte libre.

## 22. Lot 3e (première moitié) : rapport PDF consolidé d'un programme (25 novembre 2026)

Sur « Poursuis ». Le sous-lot 3d (localités et carte) reste bloqué faute de données géographiques réelles et sourcées ; le 3f (paiement en ligne) exige un compte chez un prestataire. Le 3e se coupe en deux : le **rapport consolidé** (construit ici) et l'**envoi automatique programmé** (non construit, voir plus bas).

### Ce qui est construit

- **Un bouton « Rapport PDF du programme »** sur la page d'un programme (visible quand il a au moins un projet et que les taux sont chargés). Disponible pour **tous les rôles, y compris après la fin d'essai** : c'est une lecture, comme le rapport PDF d'un projet. Le PDF se génère dans le navigateur, avec les mêmes polices et la même identité que le rapport de projet (logo de l'organisation ou, à défaut, son nom).
- **Contenu** : le nom, la période et la description du programme ; l'avancement consolidé (résultats, physique, financier) en trois grands chiffres ; des notes qui disent **comment la consolidation est faite** ; le tableau des projets (statut, période, trois taux, et pour le financier le dépensé sur le budget dans la devise du projet) ; les **points d'attention**.
- **Une seule source de calcul** : tous les chiffres viennent des vues SQL `v_avancement` et `v_avancement_programme`, les mêmes que la page du programme. Le rapport ne recalcule rien : il dit exactement ce que dit l'écran. Un tiret signifie « aucune donnée », jamais un 0 % inventé.
- **Points d'attention** (chacun vient d'une colonne des vues) : résultats en alerte sur la trajectoire (statut rouge), budget dépassé (avec son taux, non plafonné), étapes en retard (avec leur nombre), projet sans donnée d'indicateur. Sans alerte, le rapport le dit en une phrase.
- **Honnêteté de la consolidation** : le rapport écrit que le taux d'un programme est une **moyenne simple, sans pondération** (un grand projet compte autant qu'un petit), combien de projets ont des données, combien ont un budget, que chaque taux financier est plafonné à 100 % dans la moyenne et que les montants de devises différentes ne sont jamais additionnés.
- Le fichier se nomme `Programme_<nom sans accents>_<date>.pdf`.

### Ce qui n'est pas construit : les rapports programmés

L'envoi automatique d'un rapport à intervalle régulier exige trois choses qui n'existent pas : un **domaine d'envoi vérifié** chez Resend (aucun domaine n'est enregistré), un **planificateur** côté Supabase (tâche planifiée ou fonction déclenchée), et le **consentement des destinataires** (loi 2008-12 : pas de prospection ni d'envoi récurrent sans base légale). Construire la table et l'écran sans pouvoir envoyer donnerait une fonction visible qui ne marche pas, ce que la règle d'or interdit. Ils restent annoncés « Bientôt » sur la landing.

### Vérifié et non vérifié

- **Vérifié** : 14 tests pour les données du rapport (les chiffres de la vue repris tels quels, tirets sans donnée, notes de consolidation, tri des projets, points d'attention, nom du fichier, période) et le rendu du PDF (programme complet, programme sans projet, quarante projets sur plusieurs pages) ; 3 tests pour le bouton de la page du programme (transmission des données, rôles et fin d'essai, programme vide). J'ai **rendu le PDF et regardé la première page en image** : mise en page propre ; cela a fait trouver et corriger un défaut (les espaces fines insécables des montants n'étaient pas converties, les nombres se coupaient mal en fin de ligne). Types et lint propres.
- **Vérifié en réel** (voir plus bas) : `e2e/rapport-programme.spec.ts` a été joué avec de vrais comptes de test.
- **Non fait** : pas de choix de période (le rapport porte sur la situation du jour) ; pas de détail par indicateur ni de graphique par projet (le rapport d'un projet les contient) ; pas d'envoi par e-mail.

### Vérification réelle (25 novembre 2026)

Sur la consigne « Vérifie en réel le e2e/rapport-programme.spec.ts », avec trois comptes de test aléatoires créés par SQL puis supprimés (même protocole que les lots précédents).

- **Scénario `rapport-programme.spec.ts`** : un administrateur puis un lecteur ouvrent la page d'un programme de deux projets (l'un avec un indicateur à 50 % et la moitié de son budget dépensé, l'autre sans donnée), téléchargent le rapport (un vrai PDF, `Programme_Programme-E2E-rapport_<date>.pdf`) ; l'accessibilité de la page (axe-core) est sans violation ; sur téléphone (375 px), la page ne déborde pas. Réussi sur ordinateur et sur téléphone.
- **Contenu du PDF réel regardé en image** (rendu de la première page) : 50 % de résultats, 50 % de financier (« 500 000 F CFA sur 1 000 000 F CFA »), un tiret pour le physique (aucune activité), des tirets pour le projet sans donnée, et son point d'attention. Les notes de consolidation y figurent.
- **Défaut trouvé par ce contrôle et corrigé** : les notes écrivaient « 1 projets sur 2 ont des données » (le pluriel suivait le total des projets au lieu du nombre de projets concernés). Même défaut sur la page du programme (« 1 projets sur 2 ont un budget défini »). Les libellés accordent maintenant avec le nombre concerné (« 1 projet sur 2 a un budget défini »), avec un test pour le PDF et un pour l'écran.
- **Fin d'essai** : après avoir fait expirer l'essai de l'organisation de test, l'administrateur et le lecteur peuvent toujours ouvrir la page du programme et télécharger le rapport (c'est une lecture). Contrôle ponctuel, non conservé comme test : il exige de créer les données par SQL avant l'expiration.
- **Suite complète** (156 tests, ordinateur et téléphone) : 80 réussis, 76 ignorés par conception (autre projet Playwright, autre phase), 0 échec. Dans la suite complète, les trois tests du rapport sont ignorés d'office : le parcours du Lot 1 laisse trois projets de test, donc plus de place (cas prévu, voir `e2e/README.md`). Ils ont été joués seuls, avant la suite.
- **Landing** : « Rapport PDF consolidé d'un programme » passe dans « Disponible », livré et exercé. « Rapports automatiques programmés » reste « Bientôt ».
- **Nettoyage** : organisation et comptes de test supprimés, `.env.e2e` retiré ; la base est revenue compte pour compte à son état initial.
- **Reste non vérifié** : Safari et vrais téléphones ; le rapport n'a pas de test de rendu automatisé sur des données réelles au-delà de ce scénario (la mise en page de longs programmes n'est vérifiée que par le test à quarante projets).

## 23. Lot 3d : localités, zones d'intervention et carte (25 novembre 2026)

Sur « La localité pourra être Yoff, à Dakar, fais les recherches pour les informations qu'il te manquent », puis sur vos réponses à mes questions : fond de carte **OpenStreetMap** ; quartiers de Yoff **sans coordonnées** ; localités **propres à l'organisation** autorisées.

### Ce que la recherche a établi, et d'où cela vient

| Fait | Source | Réserve |
|---|---|---|
| Yoff est une commune de l'arrondissement des Almadies, département de Dakar, région de Dakar | Vie-publique.sn (fiche de la commune) ; OpenStreetMap, relation 12988608 (« Commune de Yoff, Arrondissement des Almadies, Dakar, Région de Dakar ») ; plan de développement communal durable de Yoff (PDC-D, 2023), qui place la commune sous la sous-préfecture des Almadies | Vie-publique.sn n'emploie pas « commune d'arrondissement » : j'ai gardé « Commune de Yoff », le nom d'OpenStreetMap et du PDC-D |
| Position : 14,760358 N, 17,468149 O | Point de référence d'OpenStreetMap (licence ODbL), recoupé avec le PDC-D § 5.1 (14°46' N, 17°29' O) | Les deux sources s'écartent d'environ 1,7 km : le PDC-D arrondit à la minute |
| Sept quartiers du village traditionnel : Tonghor, Ndénatte, Dagoudane, N’Deungagne, Ngaparou, M’Benguène, Layène | PDC-D § 5.3.3 | La liste des zones du diagnostic (§ 4.2.1) cite aussi « Guintha Ndioufféne » dans le village traditionnel : non retenu, le § 5.3.3 en compte sept |
| Superficie 14,65 km², dont 3,28 km² pour l'aéroport | PDC-D § 5.1 | Non stockée |
| Population : 119 351 (recensement du 18 août 2023) | citypopulation.de, qui cite l'ANSD, et Vie-publique.sn. Le PDC-D donne 118 220 : c'est une projection du recensement de 2013 | **Non stockée** : je n'ai pas pu lire le rapport RGPH-5 de l'ANSD (le certificat du site est refusé depuis ce poste), donc je n'ai pas vérifié ce chiffre à la source |

**Non chargés, faute de source nette** : les cités nouvelles (Apecsy, Nord Foire, Ouest Foire, Diamalaye, Terme Nord) : le PDC-D annonce sept zones et n'en liste que six, je ne reconstruis pas ce qui manque. Les coordonnées de chaque quartier : le PDC-D n'a qu'une figure sans coordonnées, et vous avez choisi de ne pas les chercher dans OpenStreetMap. Le reste du Sénégal : aucun jeu de données complet, daté et sourcé n'a été fourni.

### Modèle de données (migration `20261126170000_lot3d_localites.sql`, appliquée : `lot3d_localites`)

- **`localites`** : deux sortes de lignes dans une table. **Référentiel de la plateforme** (`org_id` nul) : lisible par tout utilisateur connecté, **aucun droit d'écriture pour le client**, écrit par la migration ou la clé de service, source obligatoire sur chaque ligne. **Localités de l'organisation** (`org_id` renseigné) : lues par ses membres, écrites par ses admins et éditeurs. Six niveaux ordonnés (région, département, arrondissement, commune, village, quartier) ; un enfant a un niveau strictement plus fin que son parent (aucun cycle possible), un niveau peut être sauté. Niveau et parent ne changent plus après création (droits par colonne). Coordonnées par paire, bornées. Un nom est unique sous un même parent sans tenir compte de la casse, et une organisation ne recrée pas une localité du référentiel de même nom et de même parent.
- **`projet_localites`** : les zones d'intervention d'un projet (unique par projet et localité). **`kpi_entries.localite_id`** et **`realisations.localite_id`** : rattachement facultatif, accepté seulement pour une zone du projet. **Retirer une zone ne modifie pas les saisies ni les réalisations déjà rattachées** ; une localité qui sert (zone, saisie, réalisation) ou qui a des enfants ne se supprime pas (clé étrangère sans action, erreur 23503). Pas de « restreindre », pour la même raison qu'au 3a : supprimer une organisation ou un projet efface localités et zones dans la même instruction.
- **Projet exemple** : rattaché à la commune de Yoff, à titre d'illustration (ses données restent fictives, la page le dit).
- **Correction d'une fonction partagée** : `private.verifier_ecriture_essai()` ignore désormais une ligne sans organisation. Sans cela, une insertion dans le référentiel par un client aurait répondu « essai terminé » au lieu d'un refus de droit. Aucune autre table n'a d'`org_id` nul ; les 646 assertions précédentes passent toujours.

### Écrans

- **Zones d'intervention** (rubrique Planification) : liste des zones (niveau, origine « Référentiel » ou « Votre organisation », contexte administratif, coordonnées ou « Sans coordonnées : absente de la carte », nombre de saisies et de réalisations rattachées), ajout depuis le référentiel avec recherche sans accents, création d'une localité de l'organisation qui devient aussitôt une zone, retrait avec confirmation, et la **carte**.
- **Localités** (navigation de l'organisation) : tout ce que l'organisation voit, en arbre, avec la source de chaque ligne ; modifier et supprimer les seules localités de l'organisation.
- **Saisie et Réalisations** : un champ « Localité » parmi les zones du projet, absent tant que le projet n'en a pas. L'historique des saisies gagne une colonne « Localité » quand l'une d'elles en a une.
- **Carte** : Leaflet 1.9.4, chargé uniquement sur la page des zones (150 ko, 44 ko compressés, plus 6 ko de style). Un repère par zone avec coordonnées, atteignable au clavier, avec une fenêtre en **texte** (un nom saisi n'est jamais lu comme du HTML : testé avec une balise piégée). La liste des zones, juste au-dessus, donne la même information : la carte est un complément, pas le seul moyen d'accès. Mouvement réduit respecté. Le fond vient d'OpenStreetMap par défaut ; `VITE_CARTE_TUILES_URL` le change sans toucher au code, mais le fournisseur doit aussi être ajouté à `img-src` dans `vercel.json`.
- **Confidentialité** : la page dit que l'affichage de la carte charge des images depuis OpenStreetMap, qui voit alors l'adresse IP et le navigateur, et qu'aucune donnée de pilotage ne lui est transmise (seule la zone de carte affichée l'est, par le découpage en tuiles).

### Limites

- **Une saisie reste une valeur par indicateur et par date** (contrainte unique existante) : la localité d'une saisie dit où la valeur a été relevée, elle ne ventile pas un indicateur par localité. Le faire exigerait de changer l'unicité et les calculs d'indicateurs : non fait.
- Points seulement : pas de contours de zones, pas de choix d'une position en cliquant sur la carte (les coordonnées se saisissent en degrés décimaux, avec la virgule acceptée), pas de géocodage ni d'import d'un référentiel national.
- **OpenStreetMap** : sa politique d'usage des tuiles demande un usage raisonnable et n'offre aucune garantie de service. Elle convient à des débuts ; avec du trafic, il faudra un fournisseur sous contrat (c'est un réglage, voir ci-dessus).
- Les bénéficiaires gardent leur champ « lieu » en texte libre : le brief ne rattache à une localité que les saisies et les réalisations.
- Deux organisations qui créent la même localité ne la partagent pas.

### Vérifié et non vérifié

- **Vérifié, base** : 73 assertions pgTAP pour ce lot (719 au total, 0 échec) : référentiel (douze lignes, hiérarchie, coordonnées de Yoff, aucune coordonnée de quartier, une source par ligne), isolation entre organisations, rôles (lecteur, éditeur, anonyme), écriture du référentiel refusée au client (création, modification, suppression), niveaux et parents, doublons (dont celui d'une localité du référentiel), coordonnées par paire et bornées, zones, saisies et réalisations rattachées seulement à une zone du projet, retrait d'une zone qui laisse les rattachements, suppression d'une localité refusée si elle sert ou a des enfants, suppression d'un projet et d'une organisation, fin d'essai, projet exemple. Migration appliquée sur le vrai Supabase : douze localités, projet exemple de l'utilisateur rattaché à Yoff, aucune alerte de sécurité nouvelle.
- **Vérifié, application** : 613 tests Vitest au total (dont 13 pour la bibliothèque des localités, 6 pour la carte réelle dans jsdom, 18 pour les deux pages, 5 pour la saisie, 2 pour les réalisations), types et lint propres.
- **Vérifié en réel (comptes de test avec votre accord, tous supprimés ensuite)** : `e2e/zones.spec.ts`, 5 tests sur 5, passés deux fois de suite après la correction de deux attentes de mon scénario (le libellé de la commune montre deux niveaux de contexte, et deux boutons « Fermer » se partagent la fenêtre). Un éditeur ajoute Yoff et Layène depuis le référentiel (recherche sans accents), la page affiche coordonnées, contexte et « Sans coordonnées » ; la carte montre un seul repère (Yoff), atteignable au clavier, avec une fenêtre de texte, les images viennent bien de tile.openstreetmap.org, l'attribution et son lien sont là et **la politique de sécurité ne bloque rien**. Il crée une localité de l'organisation (coordonnées avec virgule et vrai signe moins acceptées) : elle devient une zone, la carte compte deux repères ; recréer « Layène » sous le même parent est refusé en le disant, une latitude de 95 aussi. Une réalisation et une saisie rattachées à Layène, usage par zone (« 1 saisie · 1 réalisation »), retrait de la zone sans perdre les rattachements. La page des localités : modifier une localité, suppression refusée tant qu'une zone s'en sert, puis acceptée. Le lecteur consulte sans rien pouvoir écrire. La base refuse : création par un lecteur, écriture du référentiel par un éditeur (403, modification et suppression sans effet), changement de niveau ou de parent, enfant plus large que son parent, réalisation rattachée à une localité hors zone. Page des zones avec la carte : aucune violation axe.
- **Accessibilité et téléphone** : les pages Zones et Localités, et leurs trois formulaires (ajouter une zone, créer une localité, ajouter une localité), sont dans `accessibilite-app.spec.ts` : aucune violation, et aucune page ne déborde à 375 px. Je les ai regardées en image (ordinateur).
- **Suite complète** (166 tests) : 74 réussis, 2 échecs. **Intermittence** : le contrôle d'accessibilité a échoué sur un chargement de page trop lent (20 s), puis a passé deux fois de suite sans changement. **Résidu de mon contrôle** : le scénario des acteurs a échoué parce que mon script de captures avait chargé le projet exemple (quatre acteurs fictifs dans l'annuaire) et ne l'avait pas retiré ; rejoué sur une organisation propre, 5 tests sur 5. Les trois scénarios qui créent des projets (acteurs, rapport de programme, zones) sont ignorés dans la suite complète quand le parcours du Lot 1 a rempli le quota ; ils se rejouent seuls. La machine tournait à une charge de 32 pendant ces passages : le téléchargement du PDF du rapport de programme a dépassé une fois 20 s (13 s d'ordinaire) ; l'attente du test est portée à 60 s.
- Après suppression des comptes de test, la base est **identique à son état de départ**, table par table (douze localités du référentiel et le rattachement du projet exemple compris).
- **La landing** annonce « Localités, zones d'intervention et carte » dans « Disponible » (il était dans « Bientôt »).
- **Non vérifié** : Safari et téléphones réels (la carte n'a été vue en image que sur ordinateur) ; la charge d'OpenStreetMap avec du trafic réel ; l'exactitude du rapport ANSD (population non stockée).

## 24. Paiement en ligne et rapports programmés : réponses et prérequis (25 novembre 2026)

Sur « qu'est-ce qu'il te faut pour poursuivre ? » pour Resend et Stripe. Rien n'est construit ici : ce paragraphe fixe les décisions prises et ce qui manque.

### Rapports programmés (Resend) : reportés sur votre décision

Resend ne contient aucun domaine, et vous n'en avez pas encore choisi. **Reportés.** Décisions déjà prises pour quand ils reprendront : les destinataires sont les **membres de l'organisation, par choix** (chacun active la réception dans son profil et peut l'arrêter), aucune adresse externe. Il faudra alors : un **domaine** dont vous gérez les enregistrements DNS (je conseille un sous-domaine dédié à l'envoi), que j'ajouterai dans Resend avec votre accord, une **clé d'API** que vous poserez vous-même comme secret Supabase, et l'activation de `pg_cron` et `pg_net`, disponibles mais non activées sur le projet.

### Paiement en ligne (Stripe) : ce qui est décidé et ce qui manque

Décidé : compte Stripe **en France**, facturation en **euros**, **abonnement avec reconduction** (page de paiement hébergée par Stripe, donc aucune donnée de carte chez nous ; mensuel ou annuel à −20 % ; portail client pour changer de plan, mettre à jour la carte et résilier ; le plan de l'organisation suit les événements Stripe).

À savoir : **Stripe n'ouvre pas de compte pour une entreprise au Sénégal**, et ne couvre ni Wave ni Orange Money. Pour les clients qui paient par mobile money ou par virement, la facturation manuelle doit rester possible : je ne la retirerai pas. Je n'ai pas pu confirmer qu'une devise XOF est acceptée pour un compte français.

Ce que vous devez fournir ou faire : voir la section 25, qui remplace la première liste que j'avais donnée (elle prévoyait cinq événements et des identifiants à me remettre ; la construction en a besoin de moins).

## 25. Lot 3f : paiement Stripe, construit et en attente de vos clés (25 novembre 2026)

Sur « Poursuis sur les autres étapes, je te donnerai les secret keys après ». Tout est construit et testé **sans clé** ; rien n'est visible dans l'application tant que Stripe n'est pas configuré. Le test de bout en bout avec Stripe en mode test attend les clés.

### Ce qui est construit

- **Base** (migration `20261126180000_lot3f_abonnements.sql`, appliquée : `lot3f_abonnements`) : `abonnements` (plan payé, périodicité, statut, fin de période, annulation en fin de période ; identifiants Stripe illisibles par le client, droits par colonne ; lue par les admins de l'organisation seulement ; **aucune écriture du client**) et `evenements_stripe` (journal anti-rejeu, fermé au client). Deux fonctions **réservées à la clé de service** (l'exécution est retirée à `anon` et `authenticated`, vérifié sur le vrai projet) : `stripe_lier_client` et `stripe_appliquer_abonnement`.
- **Règles de plan** : `active`, `trialing`, `past_due` donnent le plan payé (en `past_due`, Stripe retente le paiement et l'accès est maintenu, l'écran le dit) ; `canceled`, `unpaid`, `paused` remettent l'organisation en **lecture seule** (données consultables et exportables) si elle avait un plan payé ; `incomplete` et `incomplete_expired` ne changent rien (un paiement abandonné ne retire pas un essai en cours). Un plan **enterprise** n'est jamais modifié. Un événement n'est appliqué qu'une fois, un événement plus ancien que le dernier appliqué est ignoré, et un autre abonnement est ignoré tant que le courant n'est pas terminé.
- **Trois fonctions Edge, déployées et actives** : `stripe-checkout` (état du paiement en ligne, puis création de la session de paiement), `stripe-portal` (portail client de Stripe) et `stripe-webhook` (événements d'abonnement, **signature vérifiée sur le corps brut**, tolérance de 5 minutes contre le rejeu, comparaison en temps constant). Appels à l'API REST de Stripe sans SDK. Seul un administrateur peut souscrire ou ouvrir le portail ; les adresses de retour viennent de `APP_URL`, jamais de la requête (pas de redirection ouverte) ; l'adresse de paiement renvoyée n'est acceptée que si elle est sur `stripe.com` ; la clé n'apparaît jamais dans un message ni dans le journal.
- **Application** : une carte « Abonnement en ligne » dans Paramètres, **réservée aux administrateurs et absente tant que le serveur ne confirme pas que le paiement est configuré** (clé valide, `APP_URL`, au moins un prix que Stripe confirme actif, récurrent, de la bonne période). Les prix affichés sont **ceux de Stripe** (aucun montant recopié dans le code), avec leur devise et, pour l'annuel, l'équivalent mensuel. Un bandeau « Mode test » apparaît tant que la clé est une clé de test. Pour un abonné : plan, statut, prochain renouvellement ou fin sans reconduction, alerte en cas de paiement en retard, bouton « Gérer l'abonnement » vers le portail. Au retour de la page de paiement, l'écran attend l'activation du plan (40 s au plus) et dit si elle tarde. Le bandeau de fin d'essai propose « Payer en ligne » aux administrateurs, aux mêmes conditions. La facturation manuelle reste décrite et possible.
- **La landing** continue de dire que le paiement en ligne n'existe pas encore : elle ne changera qu'après un vrai paiement de test qui aura activé un plan.

### Ce que vous avez à faire quand vous voulez activer le paiement (en mode test d'abord)

Ne m'envoyez aucune clé dans la conversation : posez-les vous-même dans le tableau de bord Supabase, **Edge Functions, Secrets**. Si vous en avez déjà collé une quelque part, régénérez-la dans Stripe.

1. **Dans Stripe (mode test)** : créez deux produits, « Pilot M&E Starter » et « Pilot M&E Pro », chacun avec **un prix récurrent mensuel et un prix récurrent annuel en euros** (quatre prix). Les montants sont les vôtres : ceux de la landing (25 et 50 dollars) sont provisoires.
2. **Secrets à poser** (chacun se règle sans modifier le code) :

| Secret | Valeur |
|---|---|
| `STRIPE_SECRET_KEY` | Une clé **restreinte** `rk_test_…` (Développeurs, Clés API) avec les droits : Sessions Checkout en écriture, Clients en écriture, Portail client en écriture, Prix en lecture. Une clé secrète `sk_test_…` marche aussi ; une clé publique `pk_…` est refusée |
| `STRIPE_PRICE_STARTER_MENSUELLE`, `STRIPE_PRICE_STARTER_ANNUELLE`, `STRIPE_PRICE_PRO_MENSUELLE`, `STRIPE_PRICE_PRO_ANNUELLE` | Les identifiants `price_…` des quatre prix (non secrets) |
| `APP_URL` | L'adresse publique de l'application, en https, sans barre finale. Déjà demandée pour les invitations par e-mail |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…`, obtenu à l'étape suivante |

3. **Le point d'entrée des événements** : dans Stripe (Développeurs, Webhooks), ajoutez un point d'entrée à l'adresse `https://rdhjfdfbtopkgamaifda.supabase.co/functions/v1/stripe-webhook` pour **trois événements seulement** : `customer.subscription.created`, `customer.subscription.updated` et `customer.subscription.deleted`. Copiez son secret de signature dans `STRIPE_WEBHOOK_SECRET`.
4. **Le portail client** : dans Stripe (Paramètres, Facturation, Portail client), enregistrez ses réglages (changement de plan, mise à jour de la carte, résiliation). Sans cela, le bouton « Gérer l'abonnement » répond « portail non réglé ».
5. **Le côté commercial et juridique** (à vous et à votre comptable, je ne donne pas de conseil fiscal) : conditions de vente, politique de remboursement, mentions de facturation (raison sociale, adresse, numéro de TVA), traitement de la TVA, et Stripe comme sous-traitant dans la politique de confidentialité.

### Vérification réelle, quand les clés seront posées

Ce sera, avec des comptes de test et Stripe en mode test : l'écran passe de « rien » à « Abonnement en ligne » avec vos prix ; « Souscrire » mène à la page de paiement de Stripe avec le bon prix ; un abonnement de test (carte de test de Stripe, saisie par vous dans la page de Stripe, ou créé depuis votre tableau de bord de test) envoie ses événements au vrai point d'entrée, le plan de l'organisation passe à Starter ou Pro, le portail s'ouvre, une résiliation de test remet l'organisation en lecture seule. Je ne saisirai pas de numéro de carte sur une page de Stripe à votre place.

### Vérifié, non vérifié

- **Vérifié** : 65 assertions pgTAP pour ce lot (784 au total, 0 échec) : droits (le client ne lit que l'état, jamais les identifiants, n'écrit rien, n'appelle pas les fonctions), idempotence, désordre des événements, autre abonnement, plan payant, lecture seule après résiliation (écritures refusées par la base, données conservées), réabonnement, paiement abandonné sans effet sur l'essai, plan enterprise intact. 17 tests pour les outils Stripe (signature : bon secret, corps modifié, horodatage ancien ou futur, plusieurs signatures ; encodage des paramètres ; lecture des événements des deux formes de l'API) et 34 pour les trois fonctions avec une **fausse API Stripe** (droits, état, souscription aux paramètres exacts, réutilisation du client, abonnement déjà en cours, plan enterprise, adresse hors Stripe refusée, origine de la requête ignorée, panne de base distinguée d'un refus de droits, clé absente des journaux, webhook sans signature valide, corps brut avec caractères non ASCII). 21 tests pour l'écran et le bandeau. Fonctions déployées sur le vrai projet : le webhook répond « non configuré » sans secret, les deux autres exigent une session, CORS en place.
- **Non vérifié** : tout ce qui touche le vrai Stripe (les prix lus, la session créée, la signature d'un vrai événement, le portail) ; la forme exacte des événements selon la version d'API de votre compte (les deux formes de la fin de période sont gérées, mais je ne l'ai vue que dans la documentation) ; l'écran n'a pas de contrôle d'accessibilité automatique, car il n'apparaît que lorsque Stripe est configuré.
- **Limites** : une seule organisation par utilisateur et un seul abonnement par organisation ; pas de bons de réduction ni d'essai Stripe ; changer de plan se fait dans le portail ; passer de Pro à Starter ne supprime rien (les limites ne jouent qu'à la création) ; la TVA n'est pas gérée par l'application.

## 26. Lot 4a : saisie hors ligne (25 novembre 2026)

Sur « Poursuis », en prenant le premier chantier que le brief recommande après le MVP (section 9.7 : « mode hors ligne léger, PWA et file d'attente de saisies »). Vos réponses : **saisies d'indicateurs seulement**, et **déconnexion bloquée tant que des saisies n'ont été ni envoyées ni supprimées**.

### Ce que ça fait, pour un agent de terrain

- **L'application s'ouvre sans réseau**, après une première connexion faite en ligne : l'enveloppe de l'application est gardée par un service worker, la session est reprise sur l'appareil, et les données nécessaires (organisation, projets, indicateurs, saisies déjà faites, localités, zones) viennent de la mémoire de l'appareil.
- **On saisit une valeur sans réseau** : elle est écrite sur l'appareil, apparaît dans une carte « En attente d'envoi » de la page de saisie, survit à un rechargement, et **part toute seule au retour de la connexion** (au retour du réseau, au retour sur l'onglet, puis toutes les 30 secondes, 10 secondes quand le dernier passage a été bloqué). Un bandeau dit l'état : hors ligne, N saisies en attente, connexion instable, reconnexion nécessaire, saisies à traiter.
- **Rien n'est jamais écrasé en silence.** Si, pendant ce temps, quelqu'un a saisi une autre valeur à la même date, la saisie de l'appareil passe en « conflit » : l'écran montre la valeur en place et laisse choisir, remplacer par la sienne ou garder celle qui est là. Une saisie refusée par la base (essai terminé, droits, indicateur supprimé) reste visible avec son motif, jusqu'à ce que la personne la supprime.
- **La déconnexion est bloquée** tant que des saisies attendent : une fenêtre propose d'envoyer (si le réseau est là), ou de supprimer avec une confirmation explicite (« Supprimer 2 saisies et me déconnecter »), ou de rester connecté. Sans réseau, la déconnexion se fait sur l'appareil seulement.
- **Hors périmètre, volontairement** : corriger ou supprimer une valeur déjà envoyée, les réalisations, les dépenses et toutes les autres pages restent en ligne (les boutons sont désactivés hors ligne, avec une explication, et les écrans montrent les dernières données gardées).

### Comment c'est construit, et pourquoi

- **Un identifiant tiré sur l'appareil** pour chaque saisie (migration `20261127100000_lot4a_saisie_hors_ligne.sql`, appliquée : `lot4a_saisie_hors_ligne`, une ligne : `grant insert (id)` sur `kpi_entries`). Sur une connexion instable, une requête peut aboutir sans que la réponse revienne ; l'appareil la rejoue. Sans identifiant, ce rejeu se heurterait à sa propre ligne et serait pris pour le conflit d'un autre. Avec lui, la base renvoie un doublon, l'appareil relit la ligne, y trouve son propre identifiant et classe la saisie « envoyée ». L'identifiant ne se modifie jamais (aucun droit de mise à jour), l'organisation et l'auteur restent posés par la base. **14 assertions pgTAP** (`15_lot4a_saisie_hors_ligne.test.sql`) : identifiant accepté, rejeu refusé sans doublon, conflit distingué du rejeu, droits inchangés, lecteur et autre organisation refusés, fin d'essai refusée.
- **Écrit d'abord sur l'appareil, envoyé ensuite** (`src/lib/hors-ligne/file.ts`) : même en ligne, chaque saisie passe par la file avant d'être envoyée, pour qu'un onglet fermé ou une coupure en pleine requête ne la perde pas. Une entrée par saisie dans `localStorage` (deux onglets qui ajoutent en même temps ne s'écrasent pas), rangée par compte (un autre compte, sur le même appareil, ne la voit ni ne l'envoie). Si l'appareil refuse de garder la saisie (stockage bloqué ou plein), l'écran le dit et **rien n'est promis** ; les valeurs tapées restent dans le formulaire.
- **Envoi** (`src/lib/hors-ligne/synchro.ts`) : de la plus ancienne à la plus récente ; arrêt au premier échec de réseau ; un refus ou un conflit n'empêche pas les suivantes ; une erreur inconnue du serveur est traitée comme passagère (jusqu'à 5 essais, puis « refusée » : jamais rejouée sans fin) ; une saisie supprimée pendant l'envoi est sautée. Deux onglets qui envoient la même saisie ne la dupliquent pas (l'identifiant). **Aucune session valide, aucun envoi** : sans elle, supabase-js enverrait la clé publique et la base refuserait, ce qui ferait marquer la saisie « refusée » à tort.
- **Données gardées pour l'ouverture sans réseau** (`cache.ts`) : IndexedDB, **liste blanche** (organisation, projets, indicateurs, saisies, localités, zones, seuils, programmes ; ni l'équipe, ni les invitations, ni les documents, ni le paiement, ni les taux calculés par la base), propre au compte (le propriétaire est vérifié à la restauration), **effacées à la déconnexion et au changement de compte**, jetées après 30 jours ou si la version change. Les lignes provisoires ne sont jamais gardées. Une actualisation qui échoue ne remplace plus l'écran par une erreur quand des données sont déjà là.
- **Service worker** (`scripts/generer-sw.mjs`, produit à chaque build, sans dépendance) : précharge la page de repli, le manifeste, les icônes et les fichiers de `/assets/` utiles à la saisie (238 fichiers, 3,2 Mo avant compression ; l'export PDF, l'import Excel et la carte, lourds, sont gardés seulement à l'usage). Il ne touche **ni à la landing, ni au deck, ni aux pages légales, ni à Supabase** : seulement `/app` et la connexion, réseau d'abord (4 secondes) puis page gardée. Un nouveau build donne un nouveau service worker ; le cache précédent est gardé une génération de plus pour qu'un onglet resté ouvert retrouve ses modules. Il n'est enregistré qu'une fois dans l'application, en production. Manifeste (`/app` au démarrage, plein écran), trois icônes tirées du logo (dont une « maskable »).
- **Reprise de la session sans réseau** (`session.ts`, `auth.tsx`) : quand le jeton est périmé et que son renouvellement échoue faute de réseau, supabase-js répond « pas de session » alors qu'elle est toujours sur l'appareil. L'application la reprend pour reconnaître le compte et montrer les données gardées. Elle ne donne aucun droit : toute requête reste signée par supabase-js. Un refus du serveur (session révoquée) n'est pas pris pour une absence de réseau.
- **Une personne connectée ne repart jamais en anonyme** (`fetch.ts`, dans `getSupabase`) : si le jeton ne peut pas être renouvelé, supabase-js retombe sur la clé publique ; la base répondrait « refusé » ou, avec une clé historique, des listes vides qui effaceraient les données gardées à l'écran. Tant qu'une session est gardée, ces requêtes de données sont refusées comme une coupure réseau.
- **Les écritures de react-query ne se mettent plus en pause hors ligne** (`networkMode: "always"`) : par défaut, elles attendent le réseau et partent toutes seules à son retour, ce qui aurait bloqué le formulaire de saisie.
- **Aucune dépendance ajoutée** : ni Workbox, ni bibliothèque de persistance.

### Défauts trouvés en jouant pour de vrai, et corrigés

- **Les écritures de react-query s'arrêtaient hors ligne** : la saisie restait « en cours » sans jamais aller dans la file. Les tests d'écran ne l'avaient pas vu (l'état « en ligne » de react-query y est fixe) ; le scénario réel, oui.
- **Après une coupure avec un jeton périmé, l'envoi tardait une minute** : supabase-js garde un échec de renouvellement pendant 60 secondes, même quand le réseau est revenu, et le bandeau disait à tort « Reconnectez-vous ». L'état « jeton non renouvelé faute de réseau » est désormais distinct de « plus de session » : le bandeau dit « connexion instable », l'envoi se retente toutes les 10 secondes. **Limite assumée** : jusqu'à environ une minute après le retour du réseau, quand le jeton a expiré pendant la coupure (le jeton dure une heure). La saisie n'est pas perdue, et l'écran le dit.
- **Une valeur qui s'écarte des précédentes** demande confirmation (règle du Lot 1) : le scénario de bout en bout la confirme.

### Vérifié

- **En réel**, avec des comptes de test supprimés ensuite (votre accord « Oui, puis suppression ») : `e2e/hors-ligne.spec.ts`, cinq scénarios sur le vrai Supabase et le vrai build. (1) **Le serveur de l'application est arrêté, le navigateur est hors ligne et le jeton est périmé** : l'application s'ouvre depuis le cache, reprend la session, affiche le projet ; une valeur saisie sans réseau reste dans la file, survit à un rechargement, puis, au retour du réseau, le jeton se renouvelle et la saisie part ; **la ligne de la base porte l'identifiant tiré sur l'appareil**. (2) **Rejeu** : la requête atteint la base, sa réponse est coupée ; l'appareil la renvoie ; une seule ligne, aucun conflit. (3) **Conflit réel** : un autre compte saisit une autre valeur pendant la coupure ; l'écran montre la valeur en place, l'autre valeur est intacte, « Remplacer par ma valeur » la remplace. (4) **Déconnexion** : bloquée hors ligne (envoi impossible, dit), puis, le réseau revenu, « Tout est envoyé » et déconnexion ; plus aucune donnée du compte sur l'appareil (contenu gardé et session effacés) ; seconde sortie par suppression explicite avec confirmation, la saisie supprimée n'a jamais été envoyée. (5) Téléphone, 375 px, sans débordement. **Contrôle d'accessibilité (axe) sur le bandeau hors ligne, la carte d'attente, la carte de conflit et la fenêtre de déconnexion : aucune violation.** Aucune erreur JavaScript pendant le scénario complet.
- Test du service worker seul, sans compte : serveur arrêté, la page de connexion s'affiche depuis le cache (polices comprises), la landing, elle, n'est pas servie (hors périmètre voulu).
- **798 tests Vitest** (67 fichiers, dont 108 nouveaux pour ce lot), **798 assertions pgTAP** (14 nouvelles), types, lint et build sans erreur ; **Playwright sur le build final** : `hors-ligne.spec.ts` 5 scénarios sur 5, et, relancés avec ce même build, le parcours du Lot 1 (dont la saisie, l'import et les rôles), le cœur S&E, l'accessibilité des écrans, la landing, le deck, puis zones, acteurs et bénéficiaires, composantes, finances, rapport de programme, API et fichiers : tous réussis (les scénarios « téléphone » ou « fin d'essai » propres à un autre projet ou à l'autre phase sont ignorés d'office). Un premier passage complet a été interrompu par mes soins : la machine tournait à une charge de 50 et des délais de 20 à 30 secondes sautaient sans rapport avec le code ; il avait aussi révélé un sélecteur ambigu de `parcours.spec.ts` (« Invitations en attente » désigne à la fois le titre de la liste et la ligne de quota quand une invitation attend), latent depuis le Lot 1 et corrigé (`.first()`).
- Tests unitaires et d'écran : file (compte, ordre, entrées abîmées, stockage refusé), envoi (réseau, session, rejeu, conflit, refus, erreur passagère), données gardées (liste blanche, propriétaire, version, âge), ouverture sans réseau (session gardée, événement initial de supabase-js, déconnexion locale), déconnexion bloquée, bandeau, écran de saisie hors ligne.
- Après suppression des comptes de test, la base est **identique à son état de départ**, table par table.

### Non vérifié, limites

- **Safari sur iPhone et iPad, et de vrais téléphones** : le service worker, IndexedDB et la file ont depuis été joués dans le vrai Safari de bureau (section 28) ; l'installation à l'écran d'accueil et Safari pour iOS ne l'ont pas été. Safari efface les données d'un site après sept jours sans visite : une saisie non envoyée depuis plus longtemps pourrait être perdue.
- **Appareil partagé** : les données gardées ne sont pas chiffrées au-delà de la protection de l'appareil. La déconnexion les efface (et bloque tant que des saisies attendent) ; si la session se termine d'elle-même (jeton révoqué), les saisies non envoyées restent sur l'appareil, lisibles par le seul compte qui les a faites, jusqu'à son envoi. La page de confidentialité le dit ; à valider avec un juriste comme le reste.
- **Une saisie non envoyée n'est pas comptée dans le tableau de bord** tant qu'elle n'est pas partie (la carte d'attente le dit).
- Une saisie envoyée **ne peut plus être modifiée hors ligne**, et une saisie en attente pour une date où quelqu'un d'autre saisit ensuite se règle au moment de l'envoi (conflit).
- Si l'essai se termine pendant la coupure, les saisies sont refusées à l'envoi (`ESSAI_EXPIRE`), visibles avec leur motif ; aucune n'est perdue sans action de la personne. Le cas réel (fin d'essai pendant une coupure) n'a pas été joué, seulement testé en base et en unitaire.
- Le premier chargement après une mise en ligne précharge 3,2 Mo (environ 1 Mo compressé) : à mesurer sur une connexion lente.
- Les autres pages gardent leurs lectures hors ligne seulement si elles figurent dans la liste blanche ; une page jamais ouverte en ligne n'a pas de données à montrer.

## 27. Lot 3f : paiement Stripe vérifié en réel, en mode test (26 novembre 2026)

Sur « Tout est posé, vérifie » : vos secrets (clé restreinte, quatre prix en euros, `APP_URL=http://localhost:4173`, secret du webhook) étaient posés dans Supabase, le webhook déclaré chez Stripe pour les trois événements d'abonnement, le portail client réglé. **Vérifié avec le vrai Stripe, dans votre environnement de test**, avec une organisation et un compte administrateur de test (votre accord « Oui, puis suppression »), supprimés ensuite ; la base est revenue à son état de départ, table par table (dont `abonnements` et `evenements_stripe`, vides). Le paiement a été saisi par vous (carte de test) ; je n'ai saisi aucun numéro de carte.

### Ce qui a été joué

- **Lecture des prix** : la fonction `stripe-checkout` répond « disponible », mode test, quatre tarifs lus chez Stripe (Starter 25 € par mois et 240 € par an, Pro 50 € par mois et 540 € par an). L'écran « Abonnement en ligne » les affiche avec le badge « Test » et la carte de test.
- **Souscription** : « Souscrire à Starter » ouvre la page de paiement Stripe (e-mail du compte repris). Après paiement, `customer.subscription.created` arrive au webhook (signature vérifiée), l'organisation passe à **Starter**, l'abonnement est actif, le prochain renouvellement est affiché, les limites du plan changent à l'écran.
- **Portail client** : « Gérer l'abonnement » ouvre le portail (offre, moyen de paiement, « Modifier l'offre », « Résilier l'offre »). Résiliation en fin de période, réactivation, nouvelle résiliation : trois événements `updated` reçus dans l'ordre. L'écran dit « se termine le 26 décembre 2026 et ne sera pas reconduit », le plan reste Starter jusque-là.
- **Fin de l'abonnement** (annulation immédiate faite par vous depuis le tableau de bord Stripe) : `customer.subscription.deleted` reçu, l'organisation repasse en **lecture seule** (plan « essai », essai échu) : lecture de l'organisation acceptée, **écriture d'un projet refusée par la base (`ESSAI_EXPIRE`)**, l'écran dit « Statut : terminé… vos données restent consultables et exportables », et le paiement reste proposé pour se réabonner.

### Défaut trouvé en réel, corrigé

Après la première résiliation, la base gardait « résiliation non planifiée ». **Le portail de Stripe annonce une résiliation planifiée par une date `cancel_at` et laisse `cancel_at_period_end` à faux** ; mes tests simulaient seulement l'indicateur. `normaliserEvenement` lit maintenant les deux (`cancel_at_period_end` vrai **ou** `cancel_at` renseigné) ; test ajouté ; `stripe-webhook` redéployé (version 9) ; la résiliation rejouée pour de vrai est enregistrée (`annule_en_fin_de_periode = true`). Une ligne de journal par événement appliqué a été ajoutée (type, statut, fin planifiée, résultat ; aucun secret ni donnée personnelle). **`stripe-checkout` et `stripe-portal` tournent encore avec le code partagé précédent** : cette correction ne touche aucune de leurs lignes, ils prendront la nouvelle version au prochain déploiement.

### À savoir, et ce qui reste avant le mode réel

- **La landing n'est pas modifiée** : le paiement n'a été joué qu'en mode test, avec des prix provisoires et une application non déployée. Elle dit encore « pas de paiement en ligne ». La changer relève de votre décision, au moment de passer en réel.
- **Passage en mode réel (non fait)** : une clé `rk_live_…` / `sk_live_…`, des prix et un webhook créés en mode réel, `APP_URL` en `https://` (adresse déployée), le portail réglé en mode réel, et le côté commercial et juridique de la section 25 (conditions de vente, TVA, mentions de facturation). Rien de cela n'est couvert par ce test.
- **Adaptive Pricing** : la page de paiement Stripe proposait de payer en XOF (franc CFA) ou en EUR, avec conversion et frais de 4 % annoncés. C'est un réglage de votre compte Stripe, pas de notre code ; à décider avant la mise en ligne (il peut se désactiver).
- **Petit défaut d'affichage, corrigé ensuite** : sur la page Paramètres, la carte « Plan » gardait, pour un plan payé en ligne, la phrase « L'activation se fait avec notre équipe, par virement ou mobile money ». Quand un abonnement en ligne est en cours (actif, en essai Stripe ou en retard de paiement), elle dit maintenant « Votre plan est géré par l'abonnement en ligne ci-dessous. Pour payer autrement (virement, mobile money), écrivez à notre équipe. » ; la phrase d'origine revient sans abonnement ou une fois l'abonnement terminé. Quatre tests d'écran (administrateur sans abonnement, avec abonnement actif, abonnement terminé, éditeur qui ne lit pas l'abonnement). **803 tests Vitest** au total, types et lint sans erreur ; non rejoué dans le navigateur.
- **Côté Stripe, rien à nettoyer d'obligatoire** : un client de test « Organisation E2E (test) » et son abonnement terminé restent dans votre environnement de test ; vous pouvez les supprimer depuis le tableau de bord.

## 28. Saisie hors ligne dans le vrai Safari (26 novembre 2026)

Sur « Teste le hors ligne WebKit » : Playwright ne propose pas WebKit sur macOS 13 (`Playwright does not support webkit on mac13`). Le test s'est donc fait dans **le vrai Safari de votre Mac (18.6, moteur WebKit pour ordinateur)**, piloté par `safaridriver` (WebDriver) après que vous avez activé « Autoriser l'automatisation à distance ». Compte administrateur de test, projet et indicateur de test créés puis supprimés (votre accord « Oui, puis suppression ») ; la base est revenue à son état de départ, table par table.

### Dispositif

- **Un build de test où Supabase passe par le serveur local** : `VITE_SUPABASE_URL=http://localhost:4191/supabase` à la construction, et `scripts/apercu-build.mjs` relaie `/supabase/*` vers Supabase quand `APERCU_SUPABASE` est défini. L'application et sa base passent alors par un seul processus : **l'arrêter coupe tout, comme une absence de réseau** (Safari n'a pas d'équivalent au mode hors ligne de Chrome). Dans ce cas `navigator.onLine` reste vrai : c'est le cas « réseau annoncé mais injoignable », le plus courant sur le terrain, que les tests Chrome (qui coupent le réseau pour de bon) ne couvraient pas.
- **Particularité de Safari** : Safari applique `upgrade-insecure-requests` même à `http://localhost` et ne charge alors aucun module (page blanche). Pour ce test seulement, `APERCU_SANS_UPGRADE=1` retire cette directive du serveur d'aperçu ; en production (https) elle reste en place. Aucun défaut de l'application.

### Ce qui a été joué dans Safari

Service worker enregistré et actif (243 fichiers préchargés, page contrôlée) ; contenu gardé en IndexedDB (8 requêtes) ; **serveur arrêté et jeton d'accès rendu périmé** : l'application s'ouvre depuis le cache, reprend la session gardée et affiche la page de saisie ; une valeur saisie est mise dans la file (localStorage), **survit à un rechargement sans serveur**, puis, le serveur relancé, **part toute seule et la ligne de la base porte l'identifiant tiré sur l'appareil**.

### Défauts trouvés dans cette passe, et corrigés

1. **L'ouverture sans réseau prenait 30 secondes** (mesuré dans Safari : 30 033 ms). Quand le jeton est périmé et injoignable, supabase-js réessaie une trentaine de secondes avant de répondre, et l'application attendait cette réponse. Les tests Chrome n'avaient rien vu : le réseau y est coupé net, l'échec est immédiat. Désormais, **quand une session est gardée sur l'appareil, on l'attend 3 secondes** (`DELAI_OUVERTURE_SESSION_MS`) puis on ouvre avec elle ; le renouvellement continue en arrière-plan (réussi : `TOKEN_REFRESHED` met l'état à jour ; refusé par le serveur : `SIGNED_OUT` renvoie vers la connexion). Sans session gardée, on attend toujours la réponse. **Mesuré après correction : 3,6 s.**
2. **L'envoi d'une saisie pouvait attendre jusqu'à une trentaine de secondes** pour la même raison (vérification de la session). `sessionValide` n'attend plus que 5 secondes avant de répondre « réseau », et une saisie tapée est annoncée « gardée sur cet appareil » au bout de 8 secondes au plus (`DELAI_INTERACTIF_MS`) si la base ne répond pas ; l'envoi en cours se termine en arrière-plan et applique son résultat (la saisie quitte la file, ou passe en refus ou en conflit, visible). Aucun double envoi : la saisie reste marquée « en cours d'envoi ».
3. **Retour du serveur : l'envoi est passé de 70 à 6 secondes** dans la même mesure. Cette seconde valeur dépend du moment où le renouvellement du jeton réessaie (supabase-js garde un échec 60 secondes) : **jusqu'à environ une minute reste possible**.

### Vérifié

- **Safari 18.6 (ordinateur), avant et après les corrections** : le scénario ci-dessus ; mesures : ouverture sans serveur 30 s puis 3,6 s ; envoi après retour 70 s puis 6 s.
- **Chrome, build normal, vrai Supabase** : `hors-ligne.spec.ts` 5 scénarios sur 5 après les corrections (le premier est passé de 2 min 6 s à 28 s).
- **812 tests Vitest** (13 nouveaux : ouverture avec session gardée, attente sans session gardée, actualisation et abandon de la session reprise, `sessionValide` borné, envoi qui tarde).

### Toujours non vérifié

- **Safari sur iPhone et sur iPad**, et de vrais téléphones : Safari pour ordinateur n'est pas Safari pour iOS. En particulier l'effacement des données d'un site après sept jours sans visite (une saisie non envoyée depuis plus longtemps pourrait être perdue) et l'installation sur l'écran d'accueil.
- Firefox.

## 29. Lot 4b : rapport de suivi par e-mail, programmé (26 novembre 2026)

Sur « Oui, construire », avec la voie A que je recommandais : **un e-mail récapitulatif avec un lien vers l'application**, et non un PDF en pièce jointe (nos PDF se génèrent dans le navigateur ; les produire sur un serveur sans écran est lourd, et une pièce jointe fait circuler des chiffres dans les boîtes mail). Construit et testé sans clé ; **non encore envoyé pour de vrai** : il manque la clé d'API Resend, l'expéditeur, et c'est vous qui posez les secrets.

### Ce que ça fait

- **Par choix, jamais d'office** (décision du 25 novembre, section 24) : chaque membre, quel que soit son rôle, règle son propre rapport dans **Paramètres, « Rapport de suivi par e-mail »** : pas de rapport, chaque semaine (le lundi) ou chaque mois (le 1er), vers 7 h (heure de Dakar, UTC). Le destinataire est **toujours l'adresse du compte** ; aucune adresse n'est saisie, aucune adresse externe n'est possible. L'écran montre la prochaine date d'envoi et le dernier envoi.
- **« Recevoir un exemple maintenant »** : envoie le rapport tout de suite, à sa propre adresse seulement (un message par membre et par tranche de cinq minutes, par la clé d'idempotence de Resend). C'est aussi le moyen de le tester sans attendre un lundi.
- **Le contenu** (`supabase/functions/_shared/rapport-email.ts`) : programmes et projets avec leurs trois taux (résultats, physique, financier) **tels que les vues d'avancement les donnent, sans recalcul**, un statut en toutes lettres par projet (pas seulement une couleur), et les **points d'attention selon les mêmes règles que le rapport PDF d'un programme** (résultats en retard, budget dépassé, étapes en retard, aucune donnée d'indicateur). Un tiret remplace un taux inconnu, jamais un zéro inventé. Sans projet suivi, le message le dit. Le projet exemple et les projets terminés ou clôturés n'y figurent pas. Chaque nom venu des données est échappé dans le HTML ; aucun saut de ligne ne peut entrer dans l'objet. Pied de message : pourquoi on le reçoit, et le lien pour l'arrêter ; en-tête `List-Unsubscribe`.
- **La carte n'apparaît que si l'envoi est configuré** (la fonction répond « disponible » seulement si `RESEND_API_KEY`, `EMAIL_FROM` et `APP_URL` sont valides) : aucun réglage qui ne produirait rien, comme pour le paiement.

### Comment c'est construit

- **Base** (migrations `20261127110000_lot4b_rapports_programmes.sql` et `20261127120000_lot4b_planificateur_rapports.sql`, appliquées : `lot4b_rapports_programmes` et `lot4b_planificateur_rapports`) : table `rapports_abonnes` (une ligne par membre) ; le client n'écrit que la fréquence (droits par colonne), le compte, l'organisation et les dates sont posés par la base ; chacun ne lit, ne modifie et ne supprime que sa ligne. **Se désabonner n'est jamais bloqué, même en lecture seule** : retirer son consentement doit toujours être possible. Quatre fonctions **réservées à la clé de service** (vérifié sur le vrai projet : ni `anon` ni `authenticated`) : réserver les envois dus (exclusif, `for update skip locked`, échéance repoussée d'une heure le temps d'envoyer : pas de double envoi, un passage interrompu est repris), marquer le résultat (raté : nouvel essai dans une heure, à la cinquième défaillance on attend l'échéance régulière), lire le contenu, vérifier le jeton du planificateur. Une organisation en **lecture seule ne reçoit rien** (ses abonnements sont conservés). **53 assertions pgTAP** (`16_lot4b_rapports_programmes.test.sql` ; 851 au total).
- **Planificateur** : `pg_cron` toutes les heures, à la cinquième minute, appelle la fonction par `pg_net`. **Ces deux extensions sont maintenant activées sur votre projet** (elles étaient disponibles et non installées, voir section 24). Le jeton qui prouve l'identité du planificateur est tiré par la base à la migration et stocké dans `private.rapports_config` (fermée au client), comparé par la fonction ; **aucun secret de plus à poser par vous**.
- **Edge Function `rapports-programmes`** (déployée, version 1, `verify_jwt` désactivé : elle authentifie elle-même) : trois actions, `cron` (jeton du planificateur ; **sans Resend configuré, elle ne réserve rien** : les échéances restent dues), `exemple` et `etat` (session d'un membre). Resend est appelé par son API REST, sans SDK ; la clé n'apparaît ni dans une réponse ni dans le journal, qui ne contient **aucune adresse e-mail**. Si Resend limite le débit, le passage s'arrête et les envois restants restent dus. Le fichier partagé `stripe.ts` déployé avec cette fonction n'en contient que ce dont elle a besoin (`adresseApp` et les types) : c'est volontaire.

### Vérifié

- **851 assertions pgTAP** (53 nouvelles) et **855 tests Vitest** (43 nouveaux : composition du message, points d'attention, échappement, objet sans saut de ligne, logique de la fonction avec une fausse API Resend : jeton, configuration, idempotence, limite de débit, plantage isolé, destinataire = adresse du compte, journal sans adresse ni clé ; carte des paramètres : masquée sans configuration, abonnement, changement, désabonnement, exemple), types et lint sans erreur.
- **Sur le vrai projet** : droits des fonctions et des colonnes ; **la chaîne complète du planificateur** : depuis la base, `pg_net` appelle la fonction avec le jeton, la fonction le reconnaît et répond « non configuré » (503) en ne réservant rien ; sans jeton, mauvais jeton, sans session, action inconnue et méthode GET sont refusés comme il faut. Les conseils de sécurité de Supabase n'ont qu'une information de plus : `private.rapports_config` a la RLS sans politique, voulu (comme `private.fichiers_a_retirer`).

### Ce qui n'est PAS vérifié

- ~~Aucun e-mail n'a été envoyé~~ **Premier envoi réel le 27 novembre 2026** (secrets posés par vous : `RESEND_API_KEY`, `EMAIL_FROM` = `onboarding@resend.dev`, `CONTACT_EMAIL`) : depuis le site en ligne, « Recevoir un exemple maintenant » a produit un message « Exemple de rapport de suivi - Test », **remis et ouvert** (statut Resend « opened »), reçu par vous dans Gmail. Vérifié côté Resend : expéditeur « Pilot M&E », objet avec un tiret simple, liens vers le domaine de production, version texte et HTML cohérentes, projet sans donnée affiché avec « - » et « Pas de donnée ». Le passage planifié répond 200 (« 0 réservé ») depuis que la configuration est posée. **Toujours pas vérifié** : la mise en page dans d'autres clients de messagerie (Outlook, mobile), un rapport avec des chiffres réels (le test portait sur un projet sans donnée), l'envoi à d'autres membres (impossible sans domaine vérifié : avec `onboarding@resend.dev`, Resend n'écrit qu'à l'adresse du compte Resend), et le déclenchement réel un lundi ou un 1er du mois.
- **Envoi à d'autres membres** : sans domaine vérifié, Resend n'envoie (selon sa documentation) qu'à l'adresse du propriétaire du compte, depuis `onboarding@resend.dev`. L'envoi aux autres membres exige un domaine d'envoi.
- Le déclenchement réel un lundi ou un 1er du mois (le calcul des échéances est testé en base ; le passage planifié, lui, n'a eu lieu qu'à la main).
- **La landing garde « Rapports automatiques programmés » en « Bientôt »** : elle ne changera qu'après un vrai envoi reçu, puis, pour être honnête, qu'un domaine permette d'écrire aux autres membres.

### Pour mettre en service (à faire par vous, dans Edge Functions > Secrets)

1. `RESEND_API_KEY` : une clé d'API Resend (`re_…`), idéalement limitée à l'envoi.
2. `EMAIL_FROM` : pour un premier essai, `Pilot M&E <onboarding@resend.dev>` (ne livre qu'à l'adresse du propriétaire du compte Resend) ; en production, une adresse d'un domaine vérifié, par exemple `Pilot M&E <rapports@mail.votre-domaine>`.
3. `APP_URL` : déjà posée (`http://localhost:4173` pour l'essai ; l'adresse publique en `https://` en production), c'est elle qui bâtit les liens du message.

---

## 30. Audit de sécurité et corrections (26 novembre 2026)

Un audit complet (secrets, base, authentification, validation, dépendances, débit, CORS, fichiers) a été mené sur le code, sur les six commits et sur le projet Supabase réel (catalogues Postgres en lecture, conseillers de sécurité, fonctions déployées). **Aucune faille critique ou haute** ; une faiblesse moyenne et sept basses, toutes corrigées ci-dessous, sauf ce qui dépend du tableau de bord.

### Ce que l'audit a confirmé (à ne pas casser)

RLS sur les 32 tables `public` avec `WITH CHECK` explicites ; droits en écriture colonne par colonne (aucun client n'écrit `plan`, `essai_fin`, `org_id`, `user_id`) ; vues d'avancement en `security_invoker` ; fonctions `SECURITY DEFINER` avec `search_path = ''` et contrôle d'identité dans le corps ; webhook Stripe signé (HMAC, tolérance de 5 minutes, comparaison en temps constant) ; aucune clé secrète dans le code ni dans l'historique git ; clé publique seule côté navigateur ; `npm audit` à zéro ; buckets privés, liens signés de 60 secondes ; CSV neutralisé contre l'injection de formules ; e-mails échappés.

### Corrigé

1. **Invitations sans plafond d'envoi (moyenne, latente tant que Resend n'est pas posé).** `invite-member` renvoyait un e-mail à chaque appel, sans limite : tout inscrit étant administrateur de son organisation d'essai, il pouvait inonder une adresse depuis le domaine d'expédition. Migration `20261127130000_audit_securite.sql` : table `private.invitations_envois` (adresse **hachée**, jamais en clair) et fonction `public.invitations_autoriser_envoi` (réservée à la clé de service, verrou par organisation) : délai de **2 minutes** par adresse, **5 envois par adresse et par jour**, **20 par heure et 60 par jour par organisation**. Le journal est **indépendant des invitations** : révoquer puis recréer ne remet rien à zéro. Réponses 429 `INVITATION_RECENTE` et `TROP_D_INVITATIONS`, traduites. Le contrôle passe **avant** le remplacement de l'invitation en attente (un refus ne la supprime pas).
2. **Énumération de comptes (basse).** `invite-member` répondait `DEJA_INSCRIT` quand l'adresse avait un compte dans une autre organisation : tout inscrit pouvait tester des adresses. Cette réponse est **supprimée** ; `DEJA_MEMBRE` (sa propre organisation, déjà visible dans l'équipe) reste. **Conséquence assumée** : inviter une personne qui a déjà un compte ailleurs crée une invitation (et envoie un e-mail) que cette personne ne pourra pas utiliser, faute de multi-organisation ; elle expire en 7 jours et se révoque. Le plafond ci-dessus limite le volume.
3. **CORS en `*` (basse).** Les cinq fonctions appelées par le navigateur répondaient `Access-Control-Allow-Origin: *`. Nouveau `_shared/cors.ts` : seules les origines de `APP_URL` et `ALLOWED_ORIGINS` sont admises (jamais de joker ; sans configuration, « null » : le navigateur refuse). Le webhook Stripe et le planificateur n'envoient aucun en-tête CORS (ils ne passent pas par un navigateur). **Piège** : `APP_URL` vaut aujourd'hui `http://localhost:4173` ; **en production, il faut la mettre à l'adresse du site**, sinon le formulaire de la landing, les invitations et le paiement seront refusés par les navigateurs. Pour le développement (`localhost:5173`), ajouter `ALLOWED_ORIGINS=http://localhost:5173`. **Vérifié dans de vrais navigateurs (27 novembre, Safari 18.6 et Chromium)** : depuis un site tiers (`https://example.com`), les appels à `submit-lead` (JSON), `invite-member` et `stripe-checkout` (avec en-tête `Authorization`) sont **bloqués** par le navigateur (« Load failed » / « Failed to fetch » : la demande préalable est refusée, la requête ne part pas) ; depuis le site (`pilot-beige-omega.vercel.app`), les mêmes appels passent (401 lisible pour les fonctions à session, 200 pour le formulaire). **Limite à connaître** : une requête « simple » (`text/plain`, mode `no-cors`) vers le formulaire public part sans demande préalable, seule la lecture de la réponse est interdite. Le formulaire étant public par conception, la protection repose sur la validation, le champ piège, la limite par adresse IP (et Turnstile, quand il sera activé), pas sur CORS ; les fonctions à session, elles, exigent l'en-tête `Authorization` et ne peuvent donc pas être appelées sans demande préalable.
4. **`supabase-js` non épinglé dans les fonctions (basse).** `jsr:@supabase/supabase-js@2` résolvait la dernière 2.x à chaque déploiement, avec la clé de service. Épinglé en **2.119.2** (la version du `package-lock.json`, publiée sur JSR) dans les quatre fichiers.
5. **`public.rls_auto_enable()` exécutable par anon et authenticated (basse).** Fonction de la plateforme (déclencheur d'événement qui active la RLS sur toute nouvelle table), non appelable en RPC mais inutilement exposée. Droit retiré (migration, gardée : sans effet là où la fonction n'existe pas). **Vérifié sur le vrai projet** : une table créée dans une transaction annulée reçoit toujours la RLS automatiquement.
6. **Bucket « logos » : écriture après la fin d'essai (basse).** L'ajout et le remplacement de fichiers refusent maintenant une organisation en lecture seule, comme « documents » (le retrait reste permis).
7. **Mots de passe (basse).** Minimum porté à **10 caractères** (formulaires d'inscription et de réinitialisation, `config.toml` local). Les lettres et chiffres restent exigés ; je n'ai pas ajouté de règle majuscules/minuscules (la longueur compte davantage). Les comptes existants ne sont pas touchés. **Reste à faire dans le tableau de bord** : le même minimum côté serveur, et « Prevent use of leaked passwords » (plan Pro).
8. **CSP : scripts inline limités par empreinte (basse).** L'en-tête de `vercel.json` garde `'unsafe-inline'` dans `script-src` (le rendu pré-calculé de React Router place 4 à 17 scripts inline par page, dont les empreintes changent à chaque build : un en-tête statique ne peut pas les porter). `scripts/generer-csp.mjs`, lancé après le build, ajoute à **chaque page HTML** une balise `<meta http-equiv="Content-Security-Policy">` qui ne laisse passer que les scripts inline de cette page, par empreinte SHA-256, en reprenant les sources de l'en-tête (une seule source de vérité). Le navigateur applique les deux politiques : **un script inline injecté est bloqué**. Vérifié dans Chrome sur le build servi comme Vercel : pages hydratées, aucun script légitime bloqué, script injecté refusé. **Safari 18.6 (27 novembre, site en ligne, safaridriver)** : accueil hydraté, 7 sections, une seule balise CSP, aucun tiret long, pas de débordement horizontal ; un script inline injecté est refusé ; la navigation « Se connecter », « inscription », `/deck`, `/mentions-legales` et la redirection de `/app` vers la connexion fonctionnent ; le formulaire de contact (champ piège, puis demande invalide) répond comme attendu depuis Safari, sans rien enregistrer. **Constat** : sur la page de connexion, Safari signale deux violations `script-src` de type `eval` (une par politique, l'en-tête et la balise) : c'est Zod 4 qui sonde `new Function` pour activer son analyse compilée, et se rabat sans erreur sur l'analyse normale. Sans effet visible, mais du bruit pour un futur suivi des violations de CSP ; le remède prévu est `z.config({ jitless: true })`, appliqué avant la création du premier schéma (Zod lit cette option à la construction). Firefox reste à faire.
9. **Garde-fou du build.** `scripts/verifier-env.mjs` (étape `prebuild`) fait échouer le build si une variable `VITE_` contient une valeur secrète (clé Supabase secrète ou `service_role`, Stripe, Resend, GitHub, Slack, AWS), et, sur Vercel et en intégration continue, si `VITE_SUPABASE_URL` ou `VITE_SUPABASE_ANON_KEY` manque ou n'est pas en https (sinon le site se déploierait « non configuré »). En local : simple avertissement.
10. **Premier déploiement Vercel (27 novembre)** : le build a échoué, exactement comme prévu par ce garde-fou : `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` n'étaient pas encore posées dans Vercel. Reproduit sur une copie propre du dépôt (`VERCEL=1`, sans variables : même échec ; avec les variables publiques de `.env.local` : le build, la CSP et le service worker passent). Le message d'erreur indique maintenant où poser les variables sur Vercel, et le README décrit la marche à suivre (variables, `APP_URL`/`ALLOWED_ORIGINS` côté Supabase, URL de redirection de l'authentification).
11. **Objet de l'e-mail de notification des demandes** : retours à la ligne retirés (le champ organisation en accepte).

### Contrôlé et laissé tel quel

- **`isbot` et `@react-router/node`** : l'audit les croyait inutiles (aucun import). **Faux** : le build échoue sans `@react-router/node` (« Could not determine server runtime »). Ils restent.
- **Écrire les fichiers par la base seulement** : le type des fichiers déposés est vérifié par le stockage d'après l'en-tête annoncé, pas d'après le contenu ; les fichiers ne sont servis que par liens signés d'un domaine distinct de l'application, sans type HTML, SVG ni JavaScript. Risque accepté.
- **Adresse IP des demandes de la landing** : lue dans `cf-connecting-ip` (posé par Cloudflare devant Supabase), repli sur `x-forwarded-for`. Inchangé.
- **Jetons de session dans `localStorage`** : inévitable dans une application sans serveur ; la CSP ci-dessus est le filet.

### Vérifié

- **881 assertions pgTAP** (30 nouvelles : fonction de la plateforme, logos en lecture seule après l'essai, plafonds d'envoi, journal indépendant des invitations, purge, empreintes seulement) ; Vitest, typecheck et lint verts (nouveaux tests : CORS, empreintes de la CSP, codes d'erreur).
- **Sur le vrai projet** : migration appliquée (`audit_securite`, version `20261126181757`) ; les six fonctions redéployées (invite-member v11, submit-lead v9, stripe-checkout v9, stripe-portal v9, stripe-webhook v10, rapports-programmes v2) : une origine étrangère ne reçoit jamais son origine ni `*`, sans jeton 401, mauvaise signature de webhook 400, mauvais jeton du planificateur 401 ; la chaîne `pg_cron` → `pg_net` → fonction répond toujours 503 « non configuré » sans rien réserver. Les conseillers de sécurité ne signalent plus `rls_auto_enable`.
- **Tests de bout en bout sur le build servi comme Vercel** (landing, pages légales, diaporama, accessibilité de toutes les pages publiques : 24 tests verts) avec la nouvelle CSP. Le test d'accessibilité injectait axe-core par une balise `<script>` : la CSP l'a **refusée**, ce qui prouve le blocage ; axe est maintenant évalué par le protocole du navigateur (`e2e/aide.ts`).
- **Pas rejoué** : le cas nominal d'`invite-member` (un administrateur invite quelqu'un) ni le parcours complet par un navigateur connecté, faute de compte de test à usage ici (accord à redemander) ; le plafond est couvert par la base et la logique par le code relu.

### À faire par vous (tableau de bord)

1. **Authentication** : longueur minimale du mot de passe à 10 ; « Prevent use of leaked passwords » (plan Pro) ; vérifier que la liste des URL de redirection ne contient pas `http://localhost:*` en production, que la confirmation d'e-mail est active et les limites de débit.
2. **Edge Functions > Secrets** : `TURNSTILE_SECRET_KEY`. **Correction (27 novembre)** : la clé de site `VITE_TURNSTILE_SITE_KEY` est vide dans `.env.local`, donc Turnstile n'est pas actif aujourd'hui (le formulaire de la landing n'est protégé que par le champ piège et la limite par adresse IP) ; pour l'activer, poser **les deux** : la clé de site dans Vercel et la clé secrète dans les secrets Supabase ; `APP_URL` = adresse publique du site en production ; `ALLOWED_ORIGINS` si besoin.

---

## 31. Plus de tiret long dans le texte affiché (26 novembre 2026)

**Décision** : l'application n'affiche plus de tiret long (« — », U+2014) ; elle écrit un tiret simple (« - »). Cela vaut pour tout le texte vu par une personne : interface et titres de page (`fr.json`), infobulles, listes déroulantes, valeurs absentes (« - » au lieu de « — »), rapports PDF, diaporama, pages légales, objets et textes des e-mails (rapport de suivi, notification de demande).

**Non touchés** : les tirets moyens « – » (une douzaine, surtout des plages), les commentaires du code, la documentation, la sortie console des scripts, et les noms de projets de test (données de test des suites Vitest et Playwright).

**Projet exemple** : il est écrit par des fonctions SQL. Migration `20261127140000_tirets_exemple.sql` (appliquée : `tirets_exemple`, version `20261126222610`) : les 4 fonctions concernées (`charger_projet_exemple`, `charger_contenu_exemple_lot2`, `_lot3a`, `_lot3b`) sont recréées à l'identique avec un tiret simple (propriétaire, `SECURITY DEFINER`, `search_path` et droits conservés, vérifié), et les lignes du projet exemple déjà chargé sont corrigées (nom du projet, activités, étapes, états d'avancement, dépenses). Le lot 3b retrouve les activités par leur nom : les noms changent des deux côtés, et un test le prouve (activités toujours rattachées à leurs composantes). Le tiret est construit à partir de ses octets UTF-8, car `chr(8212)` échoue sur la base locale des tests (SQL_ASCII).

**Vérifié** : 871 tests Vitest et 894 assertions pgTAP (13 nouvelles) ; sur le vrai projet, plus aucun tiret long dans les fonctions ni dans les lignes du projet exemple, le nom du projet exemple est « Projet exemple - Eau, hygiène et assainissement », aucune ligne créée ou supprimée ; `submit-lead` v10 et `rapports-programmes` v3 redéployées (origine étrangère refusée, mauvais jeton 401, validation 422), chaîne `pg_cron` → fonction toujours « non configuré » (503). **Pas vérifié** : un e-mail réellement reçu (aucun n'est encore parti, faute de clé Resend).

**À savoir** : les pages pré-calculées du dossier `build/` gardent leurs anciens titres jusqu'au prochain `npm run build`.

---

## 32. Plus de localités préchargées : l'organisation renseigne les siennes (27 novembre 2026)

**Demande** : « Revenons sur les Localités, enlève les localités déjà implémentées (Yoff), laisse le soin à la personne qui renseigne les localités. »

**Décision** : la plateforme ne livre plus aucune localité. Le référentiel de Yoff du Lot 3d (§23 : région, département, arrondissement, commune, village traditionnel et sept quartiers, 12 lignes sourcées) et le rattachement d'office du projet exemple à la commune de Yoff sont retirés. Chaque organisation crée ses localités (page « Localités », ou « Créer une localité » depuis les zones d'un projet), du niveau qu'elle veut, avec ses coordonnées et leur source si elle les a. Les zones d'un projet, la carte et le rattachement des saisies et des réalisations ne changent pas.

**Migration `20261127150000_localites_sans_referentiel.sql`** : les saisies et les réalisations rattachées au référentiel perdent leur localité (valeur, date et texte intacts) ; les zones qui désignaient le référentiel sont retirées ; une localité d'organisation rangée sous une ligne du référentiel devient une racine (nom, niveau, coordonnées et source conservés) ; les lignes sans organisation sont supprimées ; le déclencheur `t96_contenu_exemple_lot3d` et ses deux fonctions sont supprimés. Rejouable.

**Gardé** : le mécanisme du référentiel (lignes sans organisation, lecture seule pour le client, écriture par la plateforme seule), le contrôle de doublon avec le référentiel et ses textes d'erreur. Il ne coûte rien et permet de charger plus tard un jeu de données complet, daté et sourcé ; la page « Localités » n'explique le référentiel que s'il y en a un.

**Écrans** : « Localités » sans aucune localité affiche un état vide qui propose d'ajouter la première ; « Zones » sans localité propose d'abord d'en créer une, et la fenêtre « Ajouter une zone » le dit au lieu d'afficher une recherche vide ; le bandeau « rattaché à la commune de Yoff » du projet exemple est supprimé (le projet exemple n'a plus de zone) ; les textes qui parlaient du « référentiel » ou de son « arrivée » sont corrigés.

**Vérifié en local** : 910 assertions pgTAP, 0 échec (test du Lot 3d réécrit autour d'un petit référentiel de test, nouveau `19_localites_sans_referentiel.test.sql` qui rejoue la migration sur un état « avant » : référentiel, zone du projet exemple, saisie et réalisation rattachées, localité propre rangée dessous) ; 876 tests Vitest, typecheck et lint verts. Les tests unitaires gardent « Yoff » comme simple nom de jeu d'essai.

**Sur la vraie base (27 novembre, sur votre « Oui, applique »)** : migration appliquée (`localites_sans_referentiel`, version `20261127145156`). Relu ensuite : 0 localité, 0 ligne de référentiel, 0 zone, 0 saisie ou réalisation rattachée, le projet exemple est toujours là, le déclencheur et les deux fonctions du Lot 3d n'existent plus. Avant : 12 lignes de référentiel, 1 zone (celle du projet exemple), rien d'autre ; aucune donnée d'organisation n'a donc été touchée.

**Joué en réel ensuite** : voir la section 35 (`e2e/zones.spec.ts`, 5 tests sur 5).

---

## 33. On reste avec Stripe : plus d'allusion au mobile money dans les textes (27 novembre 2026)

**Décision** (sur « Donc restons avec Stripe ») : aucun autre agrégateur de paiement n'est branché, et l'application n'évoque plus le mobile money (Wave, Orange Money, etc.). La question des agrégateurs locaux est close : elle supposait des périodes prépayées gérées par l'application, du travail en plus et des comptes marchands à ouvrir.

**Textes changés** (le virement reste la seule autre voie, la facturation manuelle n'est pas retirée) : la phrase d'activation du plan dans l'essai terminé (`plan.facturation`), la carte « Plan » des Paramètres (« Pour payer par virement, écrivez à notre équipe »), la note de facturation de la section Tarifs de la landing, et l'article 5 des conditions d'utilisation (« Le paiement se fait par virement »). Le test des Paramètres suit la nouvelle phrase. Les sections 24 et 27 gardent leurs mentions du mobile money : elles racontent des décisions passées.

**À savoir** : les conditions d'utilisation et les mentions légales disent encore que les prix sont « en dollars américains avec un équivalent en francs CFA », alors que la section Tarifs est en euros (commit « tarifs en euros ») et que Stripe facture en euros. À corriger avec la relecture juridique.

---

## 34. Mentions légales adaptées de celles de Farata.net (27 novembre 2026)

**Demande** : « Pour les Mentions légales, adapte les textes des Mentions légales du site Farata.net (les textes, pas la forme). » Le site n'a pas pu être lu une première fois (certificat TLS refusé par le poste, le navigateur intégré et l'outil de lecture : je n'ai rien contourné) ; relu plus tard, il l'était. La page lue : `https://farata.net/mentions-legales`.

**Ce qui est repris, réécrit pour Pilot M&E** (vouvoiement, mots changés, pas de copie mot à mot) : le plan (éditeur, hébergement, propriété intellectuelle, protection des données, conditions d'utilisation, droit applicable et litiges, « Une question juridique ? »), la phrase d'introduction, la liste des conditions (réservé aux professionnels, identifiants personnels, responsabilité de l'organisation, suspension en cas d'usage illicite : toutes appuyées par nos conditions d'utilisation), la clause de litige après tentative amiable. Les rubriques propres à Pilot M&E sont gardées : prix, responsabilité et signalement, coordonnées (e-mail, téléphone, adresse postale), RCCM et NINEA.

**Ce qui n'est PAS repris** : tout fait propre à Farata (entreprise individuelle, siège à Dakar, tribunaux de Dakar, e-mail, nom « marque déposée », règles de rencontre, âge minimum). Pour Pilot M&E ils restent « à compléter » : on ne sait pas si l'éditeur est une entreprise individuelle ni où il siège, et rien ne dit que la marque est déposée.

**Corrections au passage** : les prix sont dits « en euros avec un équivalent indicatif en francs CFA » (la page disait « dollars américains », faux depuis le passage de la section Tarifs en euros) ; le droit d'opposition remplace la « portabilité » de Farata (la loi 2008-12 et notre politique de confidentialité parlent d'accès, de rectification, de suppression et d'opposition). **Vercel** : l'adresse vient de l'avis de confidentialité de Vercel lui-même (440 N Barranca Avenue #4133, Covina, CA 91723), pas de Farata, dont la page donne une autre adresse (340 S Lemon Ave, Walnut). Le téléphone des hébergeurs reste demandé (PLACEHOLDERS) ; l'adresse de Supabase n'est pas publiée sur sa page de confidentialité (Supabase Pte. Ltd. y figure comme responsable de traitement) : à compléter.

**Pas fait** : les conditions d'utilisation disent encore « dollars américains » (article 5) ; la version des conditions (`VERSION_CONDITIONS`) n'est pas changée, les mentions légales n'étant pas ce que l'utilisateur accepte à l'inscription. Texte toujours provisoire : à valider par un juriste.

**Réduction sur demande (« Enlève toutes les parties qui ne figurent pas sur farata.net »)** : la page ne garde que les rubriques de Farata.net, réécrites : éditeur (nom du site, statut, siège, e-mail, directeur de la publication), hébergement (Vercel : nom, adresse, site), propriété intellectuelle, protection des données, conditions d'utilisation, droit applicable et litiges, « Une question juridique ? ». **Retirés** : la raison sociale, le capital, le RCCM, le NINEA, le téléphone et WhatsApp, l'adresse postale, Supabase comme hébergeur des données, la rubrique « Prix » (et la correction en euros qui allait avec), « Responsabilité et signalement », la phrase sur la propriété des données de l'organisation et le droit d'usage.

**À savoir, sans que j'y touche** : (1) la loi sénégalaise n° 2008-08 demande à un éditeur son identité complète, son immatriculation, son hébergeur et ses prix ; le modèle de Farata est plus léger, un juriste doit dire s'il suffit ; (2) les conditions d'utilisation (« édité par … voir les mentions légales » ; « support par e-mail ou par WhatsApp aux coordonnées des mentions légales ») et la politique de confidentialité (« l'éditeur, identifié dans les mentions légales ») renvoient à des informations qui ne s'y trouvent plus ; (3) l'hébergement des données chez Supabase (Irlande) n'est plus dit que dans la politique de confidentialité ; (4) le signalement d'un contenu illicite n'est plus décrit que dans l'article 13 des conditions d'utilisation ; (5) l'article 5 des conditions d'utilisation dit toujours « dollars américains ».

**Compléments du 27 novembre** : « Enlève nom à compléter » : le directeur ou la directrice de la publication est dit « le gérant ou la gérante de Pilot M&E », sans nom, comme chez Farata. Siège social : « Dakar, Sénégal » et tribunaux « de Dakar », donnés par vous (sans adresse de rue). « Enlever ceci » : la ligne « Version du … - provisoire, à valider par un juriste avant publication » n'apparaît plus sur les mentions légales (`PageLegale` accepte une page sans ligne de version) ; elle reste sur la politique de confidentialité et les conditions d'utilisation, dont l'article 18 garde son champ « ville de la juridiction » à compléter. Statut : « Entreprise individuelle », donné par vous ensuite. Il ne reste donc rien à compléter dans les mentions légales (l'e-mail de contact vient de `VITE_CONTACT_EMAIL`). Ni la forme juridique, ni le siège ne sont repris de Farata : ce sont vos réponses.

**Article 5 des conditions d'utilisation (27 novembre)** : sur votre sélection du champ « hors taxes ou toutes taxes comprises - à compléter », la fin de phrase « et s'entendent … » est supprimée ; la phrase se termine par « … avec un équivalent indicatif en francs CFA. ». Les conditions ne précisent donc plus si les prix sont hors taxes ou toutes taxes comprises (point à régler avec le juriste et le régime de TVA). L'article dit toujours « dollars américains » alors que Tarifs et Stripe sont en euros.

**Articles 18 et 19 des conditions d'utilisation (27 novembre)** : « Dakar » : l'article 18 dit désormais « les tribunaux de Dakar sont seuls compétents » (comme les mentions légales). « Enlève la partie Courrier » : l'article 19 ne propose plus de contact « par courrier à [adresse postale] » ; il reste l'e-mail et, si le numéro est configuré, le téléphone et WhatsApp. Il ne reste plus aucun champ « à compléter » dans les conditions d'utilisation, hors l'e-mail et la raison sociale qui viennent de la configuration (`VITE_CONTACT_EMAIL`, `VITE_EDITEUR_NOM`).

**Ligne de version des conditions (27 novembre)** : sur votre sélection, « Version du 25 novembre 2026 - provisoire, à valider par un juriste avant publication » est aussi retirée de la page des conditions d'utilisation. Elle ne reste que sur la politique de confidentialité. **Attention** : à l'inscription, la base enregistre toujours la version acceptée (`VERSION_CONDITIONS` = 2026-11-25, colonne `conditions_version`) ; la page n'en montre plus la date, ce qui rend plus difficile de prouver quel texte une personne a accepté. Si le texte des conditions change, penser à changer cette version et à garder une trace du texte de chaque version.

**Texte justifié sur les pages légales (27 novembre)** : sur « Justifier les textes » (contenu des mentions légales, de la politique de confidentialité et des conditions d'utilisation), les paragraphes et les listes de `PageLegale` sont en `text-align: justify`, avec la coupure automatique des mots (`hyphens: auto`, la page est en français) pour éviter les grands blancs sur téléphone ; les titres restent alignés à gauche. Vérifié dans le navigateur à 375 px (coupures « traite-ment », « orga-nisation ») et sur ordinateur. Hors du pied de page de la landing, dont les libellés tiennent sur une ligne : la justification n'y changerait rien.

---

## 35. Corrections demandées après les pages légales, et zones jouées en réel (27 novembre 2026)

Sur « Oui corrige tout » (les trois points que j'avais signalés) :

- **Article 5 des conditions d'utilisation** : « dollars américains » devient « euros », avec toujours l'équivalent indicatif en francs CFA (la section Tarifs et Stripe sont en euros).
- **Mentions légales** : la ligne « Éditeur : » (raison sociale, `VITE_EDITEUR_NOM`) est remise dans la rubrique Éditeur, parce que les conditions d'utilisation et la politique de confidentialité renvoient aux mentions légales pour identifier l'éditeur. C'est la seule ligne ajoutée à ce que Farata.net montre.
- **Article 19 / support** : le support n'est plus renvoyé aux « coordonnées des mentions légales » (WhatsApp n'y figure plus) mais à « l'article 19 ».
- **Texte justifié sans coupure** (message « PageLegale.tsx évite de couper les textes ») : la césure automatique est retirée (`hyphens-none`) ; les paragraphes restent justifiés. **Effet** : sur un téléphone (375 px), quelques lignes ont des blancs irréguliers, surtout quand une adresse e-mail longue passe à la ligne ; une option serait de ne justifier qu'à partir de la largeur d'une tablette.

**`e2e/zones.spec.ts` joué en réel, sur votre « Oui corrige tout » (l'accord pour les comptes de test)** : trois comptes de test (administrateur, éditeur, lecteur) créés par SQL avec des mots de passe aléatoires (fichier `.env.e2e` supprimé ensuite), build servi comme en production, vrai Supabase. **5 tests sur 5** : aucune localité préchargée (état vide, aucun « Référentiel »), commune, village et quartier créés par l'éditeur avec leurs coordonnées, carte (deux repères, fond OpenStreetMap, aucune violation de la politique de sécurité), réalisation et saisie rattachées, retrait d'une zone qui laisse les rattachements, suppression refusée tant qu'une localité sert ou contient d'autres localités, lecteur en lecture seule, refus de la base. Un défaut de **mon scénario** (pas du produit) corrigé : les listes de réalisations et de saisies montrent la localité avec un seul parent, les listes déroulantes avec deux. **Accessibilité** : 9 contrôles passés (les écrans de l'application, formulaires ouverts compris, la landing, les pages de connexion et légales, le diaporama) et le contrôle de débordement à 375 px passé.

**Nettoyage** : organisation et comptes de test supprimés ; le nombre de lignes de chaque table (35 comptées : 32 tables publiques, plus `auth.users`, `auth.identities` et `storage.objects`) est identique à celui d'avant le test ; `.env.e2e`, `test-results` supprimés. Pas rejoué : le reste de la suite Playwright (parcours complet, cœur S&E, etc.), qui n'est pas touché par ces changements.

**Ligne de version de la politique de confidentialité (27 novembre, sur « Supprime »)** : la dernière page qui l'affichait ne l'affiche plus. Aucune page légale ne montre donc plus « Version du … - provisoire, à valider par un juriste avant publication » ; le paramètre `majLe` de `PageLegale` et la constante `VERSION_CONDITIONS_LISIBLE` sont supprimés (plus utilisés). `VERSION_CONDITIONS` (2026-11-25) reste : la base l'enregistre à l'inscription avec l'acceptation. Rien n'indique plus aux visiteurs que ces textes sont provisoires et à faire valider par un juriste : ce suivi n'existe plus que dans `PLACEHOLDERS.md` et ici.

**Ligne Resend de la politique de confidentialité (27 novembre, sur « Enlève à partir de lorsque »)** : la fin « lorsque cet envoi est activé (traitement dans [région de traitement - à compléter]) » est supprimée ; la ligne dit seulement « Resend : envoi des e-mails d'invitation et de notification, et du rapport de suivi que vous choisissez de recevoir. » **Effet** : la politique ne dit plus où Resend traite les données (région non établie, et Resend n'est pas dans l'Union européenne par défaut) ni que ces envois ne sont pas tous actifs ; or un transfert hors du Sénégal doit être déclaré (article 58 de la loi 2008-12). À faire relire par le juriste ; le texte du transfert (« Où sont-elles hébergées ? ») ne parle que de l'Irlande.

---

## 36. Rubrique « Où sont-elles hébergées ? » dans le style de Farata.net (27 novembre 2026)

**Demande** : « Inspire-toi de cette capture pour cette partie et adapte » (la rubrique « Partage des données » de la politique de confidentialité de Farata.net : « Nous ne vendons jamais tes données… », prestataires techniques, autorités). Vous avez choisi de réécrire « Où sont-elles hébergées ? Transfert hors du Sénégal ».

**Nouveau texte** : « Nous ne vendons jamais vos données. Elles sont hébergées dans l'Union européenne (Irlande) et ne sont partagées qu'avec : **Prestataires techniques** (Vercel, Supabase, Resend, et les services cités plus haut lorsqu'ils sont activés) ; **Autorités** (si la loi l'exige ou pour protéger nos droits et la sécurité des utilisateurs). Les données sont chiffrées en transit. » Titre : « Où sont-elles hébergées ? ». Les prestataires sont ceux de la rubrique « Qui reçoit vos données ? », sans Neon, Stripe ni Cloudflare comme chez Farata : ce n'est pas notre configuration (Stripe n'est pas encore en réel, Turnstile et Plausible sont facultatifs).

**Retirés** : la phrase sur le transfert hors du Sénégal (« L'Irlande étant un pays autre que le Sénégal… »), la déclaration à la CDP et son champ « référence ou récépissé de la déclaration - à compléter », ainsi que « Transfert hors du Sénégal » dans le titre. **Effet à faire relire par le juriste** : l'article 58 de la loi 2008-12 demande d'informer la personne des transferts de données à l'étranger ; la politique ne le fait plus (elle dit seulement que les données sont dans l'Union européenne, en Irlande). **Nouvelle affirmation** : « Nous ne vendons jamais vos données » est reprise de Farata.net ; elle est vraie de Pilot M&E à ce jour (aucune vente ni cession à titre onéreux), mais c'est un engagement. Le champ du numéro de déclaration à la CDP reste dans « Vos droits ».

**Rubrique « Vos droits » dans le style de Farata.net (27 novembre, même demande : « Inspire-toi de cette capture pour cette partie et adapte », avec la rubrique « Tes droits »)** : le paragraphe devient une liste de cinq droits, chacun en gras puis une phrase : **Accès** (confirmation que les données sont traitées et copie), **Rectification**, **Suppression** (du compte et des données), **Portabilité** (format structuré et lisible), **Opposition** (motifs légitimes, prospection sans frais, ne plus figurer dans un fichier). Introduction : « Conformément à la loi sénégalaise n° 2008-12 … vous disposez des droits suivants ». Gardés tels quels : la procédure (écrire à l'e-mail, justifier de son identité, délai d'un mois), l'orientation vers l'organisation cliente et le recours à la CDP avec son champ « numéro de déclaration - à compléter ». **Écarts avec Farata.net** : je n'ai pas repris « RGPD » (rien n'établit qu'il s'applique à Pilot M&E ; la loi citée reste la loi sénégalaise). **Portabilité** : elle est dans la capture, mais pas dans la loi sénégalaise 2008-12, et je l'avais écartée à la section 34 ; elle est maintenant promise aux personnes, ce qui est un engagement (l'organisation peut déjà exporter ses données depuis l'application ; pour les données d'un compte, la demande se fait par e-mail). **Conséquence de la suppression de la ligne de version** : la rubrique « Mises à jour de cette politique » disait « datée en haut » ; la mention est retirée (« la version en vigueur est celle publiée sur cette page »).

---

## 37. Recours à la CDP retiré de « Vos droits » (27 novembre 2026)

Sur « Supprime cette partie » (le paragraphe « Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la Commission de protection des données personnelles (CDP)… Numéro de déclaration de l'éditeur auprès de la CDP : [numéro - à compléter] ») : le paragraphe est supprimé. La politique de confidentialité n'a plus aucun champ « à compléter » (hors l'e-mail de contact, qui vient de la configuration). **Effet à faire relire par le juriste** : la politique n'indique plus la voie de recours auprès de l'autorité de contrôle sénégalaise ni le numéro de déclaration de l'éditeur ; ce sont, avec le transfert à l'étranger (section 36), des informations que la loi 2008-12 demande de donner. **Ce qui reste à faire, indépendamment du texte** : la déclaration du traitement à la CDP avant l'ouverture au public (PLACEHOLDERS.md) ; les conditions d'utilisation (article 9) y renvoient encore, comme obligation de l'organisation cliente, y compris pour l'hébergement dans l'Union européenne.

---

## 38. `/deck` devient une présentation client (28 novembre 2026)

**Demande** : « passons à la présentation de l'application et du volet Marketing pour décrocher nos premiers clients ». Réponses : présentation **client** (pas investisseur), cibles **ONG au Sénégal, projets sur financement, cabinets et consultants S&E, fondations et RSE**, **aucune offre spéciale** (essai de 14 jours et prix affichés), parcours du fondateur à reprendre de son CV en ligne.

**Ce qui change** : `/deck` passe de 10 à 12 diapositives : titre (avec « Préparé pour … » si `?pour=` est dans l'adresse), le constat, le cycle complet (planifier, mettre en œuvre, piloter, rendre compte), piloter, planifier (cadre logique et vrai diagramme de Gantt), sur le terrain (saisie hors ligne, import, preuves, bénéficiaires), rendre compte (rapports, taux d'avancement), démarrer, vos données, l'offre, le fondateur, prochaine étape. Retirés : marché TAM/SAM, business model, concurrence, go-to-market, demande de financement (ils s'adressaient à un investisseur et portaient des champs « à compléter »). Le contenu du go-to-market passe dans le plan marketing (document à part).

**Règles tenues** : seules des fonctions livrées et jouées sont présentées (le rapport par e-mail garde « Bientôt », comme sur la landing) ; aucune donnée présentée comme mesurée ; visuels = composants réels sur le projet exemple, étiquetés « Données de démonstration » ; aucun engagement absent de l'application (pas de sauvegardes, pas de conformité légale, pas de paiement en ligne : « facturation par virement », comme la landing) ; les employeurs et bailleurs du CV sont dits « parcours du fondateur, pas des clients ».

**Correction dans l'application** : le diagramme de Gantt des composantes écrivait le pourcentage d'une composante qui couvre tout l'axe **par-dessus son nom** (cas réel du projet exemple, composante « Hygiène et assainissement »). Il s'écrit maintenant dans la barre, contre son extrémité droite, en clair sur une barre foncée (`placementTaux`, testé).

**Fichiers** : `src/components/deck/Diapos.tsx` (réécrit), `src/lib/demo-deck.ts` (planning et taux du projet exemple, calculés par les fonctions de l'application), `src/lib/deck.ts` (paramètre `?pour=`, nettoyé, 80 caractères au plus), `src/pages/deck/Deck.tsx` (titre de page, libellés « présentation »), `src/components/app/composantes/GanttComposantes.tsx`.

**Vérifié** : types, lint, 892 tests Vitest (dont 10 nouveaux) ; build de production puis Playwright : navigation, `?pour=`, `noindex`, **axe-core sans violation sur les 12 diapositives**, impression en **12 pages de 960 × 540 pt** sans élément invisible ; chaque page du PDF relue en image. Le PDF prêt à envoyer est `marketing/Pilot-ME-Presentation.pdf` (version générique ; pour une version nominative, ouvrir `/deck?pour=…` et imprimer en PDF depuis Chrome).

**Écart signalé** : prix annuel Pro de 540 € dans Stripe contre 480 € (−20 %) sur la landing et la présentation. **Corrigé le 29 novembre** : voir la section 39.

**Suite (29 novembre 2026), sur « prends en compte ces 3 codes (Hormozi, Y Combinator, GaryVee) dans l'aspect marketing et réadapte »** : le plan marketing (document partagé) est réécrit autour de trois approches. **Hormozi** : une offre, le **Démarrage accompagné** (une heure avec le fondateur pour importer le fichier Excel du prospect, relier ses indicateurs au cadre logique et sortir son premier rapport PDF), sans remise ; garantie et limite mensuelle laissées à votre décision ; volume fixe de 10 actions de prospection par jour ouvré. **Y Combinator** : le fondateur installe et suit chaque client lui-même, questions chaque semaine, mesure de l'usage le lundi par une requête SQL (saisies des 7 derniers jours par organisation, hors projet exemple ; vérifiée en lecture sur la vraie base). **GaryVee** : un contenu pilier par mois (modèle Excel, webinaire, guide des trois taux), découpé en petits formats, trois fois donner pour une demande. Dans la présentation : diapositive 8 (le Démarrage accompagné remplace l'étape « essai », l'essai passe dans le sous-titre), 10 (« Démarrage accompagné inclus ») et 12 (deuxième offre). Le site public n'est pas modifié.

**Modèle Excel gratuit (29 novembre 2026, contenu « pilier » de décembre)** : `marketing/Modele-cadre-logique-Pilot-ME.xlsx`, produit par `marketing/generer-modele.py` (openpyxl). Quatre feuilles : Lisez-moi, Cadre logique (exemple du projet exemple, contrôle des objectifs spécifiques et résultats sans indicateur), Indicateurs (paramètres du projet, date du suivi, seuils ; colonnes calculées : nombre de saisies, dernière saisie, valeur actuelle, atteinte, valeur attendue, statut, saisie en retard), Saisies (en-tête en ligne 1 : Indicateur, Date, Valeur, Commentaire). Les formules reprennent `src/lib/kpi.ts` (cumul, dernière valeur, moyenne ; atteinte bornée à 150 % ; statut = atteinte ÷ part de la durée écoulée, seuils 90 et 60 % ; retard à 1,5 période). **Vérifié** : les 1 124 formules calculées sans erreur par un moteur de formules (bibliothèque Python `formulas`, faute de LibreOffice sur le poste) ; un test ponctuel (supprimé ensuite) a lu le fichier avec `lireFichier`, retrouvé les quatre feuilles, l'en-tête reconnu seul et les 62 saisies valides par `analyserTable`, et obtenu avec `evaluerKpi` exactement les valeurs, atteintes, statuts et retards des formules ; même lecture refaite dans le navigateur du serveur de développement. **Non vérifié** : l'ouverture dans Excel et dans LibreOffice (rendu, hauteur des lignes), et un import réel dans un projet (il faut un compte).

---

## 39. Tarif Pro aligné sur Stripe (29 novembre 2026)

**Demande** : « Uniformise le tarif Pro conformément à ce qui est sur Stripe. » L'écart était connu (section 38) : Stripe porte, pour le plan Pro, 50 € par mois et **540 € par an** (−10 %) ; la landing et la présentation calculaient 480 € par an (40 € par mois, −20 %) à partir d'une remise uniforme de 20 %.

**Source des prix** : les quatre prix lus chez Stripe par la fonction `stripe-checkout` le 26 novembre (section 27) : Starter 25 € par mois et 240 € par an, Pro 50 € par mois et 540 € par an. **Je n'ai pas pu relire le tableau de bord de Stripe aujourd'hui** (page de connexion : je ne saisis pas d'identifiants) ; si vous avez changé un prix depuis, il faut modifier `PRIX_MENSUEL_EUR` / `PRIX_ANNUEL_EUR` dans `src/lib/constants.ts`.

**Ce qui change** : la remise uniforme `REMISE_ANNUELLE` (20 %) disparaît ; `constants.ts` porte les deux séries de prix, `tarifs.ts` en déduit le prix mensuel équivalent (Pro : **45 € par mois**, soit 29 500 FCFA indicatifs) et la remise de chaque plan (Starter −20 %, Pro −10 %). Landing : chaque carte annuelle dit « soit 240 € par an (−20 %) » ou « soit 540 € par an (−10 %) » ; le bouton Annuel dit « jusqu'à −20 % » (la plus forte remise, vraie pour un plan). Présentation (diapositive 10) : « En annuel : 45 € / mois, soit 540 € par an. » Les valeurs d'essai des tests de la carte d'abonnement (réponses simulées de Stripe) passent à 540 €.

**Hors du dépôt, mis à jour aussi** : `marketing/Pilot-ME-Presentation.pdf` régénéré (build avec l'adresse de production, test d'impression ; diapositive 10 relue : 45 € par mois, 540 € par an ; 12 pages 960 × 540 pt) ; le plan marketing (document partagé) : le blocage « deux prix annuels différents » est retiré (il reste deux bloquants), la ligne « Aligner le prix annuel Pro » est marquée faite, la question « 480 € ou 540 € ? » est cochée, et les deux passages qui disaient « −20 % en annuel » donnent les deux prix.

**Vérifié** : tests Vitest (tarifs, landing, carte d'abonnement, paiement), types, lint ; rendu de la landing en annuel dans le navigateur (45 € ; « soit 540 € par an (−10 %) ») et de la diapositive 10.

**Nom du fondateur retiré de la présentation (30 novembre 2026, sur « essaie de ne pas mettre mon nom »)** : plus de nom ni d'initiales sur les diapositives 1 (« Présentation · mois année »), 11 (titre « Construit par un praticien du suivi-évaluation », cercle des initiales supprimé) et 12 (ligne de contact : logo, e-mail, WhatsApp, site). Le parcours de la diapositive 11 est inchangé. Les messages de prospection du plan marketing, signés par le fondateur lui-même, gardent son nom.

**Parcours anonymisé (30 novembre 2026, sur « Oui, anonymise-le »)** : la diapositive 11 ne nomme plus d'employeur ni d'université : APROSI devient « une agence publique sénégalaise », Maarifa Consulting « un cabinet de conseil » (avec « des bailleurs comme la GIZ, l'USAID ou Oxfam » ; Speak Up Africa, MEDA et Teranga Capital retirés), Afrika Bank « une banque de la zone UMOA », l'UADB est retirée. Gardés : les années, les certifications (AFD, Save the Children, Power BI) et la mention « organisations citées au titre du parcours, pas des clients ». Vérifié : aucun de ces noms, ni le nom du fondateur, dans le texte du PDF ni dans les fichiers servis ; tests de la présentation 9 sur 9 (un passage avait d'abord donné 8 sur 9, relancé sans échec).

---

## 40. Visite guidée : chaque page se présente à sa première ouverture (30 novembre 2026)

**Demande** : « prépare-moi une présentation pour chaque page de l'application ». Choix de l'utilisateur : **une visite guidée dans l'application** (pas un document ni un diaporama), **sans captures** (aucun compte de test créé).

**Ce que ça fait** : à la première ouverture de chacune des **24 pages** de l'application (7 de l'organisation : projets, programmes, détail d'un programme, acteurs, localités, équipe, paramètres ; 17 d'un projet), une bulle la présente : titre, une phrase, deux ou trois points, et, quand c'est utile, « Qui peut modifier » (projets, acteurs, équipe, paramètres, finances). « Compris » ou la croix la ferme ; elle ne revient plus seule sur cette page. **« Présenter cette page »** la rouvre à tout moment : dans le menu (barre latérale, volet mobile) et en icône dans l'en-tête mobile. **« Ne plus afficher les présentations »** coupe l'ouverture automatique (le bouton marche toujours, et la bulle propose alors « Réafficher à chaque nouvelle page »). Échap la ferme quand le focus y est.

**Comment** : textes dans `fr.json` (rubrique `visite`), rédigés à partir des textes des pages elles-mêmes, sans rien promettre de plus ; `src/lib/visite.ts` (adresse → page, mémoire) et `src/components/app/visite/VisiteGuidee.tsx` (fournisseur, bulle, bouton), montés dans `AppLayout` et `Navigation`. Mémoire **par personne et par appareil**, dans le `localStorage` (clé `pilot.visite.v1.<identifiant>`) ; un stockage refusé ou illisible donne une visite vierge, sans erreur. **Alternative écartée** : une colonne en base (suivi d'un appareil à l'autre), qui demandait une migration de la vraie base pour un confort mineur. Ouverte seule, la bulle ne prend pas le focus (elle n'interrompt pas) ; ouverte par le bouton, elle le prend et le rend à la fermeture. Elle passe sous les fenêtres de dialogue (z-40).

**Tests de bout en bout** : `connecter()` (e2e/aide.ts) coupe les présentations juste après la connexion, comme une personne qui connaît l'outil, pour qu'aucune bulle ne recouvre les écrans testés.

**Vérifié** : types, lint, tests unitaires (37 nouveaux : les 24 adresses, les textes de chaque page sans tiret long, la mémoire par personne, l'ouverture unique, la réouverture avec focus, Échap, la coupure et la réactivation) ; dans le navigateur, sur une page d'essai temporaire (supprimée ensuite) montant le vrai composant : rendu bureau et téléphone 375 px (sans débordement), comportement des boutons et du focus, **axe-core sans violation** sur la bulle et la page. **Non vérifié** : dans l'application connectée (il faut un compte), ni les parcours de bout en bout authentifiés avec la coupure ajoutée dans `connecter()`.

---

## 42. Ralentissement au défilement de la landing (30 novembre 2026)

**Signalement** : un léger lag en faisant défiler la landing, autour de la section des forfaits. **Deux corrections, non commitées** :

1. **Animations montées à l'approche** (`src/lib/animation.ts`) : GSAP se charge à la première interaction, et toutes les sections créaient leurs animations au même instant. Chaque section monte désormais la sienne quand elle approche de l'écran (IntersectionObserver, marge d'un écran). Dans une mesure de défilement, un blocage de plus de 350 ms apparaissait juste avant les forfaits ; il n'a plus été revu depuis.
2. **Grain en position absolue** (`src/index.css`, `.bruit::after`) : le calque de bruit plein écran était fixe et au-dessus du contenu, donc recalculé à chaque image. Il est maintenant absolu, il défile avec la page, son aspect ne change pas.

**Ce qui n'est pas prouvé** : dans Chrome piloté (sans affichage), les images restent à 17 ms avant et après, donc **le gain n'est pas mesuré** ici. Les chiffres plus lents (67 ms) venaient du panneau du navigateur de l'application, qui ne fait pas tourner les images en arrière-plan. C'est à vérifier sur un vrai appareil après publication.

**Vérifié** : tests Vitest (893 au total, en cours de relance), lint, types, tests e2e de la landing et de l'accessibilité (17 sur 17, dont la préférence de mouvement réduit : GSAP n'est toujours pas chargé).

## 43. Revérification de l'audit de sécurité (30 novembre 2026)

**Vérifié sur le site en ligne et le projet Supabase réel** : `npm audit` sans vulnérabilité (dépendances de production) ; en-têtes HSTS, CSP, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy`, `Referrer-Policy` présents ; `noindex` sur `/deck` et `/app/…` ; CORS refuse une origine étrangère (l'adresse du site est renvoyée, le navigateur bloque) ; formulaire de démo refuse une requête vide. Advisors Supabase : aucune alerte nouvelle ; les points restants sont ceux déjà acceptés en section 30.

**Corrigé** : la racine `/app` n'avait pas l'en-tête `X-Robots-Tag: noindex, nofollow` (la règle `/app/(.*)` ne la couvre pas). Règle ajoutée dans `vercel.json`.

**Reste ouvert, hors du code** : protection des mots de passe compromis (plan Pro de Supabase) ; longueur minimale de 10 caractères et URL de redirection à revérifier dans le tableau de bord Supabase ; `'unsafe-inline'` dans l'en-tête CSP (le filet réel reste la CSP par empreintes de chaque page).

## 44. Audit de sécurité complet (checklist en 8 sections) et correction du changement de mot de passe (30 novembre 2026)

**Audit** : passé sur le code, tout l'historique git, la vraie base Supabase et le site en ligne. Posture **acceptable**, aucune faille critique, haute ni moyenne : RLS sur les 35 tables, 109 policies sans `user_metadata`, fonctions `SECURITY DEFINER` épinglées `search_path=''`, buckets privés, clé de service limitée aux fonctions, webhook Stripe signé, CORS limité, `npm audit` sans vulnérabilité, aucun secret dans l'historique.

**Conclusion corrigée (BASSE, CWE-620)** : la page `/reinitialiser-mot-de-passe` proposait le formulaire à toute session connectée ; quelqu'un devant une session restée ouverte pouvait changer le mot de passe sans connaître l'ancien. Le formulaire n'est maintenant proposé qu'à l'onglet qui vient d'ouvrir un lien de récupération : l'événement `PASSWORD_RECOVERY` pose une marque dans `sessionStorage` (`src/lib/recuperation.ts`), retirée après le changement ou à la déconnexion. Une session ordinaire voit « Lien invalide ou expiré ». Pendant l'échange du code du lien, la page attend au lieu d'afficher ce message. `supabase/config.toml` : `secure_password_change = true` (projet local). Tests : `src/pages/auth/Reinitialiser.test.tsx` (4).

**À faire par vous (tableau de bord Supabase)** : Authentication > Email, activer **Secure password change** ; vérifier la longueur minimale (10) et les limites de débit d'Auth ; activer Turnstile (clé de site dans Vercel, clé secrète dans Supabase) ; la protection contre les mots de passe compromis demande le plan Pro.

**Points partiels laissés en l'état** : jetons de session dans `localStorage` (inévitable dans une application sans serveur, atténué par la CSP par empreintes) ; type des fichiers vérifié d'après l'en-tête annoncé, pas d'après le contenu (fichiers jamais exécutés, servis par liens signés d'un autre domaine) ; mises à jour de correctif disponibles sans CVE connue.

## 45. Deuxième langue : l'anglais (4 décembre 2026)

**Demande** : « Rajoute une deuxième langue l'anglais (ENG) qui permet de traduire toute l'application en Anglais ».

**Ce qui est traduit** : toute l'interface (`src/i18n/en.json`, mêmes clés et mêmes variables que `fr.json`, contrôlé par un test) ; les trois pages légales (version anglaise annoncée comme traduction de commodité, la version française prévaut) ; la présentation `/deck` (`src/components/deck/textes.ts`) ; les données de démonstration de la landing et de la présentation ; les rapports PDF (déjà écrits avec `t()`) ; le rapport de suivi par e-mail et l'e-mail d'invitation. Vocabulaire : anglais britannique, Viewer / Editor / Administrator, Stakeholders (acteurs), Locations (localités), Milestones (étapes), On track / Watch / Late / No data.

**Choix de la langue** : sélecteur FR / EN dans l'en-tête et le pied de la landing, les pages de connexion, les pages légales, la présentation, la barre latérale de l'application et Paramètres > Profil. Ordre : le choix mémorisé sur l'appareil (`localStorage`, clé `pilot.langue`), sinon la première langue connue du navigateur, sinon le français. Une fois connecté, la langue est écrite dans `profiles.langue` (colonne existante, aucune migration) : c'est elle que suivent les e-mails.

**Formats** : en anglais, dates britanniques (`en-GB`), « 74% » collé, « €25 », « 1,250.5 », « KB / MB », coordonnées en W. Les pourcentages écrits en dur (« 74 % ») passent tous par `formaterPourcentage`.

**Pages pré-rendues** (landing, pages légales) : le HTML reste en français, la langue choisie s'applique après l'hydratation. Les sections de la landing chargées à part retiennent ce changement jusqu'à leur propre hydratation (`retenirLangueInitiale`, plafond de 4 secondes) : changée avant, la langue les faisait hydrater en anglais sur un HTML français (erreur React n° 418, vue une fois dans l'aperçu puis corrigée). Pour un visiteur qui ne lit pas le français, ces sections sont demandées dès le départ et en parallèle (0,7 à 0,9 s au lieu de 2,6 à 3,4 s dans l'aperçu local). Conséquence assumée : à sa première visite, un visiteur anglophone voit la landing en français pendant ce délai. `scripts/lighthouse.mjs` lance désormais Chrome en français, pour continuer à mesurer la page française.

**E-mails** : le rapport de suivi suit la langue du profil de chaque destinataire (lue avec la clé de service dans `base-rapports.ts` ; absente ou inconnue, le français) ; la sortie française est identique à l'ancienne, comparée sur 108 cas. L'invitation suit la langue du profil de l'admin qui invite (la personne invitée n'a pas encore de profil). La notification interne d'une demande de démo (`submit-lead`) reste en français. **Déployé le 4 décembre 2026** (sur votre accord) : `rapports-programmes` version 11 et `invite-member` version 19, toujours sans vérification JWT par la passerelle (elles authentifient l'appelant elles-mêmes). Contrôlé par des requêtes sans effet : corps vide refusé (400), appel sans session refusé (401), planificateur avec un faux jeton refusé (401, la base répond), requête CORS préalable acceptée (200) ; aucune erreur de démarrage dans les journaux.

**Reste en français** : les e-mails d'Auth de Supabase (confirmation d'inscription, mot de passe oublié), modèles uniques du tableau de bord (une version par langue demanderait un « Send Email Hook ») ; le nom de l'application installée (manifeste PWA) ; les contenus saisis par les utilisateurs.

**Vérifié** : Vitest complet, types, lint, Prettier sur les fichiers touchés, build ; `invite-member` vérifié par le compilateur TypeScript avec des substituts de Deno. Dans l'aperçu du build : landing, connexion, inscription, mot de passe oublié, pages légales et présentation en anglais sans mot français restant (hors « Français » dans le sélecteur), retour au français, choix gardé au rechargement, aucune erreur d'hydratation sur le build final. **Non vérifié** : les écrans connectés (`/app/…`) dans un navigateur (pas de compte de test ; couverts par les tests unitaires), Safari, la réception réelle d'un e-mail en anglais (il faut une session : profil passé en anglais, puis « Recevoir un exemple » dans Paramètres).

## 46. Domaine pilotme.org : vérification et redirection de l'adresse vercel.app (4 décembre 2026)

**Demande** : revérifier le point 1 de l'audit SEO (l'adresse officielle du site) et corriger si nécessaire.

**Constat** : `www.pilotme.org` sert le site (200, certificat Let's Encrypt valide jusqu'au 28 février 2027, même build que l'adresse vercel.app) ; `pilotme.org` et les adresses en `http` redirigent en 308 vers `https://www.pilotme.org/`. Canonique, `og:url`, `og:image`, sitemap et ligne `Sitemap` de `robots.txt` désignent déjà `https://www.pilotme.org` (`VITE_SITE_URL`). `APP_URL` vaut `https://www.pilotme.org` (c'est l'origine renvoyée aux appelants refusés), et les fonctions admettent les deux origines (`www.pilotme.org` et `pilot-beige-omega.vercel.app`). Seul défaut : `pilot-beige-omega.vercel.app` servait le même site en 200, sans redirection, soit une copie complète que les moteurs peuvent indexer à côté du vrai domaine.

**Correction** : redirection permanente (308) de `pilot-beige-omega.vercel.app/:chemin` vers `https://www.pilotme.org/:chemin` dans `vercel.json` (règle conditionnée à l'hôte, modèle de la documentation Vercel ; les paramètres d'adresse sont conservés). Les autres adresses vercel.app (déploiements de prévisualisation, alias de branche protégé) ne sont pas touchées.

**Conséquences connues** : une session ouverte sur l'adresse vercel.app ne suit pas (elle est rangée par origine dans le navigateur) : il faut se reconnecter une fois sur `www.pilotme.org`. Le service worker charge les pages de l'application réseau d'abord : il suit la redirection dès la première visite en ligne ; hors ligne, une installation faite sur l'adresse vercel.app garde son enveloppe en cache, qui fonctionne toujours puisque cette origine reste admise par les fonctions. Auth Supabase (capture d'écran fournie par vous) : « Site URL » = `https://www.pilotme.org`, adresses de retour admises `https://www.pilotme.org/**` et `https://pilot-beige-omega.vercel.app/**`, plus aucune adresse `localhost`. L'application demande toujours un retour vers sa propre origine (`window.location.origin`) : une fois la redirection active, c'est `www.pilotme.org`. L'entrée vercel.app peut être retirée après vérification de la redirection en ligne ; un lien qui la viserait encore arrive sur le domaine avec son fragment et ses paramètres. **À garder** : `pilot-beige-omega.vercel.app` dans `ALLOWED_ORIGINS` tant que des installations hors ligne peuvent exister.

**Vérifié** (commit 47232c2, déployé) : `www.pilotme.org` répond normalement ; dans votre navigateur, `pilot-beige-omega.vercel.app/mentions-legales?test=1` arrive sur `https://www.pilotme.org/mentions-legales?test=1`. Depuis le déploiement, l'adresse vercel.app présente aux clients sans navigateur (curl, lecteurs web) le point de contrôle anti-robot de Vercel (403, `x-vercel-mitigated: challenge`), probablement déclenché par une boucle de vérification trop insistante ; il n'a pas été contourné. Les navigateurs le franchissent seuls et le domaine officiel n'est pas concerné.

## 47. Référencement : pages anglaises indexables et balises complètes (4 décembre 2026)

**Demande** : « Est-ce possible d'intégrer l'optimisation SEO sur le Site ? », après l'audit et la proposition en quatre lots. Sont faits ici les lots A (fondations) et B (anglais indexable), ceux que je recommandais. Le lot C (pages de contenu) attend que vous validiez des textes, le lot D (performance) une mesure sur le vrai domaine.

**Une adresse par langue pour les pages publiques** (`src/lib/pages-publiques.ts`) : `/` et `/en`, `/mentions-legales` et `/en/legal-notice`, `/confidentialite` et `/en/privacy`, `/conditions-utilisation` et `/en/terms`. Les huit adresses sont pré-rendues, chacune dans sa langue (`<html lang>`, textes, balises). Avant, seul le français était pré-rendu et l'anglais n'apparaissait qu'après le chargement du JavaScript : les moteurs ne voyaient pas l'anglais. Autre défaut corrigé au passage : la landing passait à l'anglais quand le navigateur était réglé en anglais, réglage qui est, à ma connaissance, celui du robot de rendu de Google ; il pouvait donc voir la page française en anglais.

**Règle de langue** :
- Sur une page publique, l'adresse fait foi.
- Le sélecteur FR / EN y est un vrai lien vers la même page dans l'autre langue : les moteurs le suivent, et la page s'ouvre telle qu'elle a été pré-rendue, sans erreur d'hydratation. Le choix est mémorisé sur l'appareil.
- Un visiteur qui a déjà choisi une langue et ouvre une page publique dans l'autre est renvoyé vers sa langue avant l'hydratation, paramètres et ancre gardés. Seul un choix fait sur le sélecteur compte, jamais la langue du navigateur : un robot, qui ne garde aucun choix, voit toujours chaque page dans la langue de son adresse.
- Un premier visiteur anglophone qui tape `pilotme.org` voit donc le français, avec le sélecteur en haut de page (les résultats de recherche en anglais mènent, eux, à `/en`).
- Hors des pages publiques (application, connexion, présentation), rien ne change : choix mémorisé, sinon langue du navigateur, appliqués après l'hydratation.
- Les liens vers les pages légales et l'accueil (pied de page, connexion, inscription, page d'erreur) visent la version de la langue affichée.
- Le mécanisme qui retenait le changement de langue jusqu'à l'hydratation des sections de la landing (section 45) est retiré : il n'a plus d'objet.

**Balises** (`src/lib/seo.ts`), sur les huit pages :
- titre, description, Open Graph (dont `og:locale` et `og:locale:alternate`) ;
- adresse canonique ;
- liens `hreflang` fr, en et `x-default` (le français) ;
- sur l'accueil, des données structurées schema.org (`Organization`, `WebSite`, `SoftwareApplication`), sans note, avis ni prix. Les prix changeraient sans que ces données suivent.

Nouveaux textes, au plus 60 caractères pour les titres et 160 pour les descriptions (contrôlé par un test) :
- accueil : « Pilot M&E - Logiciel de suivi-évaluation pour ONG et projets » ;
- description de l'accueil : « Suivi-évaluation pour ONG, PME et projets de bailleurs en Afrique de l'Ouest : indicateurs, tableaux de bord, rapports PDF. Essai gratuit de 14 jours. » ;
- les pages légales reçoivent une description, qu'elles n'avaient pas ;
- versions anglaises équivalentes.

**Adresses inconnues** : une vraie réponse 404 était prévue (lot A). Elle n'est pas obtenue sur Vercel.
- Première version (commit 5440fd4) : la réécriture de `vercel.json` ne visait plus que les routes de l'application, avec une page `404.html` générée au build (`scripts/generer-404.mjs`, copie de la page de repli).
- Constaté en production juste après : le préréglage React Router de Vercel ajoute son propre renvoi de toute adresse inconnue vers `index.html`. Les adresses inconnues recevaient donc la page d'accueil (statut 200), que React Router hydratait ensuite en page « introuvable » (erreur React n° 418 dans la console). Selon la documentation de Vercel, `404.html` n'est servie avec le statut 404 que pour un projet sans framework.
- Correction : une dernière réécriture envoie toute autre adresse vers `404.html`. On revient au comportement d'avant : page « introuvable » avec balise `noindex`, statut 200, sans erreur.
- Un test vérifie que chaque route de `routes.ts` est pré-rendue ou réécrite vers la page de repli, et que les adresses inconnues ne reçoivent jamais l'accueil. `scripts/apercu-build.mjs` reproduit ce comportement en local.
- Pour obtenir le vrai statut 404, il faudrait déclarer le projet « sans framework » chez Vercel (`"framework": null` dans `vercel.json`, ou réglage du projet), puis retirer cette dernière réécriture. Ce changement touche la façon dont Vercel construit et sert le site : à décider par vous, et à vérifier aussitôt en ligne.
- Au passage : la page d'erreur suit désormais la langue choisie (son texte restait en français).

**Autres** :
- `noindex` sur les pages de mot de passe (balise et en-tête `X-Robots-Tag`) ;
- sitemap à 8 adresses, chacune avec ses équivalents `hreflang`. Sa liste est recopiée dans le script, et un test vérifie qu'elle reste identique à celle de l'application.

**Vérifié** :
- Vitest complet (83 fichiers, 967 tests), types, lint, Prettier, build avec `VITE_SITE_URL=https://www.pilotme.org`.
- HTML des huit pages contrôlé.
- Dans l'aperçu du build :
  - statuts : 200 pour les pages et routes, `noindex` aux bons endroits ; adresses inconnues : voir ci-dessus ;
  - langue : passage FR → EN par le sélecteur ; redirection selon le choix mémorisé (`/mentions-legales?x=1#haut` vers `/en/legal-notice?x=1#haut`) ; retour au français ; connexion en anglais avec liens vers les pages légales anglaises ; page « introuvable » en anglais ;
  - aucune erreur dans la console.
- Lighthouse mobile : SEO 100, accessibilité 100, bonnes pratiques 100 sur `/`, `/en` et `/en/privacy`. Performance de `/` : médiane 79 (passes 73, 86, 79) sur un poste très chargé, dans la plage déjà notée (section 12), sans écart attribuable à ce changement.

**Vérifié en ligne** (commits 5440fd4 et 242b486) : huit pages en 200, `/en` en anglais avec canonique, `hreflang` et données structurées, sitemap à 8 adresses, `noindex` sur `/app` et les pages de mot de passe ; `/une-page-inexistante` affiche « Page introuvable » (balise `noindex`) sans erreur dans la console.

**Non vérifié** :
- la prise en compte par Google, qui demande la Search Console ;
- Safari ;
- les tests de bout en bout de l'application connectée (seuls ceux des pages publiques ont été relancés : `landing`, `accessibilite`, `deck`, 34 réussis, 16 ignorés par leur propre configuration, aucun échec).

## 48. Performance (lot D) et guides de suivi-évaluation (lot C) (4 décembre 2026)

**Demande** : « Vas-y », après la liste de ce qui restait du référencement : le lot D (performance), le lot C (pages de contenu) et la vraie réponse 404, soumise à part.

### Lot D : performance

**Mesure de départ.** Le quota anonyme de PageSpeed était épuisé : Lighthouse a été lancé depuis ce poste sur `www.pilotme.org`. Performance mobile de `/` : médiane 77 (passes 75, 88, 77). LCP entre 1,3 et 1,9 s. Temps de blocage (TBT) entre 460 et 2 230 ms, très variable sur ce poste chargé. Le temps se passe surtout à exécuter le JavaScript et à calculer les styles. La landing préchargeait 797 Ko de JavaScript (239 Ko compressés), dont un module partagé de 298 Ko qui contenait à la fois les textes français et les textes anglais.

**Correction : les textes anglais sont chargés à la demande** (`src/i18n/index.ts`).
- Le français, langue par défaut, reste dans le code principal. L'anglais devient un fichier à part (102 Ko, 31 Ko compressés), téléchargé seulement quand il sert.
- Pré-rendu : `src/entry.server.tsx`, copie de l'entrée par défaut de React Router plus une ligne, charge l'anglais d'emblée.
- Navigateur : `src/entry.client.tsx`, copie de l'entrée par défaut, attend l'anglais avant l'hydratation quand la page s'ouvre en anglais (`/en` et les autres pages publiques anglaises, pré-rendues en anglais : l'hydratation doit retrouver les mêmes textes). Ailleurs (application, connexion), le téléchargement de la langue choisie part tout de suite sans retarder l'hydratation, et la langue s'applique après, comme avant.
- `changerLangue` charge les textes avant de basculer. S'ils ne viennent pas (réseau coupé avant qu'ils soient gardés hors ligne), la langue ne change pas et le choix vaut pour la prochaine ouverture.
- Le service worker précharge ce fichier comme les autres fichiers de `/assets/` : l'application s'ouvre en anglais sans réseau.

**Résultat** (build comparé à celui du commit 242b486) :
- landing et pages légales françaises : 797 → 700 Ko de JavaScript préchargé (239 → 211 Ko compressés) ;
- page de repli de l'application : 735 → 639 Ko (216 → 188 Ko compressés) ;
- pages anglaises : le même total qu'avant, en une requête de plus.

**Non fait, et pourquoi** :
- **Découper les textes français** entre pages publiques et application (environ 100 Ko, 27 Ko compressés, sur les pages publiques) : chaque écran de l'application devrait attendre ses textes avant de s'afficher, avec le risque d'afficher des clés brutes. Gain jugé trop faible pour ce risque ; à reprendre si PageSpeed le désigne.
- **CSS critique** : le LCP mesuré (1,3 à 1,9 s sur mobile) est déjà sous le seuil de 2,5 s, et le coût principal est l'exécution du JavaScript, pas le CSS.
- **Score Lighthouse après correction** : pas mesuré. La charge de ce poste a dépassé 100 pendant la session, ce qui rend toute mesure sans valeur. À mesurer avec PageSpeed sur `www.pilotme.org` une fois le code en ligne.

### Lot C : guides de suivi-évaluation

**Pages** : un sommaire et trois guides, chacun en français et en anglais, pré-rendus. Le site passe de 8 à 16 pages pré-rendues, et le sitemap de 8 à 16 adresses.
- `/guides` et `/en/guides` ;
- `/guides/cadre-logique` et `/en/guides/logical-framework` ;
- `/guides/indicateurs-smart` et `/en/guides/smart-indicators` ;
- `/guides/rapport-bailleur` et `/en/guides/donor-report`.

**Contenu** (`src/pages/guides/`) :
- Méthode générale du suivi-évaluation : les quatre niveaux et les quatre colonnes du cadre logique, la logique « si… alors », les critères SMART, la fiche indicateur, les modes de calcul, les rubriques d'un rapport au bailleur, l'explication des écarts, une liste de contrôle.
- Aucun chiffre réel, aucun bailleur nommé, aucune citation, aucun client. Les exemples (un projet d'eau fictif dans douze villages) sont présentés comme fictifs, dans le texte et dans la légende de chaque tableau (contrôlé par un test).
- L'encadré « Dans Pilot M&E » de chaque guide ne décrit que des fonctions vérifiées dans le code : le cadre logique (quatre niveaux, arbre ou matrice, indicateurs reliés avec leur statut), les champs des indicateurs, le calcul du statut par rapport à la trajectoire et le badge de saisie en retard, le contenu du rapport PDF de projet et de programme. Les seuils de statut affichés sont lus dans le code (`SEUIL_VERT`, `SEUIL_AMBRE`), pas recopiés. Les rapports par e-mail programmés ne sont pas cités : la landing les annonce encore « Bientôt ».
- Fin de chaque guide : les deux autres guides, et un appel à l'essai (14 jours, sans carte bancaire, comme le dit la FAQ).
- Typographie : espaces insécables devant « : ; ? », dans les guillemets et devant « % » dans les guides. Le reste du site garde des espaces ordinaires, ce qui peut renvoyer un « ; » en début de ligne sur téléphone ; ce point n'est pas traité ici.

**Balises** : titre (60 caractères au plus) et description (160 au plus), contrôlés par un test sur toutes les pages publiques ; `og:type` « article » ; adresse canonique et `hreflang`. Pas de données structurées sur les guides : il faudrait une date de publication, qui n'existe pas encore.

**Liens** : nouvelle colonne « Guides » dans le pied de page de la landing ; fil d'Ariane sur chaque guide ; liens entre les guides.

**Validation** : les guides sont rédigés à partir de la pratique courante du suivi-évaluation et ne s'appuient sur la documentation d'aucun bailleur en particulier. Vous avez relu et validé leurs textes le 4 décembre 2026 (« Textes validés »).

### Vérifié
- Vitest complet (84 fichiers, 977 tests), types, lint, Prettier, build.
- Tests de bout en bout sur bureau (`accessibilite`, dont cinq pages de guides, et `landing`) : 20 réussis, 2 échecs sur un poste à plus de 100 de charge (délai dépassé sur le deck, bascule annuelle des tarifs). Relancés seuls, les deux passent (3 sur 3 et 1 sur 1).
- Dans l'aperçu du build :
  - `/` ne télécharge pas l'anglais ; `/en` le charge avant l'hydratation, en anglais, sans erreur ;
  - `/connexion` avec le choix anglais mémorisé : anglais après l'hydratation, fichier demandé dès le départ ; passage FR → EN sur la connexion ;
  - redirection de `/conditions-utilisation` vers `/en/terms` selon le choix ; adresse inconnue ;
  - guides en français et en anglais, sélecteur de langue, fil d'Ariane, navigation entre guides, pied de page ; sur téléphone (375 px), le tableau défile seul, la page ne déborde pas ;
  - aucune erreur dans la console.

### Vérifié en ligne (commit 7540cb2)
- Les 16 pages publiques répondent 200, chacune dans sa langue, avec son adresse canonique et ses liens `hreflang` ; `og:type` vaut « article » sur les trois guides. Le sitemap compte 16 adresses.
- `/` ne télécharge pas les textes anglais. `/en/guides/donor-report` les charge avant l'hydratation et s'affiche en anglais, sans erreur dans la console. `/guides/absent` affiche « Page introuvable » avec `noindex`.
- Performance mobile (PageSpeed encore refusé, quota du jour épuisé ; Lighthouse lancé depuis ce poste, redescendu à une charge normale) :
  - `/` : 72, 76, 80, soit une médiane de 76, contre 77 avant la correction. Pas d'effet mesurable sur le score : les 97 Ko en moins ne touchent pas ce qui pèse. Le temps de blocage reste entre 780 et 1 490 ms. Il vient de l'exécution du JavaScript (environ 2,5 s de processeur simulé), du calcul des styles et de la mise en page (1,6 s) et de tâches longues non attribuées (jusqu'à 680 ms), soit l'hydratation et les animations de la landing, pas le poids des fichiers.
  - `/guides/cadre-logique` : 96, 96, 97 (LCP 1,0 s, blocage 190 à 240 ms).

### Non vérifié
- Safari.
- La prise en compte par Google, qui demande la Search Console.

## 49. Temps de blocage de la landing : le contenu pré-rendu reste à sa place (4 décembre 2026)

Demande : « Oui, cherche » (trouver ce qui bloque le fil principal de la landing, dont la note Lighthouse mobile restait à 76 après le lot D).

### Ce qui bloquait
Trace du chargement, processeur ralenti 4 fois comme Lighthouse mobile :
- **Cause principale : React cachait les sections du pré-rendu.** L'entrée serveur par défaut de React Router écrit une page pré-rendue au fil de l'eau (`onShellReady`), et React sort du flux tout bloc Suspense de plus de 12 800 octets. Dans `index.html`, seul le hero était à sa place. Les sept sections suivantes et le pied de page étaient dans des `<div hidden>` en fin de page, et des scripts de React (`$RC`, `$RV`) les déplaçaient après le premier affichage, par lots espacés de 300 ms. Chaque lot était une tâche longue (insertion d'environ 75 Ko de HTML, styles, mise en page) comptée dans le temps de blocage.
- **Conséquence : sans JavaScript, ces sections restaient invisibles.** C'est vérifié sur le build du commit 7540cb2. La promesse « contenu complet et lisible sans JavaScript » (section 12) n'était donc plus tenue depuis le découpage des sections en `React.lazy`. Sur les autres pages, seuls les scripts de données de React Router étaient concernés, pas le contenu.
- Évaluation des modules : le premier `Intl.NumberFormat` d'une page coûte de 105 à 160 ms à 4x (chargement des données ICU). Les formats de nombres et la courbe de démonstration étaient calculés pour les deux langues au chargement des modules.
- Les sept sections s'hydrataient d'un seul bloc, dans une frontière Suspense commune.

### Ce qui est fait
1. `src/entry.server.tsx` : le pré-rendu attend tout le contenu (`onAllReady`) et `progressiveChunkSize` n'a plus de limite. Plus aucun bloc caché dans les 18 pages (il y en avait 11 sur `/` et 2 sur chacune des autres). Ce fichier ne sert qu'au build (`ssr: false`) : il n'y a pas de flux à préserver.
2. `src/lib/format.ts` et `src/components/landing/CourbeDemo.tsx` : les formats de nombres et la courbe sont créés à la première demande, pour la seule langue affichée.
3. `src/pages/landing/Landing.tsx` : une frontière Suspense par section. Chacune s'hydrate dès que son fichier arrive.
4. `e2e/aide.ts` : `ouvrir` attend aussi que chaque section soit hydratée. Les sections sont désormais affichées dès le chargement, donc avant leur hydratation. Un clic ou une touche reçus dans cet intervalle (0 à 300 ms après l'hydratation de la page sur ce poste) sont ignorés par React. Le test « la FAQ s'ouvre au clavier » tombait dans cet intervalle.

### Mesures
Elles viennent de ce poste, avec une charge entre 4 et 15, et restent donc bruitées.
- Trace à 4x : le temps de blocage après le premier affichage passe de 700-790 ms à 270-370 ms (deux traces de chaque côté). Le premier affichage ne bouge pas (environ 3,1 s dans la trace). Contrepartie : la première mise en page traite plus d'éléments, puisque toutes les sections sont là, mais elle ne retarde pas le premier affichage mesuré.
- Lighthouse mobile local, en alternance avec le build du commit 7540cb2 (six passes chacun) : médiane 76,5 avant (73 à 82), 83 après (72 à 91). Le temps de blocage médian par série passe de 820-1 290 ms à 565-710 ms.
- Une frontière par section, comparée au bloc unique (neuf passes chacun, en alternance) : médiane 82 contre 80, un écart qui reste dans le bruit. Elle est gardée pour l'interactivité section par section, sans régression mesurée.
- Le seuil de 90 n'est toujours pas atteint sur ce poste. Ce qui reste : l'hydratation (tâches de 60 à 160 ms à 4x), une nouvelle mise en page à l'arrivée des polices et l'entrée animée du hero.

### Vérifié
- Vitest complet (84 fichiers, 977 tests), types, lint, Prettier, build.
- Tests de bout en bout `landing` sur bureau et téléphone (375 px) : 18 sur 18. `accessibilite` et `deck` : 21 sur 21.
- Dans l'aperçu du build : les neuf sections hydratées sans erreur dans la console, FAQ ouverte au clic, courbe de démonstration en français.
- Sans JavaScript, `/` et `/en` affichent toutes leurs sections et le pied de page (avant : tous cachés).

### Vérifié en ligne (commit 2a10e40)
- `/`, `/en` et deux guides répondent 200, sans aucun bloc caché. Sans JavaScript, `/` et `/en` affichent toutes leurs sections et le pied de page.
- Les neuf sections de la landing s'hydratent de 0 à 320 ms après la page, sans erreur dans la console (trois chargements).
- Lighthouse mobile lancé depuis ce poste (PageSpeed refusé, quota du jour épuisé) :
  - avec une charge redescendue vers 3-4 : 74, 90, 88, soit une médiane de 88, contre 76 avant (72, 76, 80). Le temps de blocage descend à 387-448 ms sur les deux meilleures passes ;
  - pendant que d'autres applications occupaient le processeur (charge 6 à 13) : 76, 75, 68.
- Premier affichage et LCP : 1,4 à 1,6 s, CLS 0.

### PageSpeed Insights (5 décembre 2026)
- Relancé une fois le quota rétabli, sur `www.pilotme.org` en mobile (Moto G Power émulé, 4G lente, Lighthouse 13.6.0), après la vraie 404 (section 50) : **100** en performances, 100 en accessibilité, 100 en bonnes pratiques, 100 en SEO.
- Premier affichage et LCP 1,1 s, temps de blocage 0 ms, CLS 0.004, Speed Index 1,3 s.
- Une seule mesure, faite depuis les serveurs de Google : elle confirme le gain, sans remplacer la médiane de 88 mesurée depuis ce poste, plus lent. Pistes signalées sans effet sur la note : 53 Kio de JavaScript inutilisé, une animation non composée (celle de l'accueil), 150 ms de requêtes bloquant le rendu.

### Non vérifié
- Safari.

### Search Console (5 décembre 2026)
- Propriété « Domaine » `pilotme.org` créée par vous dans Google Search Console. Elle est validée par un enregistrement TXT `google-site-verification=…` ajouté par vous dans le DNS Vercel, que j'ai vu en ligne chez Vercel, Google et Cloudflare. **Cet enregistrement doit rester en place.**
- Sitemap `https://www.pilotme.org/sitemap.xml` envoyé et lu par Google le jour même : « Opération effectuée », 16 pages découvertes.
- Bing Webmaster Tools (5 décembre 2026) : site `pilotme.org` importé par vous depuis la Search Console, avec l'adresse qui y a le rôle d'administrateur. Sitemap `https://www.pilotme.org/sitemap.xml` soumis, en cours de traitement à la soumission. Bing couvre aussi Yahoo, DuckDuckGo, Ecosia et en partie Qwant.
- Petal Search, le moteur des téléphones Huawei (5 décembre 2026) : site déclaré par vous dans UniBox OpenWeb, son outil pour les webmasters, dans les catégories Tool service, Business et Education. Vérification par un CNAME `51394444b6.pilotme.org` → `webmaster.petalsearch.com`, ajouté par vous dans le DNS Vercel et visible en ligne chez Vercel, Google et Cloudflare. Site marqué « Verified », sitemap soumis. **À garder, comme le TXT de Google.**

## 50. Vraie réponse 404 pour les adresses inconnues (5 décembre 2026)

Demande : « Je tente le vrai statut 404 », l'option laissée en suspens à la section 47.

### Ce qui change
- `vercel.json` : `"framework": null`. Le projet est construit et servi par Vercel sans préréglage, avec la même commande (`npm run build`) et le même dossier (`build/client`), comme un site statique. Le préréglage React Router renvoyait l'accueil à toute adresse inconnue : c'est ce qui nous obligeait à le contourner.
- La dernière réécriture (`/(.*)` → `/404.html`) est retirée. Une adresse qui n'est ni un fichier, ni une page pré-rendue, ni une route de l'application (les réécritures vers `__spa-fallback.html`) reçoit `404.html` avec le statut 404. Le contenu ne change pas : page « Page introuvable », balise `noindex`.
- Le test de `pages-publiques.test.ts` exige maintenant `framework: null` et aucune réécriture pour une adresse inconnue. Les commentaires de `scripts/generer-404.mjs` et `scripts/apercu-build.mjs` suivent. L'aperçu local servait déjà 404 sans réécriture correspondante.

### Vérifié
- Vitest complet (84 fichiers, 977 tests), types, lint, Prettier, build.
- Aperçu local : les pages publiques, `/connexion`, `/app/…`, `/deck` et les fichiers techniques répondent 200 ; les adresses inconnues répondent 404.
- **Déploiement de prévisualisation Vercel** (branche `essai-vraie-404`, commit 4c5e710), consulté avec votre accord d'accès au compte Vercel :
  - les 16 pages publiques (avec ou sans barre finale), les quatre pages de connexion, `/app`, `/app/projets/x`, `/deck`, `robots.txt`, `sw.js`, le manifeste, les icônes et les modules répondent 200, chacun avec le bon titre ;
  - `/une-page-inexistante`, `/en/inconnue`, `/guides/absent`, `/application` et `/assets/absent.js` répondent **404** ;
  - dans un navigateur, `/guides/absent` affiche « Page introuvable », avec `noindex` et sans erreur de l'application ; les seules erreurs de la console viennent de la barre d'outils que Vercel injecte dans les prévisualisations, bloquée par la CSP ;
  - en-têtes inchangés : CSP, cache d'un an sur `/assets/`, `no-cache` sur `sw.js`, `noindex, nofollow` sur `/app`.
- `sitemap.xml` est absent de la prévisualisation : `VITE_SITE_URL` n'y est pas défini, et le sitemap n'est produit qu'avec lui. Cela ne vient pas de ce changement.

### Vérifié en ligne (commit fa20962)
- Sur `www.pilotme.org`, les 16 pages publiques, les quatre pages de connexion, `/app`, `/app/projets/x`, `/deck`, `sitemap.xml` (16 adresses), `robots.txt` (avec sa ligne Sitemap), `sw.js`, le manifeste, les icônes et les modules répondent 200.
- `/une-page-inexistante`, `/en/inconnue`, `/guides/absent`, `/application` et `/assets/absent.js` répondent **404**. Dans un navigateur, `/guides/absent` affiche « Page introuvable » avec `noindex`, sans erreur.
- L'accueil s'hydrate sans erreur dans la console. `pilotme.org` et l'adresse vercel.app redirigent toujours (308) vers `www.pilotme.org`.

## 51. Vérification anti-robot Turnstile activée sur le formulaire de contact (5 décembre 2026)

Demande : « Pour le point 2, comment procéder », puis la pose des clés par vous, guidée pas à pas.

### Ce qui était déjà en place
- Le code (composant `Turnstile.tsx`, contrôle serveur dans `submit-lead`), la CSP (`challenges.cloudflare.com` en script et en cadre) et la politique de confidentialité (Cloudflare Turnstile cité, en français et en anglais) prévoyaient Turnstile depuis le Lot 1. Aucun code n'a changé.
- Resend était déjà prêt, contrairement à ce que disaient encore mes notes : domaine `mail.pilotme.org` vérifié le 30 novembre, expéditeur `Pilot M&E <no-reply@mail.pilotme.org>`, SMTP de Resend branché dans Supabase Auth (une confirmation d'inscription et un exemple de rapport délivrés le 30 novembre à une autre adresse que celle du compte Resend).

### Ce que vous avez fait
- Cloudflare : widget « Pilot M&E - contact », mode Managed, sans pré-autorisation, noms de domaine `pilotme.org` et `www.pilotme.org`. Un doublon créé par erreur a été supprimé.
- Vercel : variable `VITE_TURNSTILE_SITE_KEY` de type Config (Vercel refuse le type Secret pour une variable `VITE_`, publiée dans le site), en Production et Preview, puis redéploiement.
- Supabase : secret `TURNSTILE_SECRET_KEY` dans Edge Functions > Secrets du projet Pilot M&E. Il avait d'abord été posé dans un autre projet de votre compte, où la fonction ne le voyait pas ; vous l'y avez retiré.

### Vérifié en ligne
- La clé de site publiée dans `www.pilotme.org` est celle du widget gardé. Au premier contact avec le formulaire, la vérification Cloudflare s'affiche en français au-dessus du bouton d'envoi ; en mode Managed elle se valide le plus souvent seule.
- Une demande avec un faux jeton reçoit **403 « CAPTCHA »**, sans ligne dans `leads` ni e-mail (21 h 11 UTC).
- Une vraie demande envoyée par vous depuis le site, coche validée, est acceptée (200), enregistrée, et sa notification est délivrée à l'adresse de contact par Resend (21 h 13 UTC).
- Avant la pose du secret dans le bon projet, deux demandes de ma part avec un faux jeton avaient été acceptées : c'est ce qui a révélé l'erreur de projet. Elles ont créé deux lignes et deux notifications d'essai.
- Les quatre demandes d'essai (vos deux, mes deux) ont été supprimées de `leads` avec votre accord ; la table est de nouveau vide. Les e-mails de notification restent dans votre boîte.

### Reste
- Les modèles d'e-mail de Supabase Auth (confirmation d'inscription, mot de passe oublié) sont ceux de Supabase, en anglais.
- Cloudflare devient un sous-traitant : son contrat de traitement des données s'ajoute à ceux de Supabase, Vercel et Resend (`PLACEHOLDERS.md`).

## 52. E-mails d'inscription et de mot de passe oublié en français (5 décembre 2026)

Demande : « Oui, prépare-les », sur ma proposition de remplacer les modèles anglais de Supabase Auth (« Confirm your email address »).

### Ce qui change
- Deux modèles dans `supabase/templates/` : `confirmation.html` (« Confirm signup ») et `recuperation.html` (« Reset password »). Ce sont les deux seuls e-mails d'Auth que l'application déclenche : `signUp` et `resend` (inscription), `resetPasswordForEmail` (mot de passe oublié). Les invitations passent par Resend depuis `invite-member`, avec leur propre texte ; aucun écran ne change l'adresse e-mail ni ne demande de réauthentification.
- Mise en page des e-mails déjà envoyés par l'application (rapport de suivi) : bandeau marine, bouton arrondi, lien de secours à copier, mention que le lien ne sert qu'une fois et expire.
- Français d'abord, puis un court paragraphe en anglais. La langue choisie dans l'application n'est connue que du navigateur (`pilot.langue`), pas de Supabase : un e-mail bilingue évite d'envoyer du français seul à une personne qui utilise l'anglais. Objets : « Confirmez votre adresse e-mail / Confirm your email address » et « Réinitialisez votre mot de passe / Reset your password ».
- Lien inchangé : `{{ .ConfirmationURL }}`, le même que le modèle d'origine, dont le parcours a été constaté en ligne le 30 novembre.
- Ni nom ni organisation dans le texte : n'importe qui peut s'inscrire avec l'adresse d'un tiers, et ce qu'il aurait saisi arriverait chez ce tiers.
- Les lettres accentuées sont écrites en entités HTML (`&#233;` pour « é ») : le fichier ne contient que des caractères ASCII. Un premier collage dans le tableau de bord, passé par le presse-papiers, avait transformé les accents en signes illisibles (« √© ») ; ainsi encodé, le modèle ne dépend plus de la façon dont il est copié.
- `supabase/config.toml` déclare ces modèles pour l'environnement local. En ligne, ils se posent dans le tableau de bord (Authentication > Emails > Templates).

### Vérifié
- Rendu des deux modèles dans Chrome, en largeur téléphone (390 px) et ordinateur (760 px), avec un lien d'exemple : texte lisible, bouton et lien de secours présents, aucune balise de modèle restante.

### Vérifié en ligne
- Les deux modèles ont été posés par vous dans le tableau de bord du projet Pilot M&E, avec leurs objets.
- Mot de passe oublié, demandé par vous sur `www.pilotme.org` pour votre propre compte (21 h 35 UTC) : e-mail délivré par Resend, expéditeur `Pilot M&E <no-reply@mail.pilotme.org>`, objet « Réinitialisez votre mot de passe / Reset your password », accents corrects, lien de type `recovery` vers `https://www.pilotme.org/reinitialiser-mot-de-passe`, présent dans le bouton, le lien de secours et le paragraphe anglais.

- Confirmation d'inscription : une première inscription avec une adresse qui avait déjà un compte confirmé (créé le 30 novembre) n'a rien envoyé. C'est le comportement de Supabase : il ne révèle pas qu'une adresse est inscrite, et l'écran « Vérifiez votre boîte mail » s'affiche quand même. Avec votre accord, ce compte et son organisation « Test », vide (aucun projet, abonnement, fichier ni historique), ont été supprimés, et l'absence de reste vérifiée table par table. Nouvelle inscription par vous (21 h 52 UTC) : compte créé avec son organisation d'essai, e-mail délivré, objet « Confirmez votre adresse e-mail / Confirm your email address », accents corrects, lien de type `signup` vers `https://www.pilotme.org/app`. Ouvert dans Gmail et cliqué par vous : adresse confirmée (21 h 53 UTC), arrivée connectée sur la liste des projets de l'organisation « TEST2 » (essai, 14 jours restants), visite guidée affichée.
- Le compte d'essai `bnurgences@gmail.com` et son organisation « TEST2 », restée vide, ont ensuite été supprimés à votre demande ; il n'en reste rien (compte, sessions, profil, rattachement, réglages, historique).

### Non vérifié
- Le rendu dans les autres applications de messagerie (Outlook, Apple Mail, téléphones) : l'e-mail de confirmation a seulement été ouvert dans Gmail.

## 53. Case anti-robot claire, aide pour une adresse déjà inscrite, rapport de suivi automatique « Disponible » (5 décembre 2026)

Demande : « Fais les 2 petites améliorations et passe en "Disponible" sur le rapport automatique / Puis si tout est OK, MAJ le github ».

### Case Turnstile en thème clair
- `src/components/landing/Turnstile.tsx` passe `theme: "light"` au widget. Sans cette option, la case suit le réglage du système : sur un appareil en mode sombre, elle s'affichait en noir sur le formulaire blanc. Le site n'a pas de thème sombre.
- Ne se vérifie pas en local : la clé de site de production n'accepte que `pilotme.org` et `www.pilotme.org`.

### Adresse déjà inscrite
- Écran « Vérifiez votre boîte mail » (`src/pages/auth/Inscription.tsx`) : une ligne de plus, « Vous avez déjà un compte actif avec cette adresse ? Aucun e-mail ne vous sera envoyé : connectez-vous, ou demandez un nouveau mot de passe. », avec le lien « Mot de passe oublié ? » vers `/mot-de-passe-oublie` (le lien « Se connecter » existait déjà). Traduite en anglais.
- C'est le cas rencontré en section 52 : Supabase n'envoie rien pour une adresse déjà confirmée et ne le dit pas, pour ne pas révéler qui est inscrit. Le texte reste vrai dans les deux cas et ne révèle rien non plus : il s'affiche à tout le monde.

### Rapport de suivi automatique : « Disponible »
- Décision prise par vous, alors que la règle était de n'afficher « Disponible » qu'une fois la fonction livrée **et** jouée en réel. Ce qui a été joué : l'exemple de rapport, envoyé depuis le site en ligne le 27 novembre (adresse du compte Resend) puis le 30 novembre à une autre adresse, depuis `mail.pilotme.org` (section 51) ; la chaîne `pg_cron` → `pg_net` → fonction, qui passe toutes les heures (48 passages réussis sur les 48 dernières heures, réponse 200, constaté le 5 décembre vers 22 h 30 UTC en lecture sur la base). L'envoi programmé et l'exemple passent par le même code : même composition du message (`composerRapport`) et même fonction d'envoi (`envoyer`, `supabase/functions/_shared/rapports.ts`) ; seuls le destinataire, la cadence et la clé d'idempotence changent. La réservation des envois dus est couverte par 53 assertions pgTAP (section 29).
- **Ce qui n'a pas encore été vu** : un vrai envoi programmé reçu par un abonné. Aucun membre n'est abonné aujourd'hui (table `rapports_abonnes` vide), donc aucun passage n'a encore eu d'envoi à faire.
- Landing : l'élément quitte le bloc « Bientôt » (supprimé, il n'en restait aucun autre) pour la liste « Disponible » : « Rapport de suivi automatique par e-mail, hebdomadaire ou mensuel ». Dans les tarifs, il quitte la colonne Pro, où il était marqué « Bientôt », pour « Inclus dans tous les plans » : la base l'ouvre à toute organisation en essai en cours ou abonnée, pas au seul plan Pro. Le seul « Bientôt » restant sur la landing est le badge du programme pilote, voulu.
- Présentation `/deck` : diapositive 3 (cycle complet), le rapport par e-mail rejoint « Rendre compte » ; diapositive 7, il perd sa mention « Bientôt ». La note de bas de page devient « Tout ce qui figure ici fonctionne aujourd'hui dans l'application. »

### Vérifié
- Types, lint, Prettier ; 978 tests Vitest (dont un nouveau sur l'écran « Vérifiez votre boîte mail », et ceux de la landing réécrits : plus de « Bientôt » dans la solution ni dans les tarifs, le rapport dans « Inclus dans tous les plans ») ; construction, pages française et anglaise pré-rendues avec les nouveaux textes.
- Aperçu local de la construction : bloc « Disponible » et encadré « Inclus dans tous les plans » affichés ; diapositives 3 et 7 sans « Bientôt » ; aucune erreur dans la console.

### Vérifié en ligne (commit 58af211, déploiement Vercel prêt)
- `www.pilotme.org` et `/en` : le rapport figure dans « Disponible » et dans « Inclus dans tous les plans » (« Automatic monitoring report by e-mail » en anglais) ; le seul « Bientôt » / « Coming soon » restant est le badge du programme pilote.
- `/deck`, diapositives 3 et 7 : « Rapport de suivi par e-mail », sans « Bientôt » ; aucune erreur dans la console.
- Case Turnstile du formulaire de contact, navigateur réglé en mode sombre : fond clair, texte foncé (« Vérifiez que vous êtes humain. »). Le curseur a seulement été placé dans un champ pour l'afficher : rien saisi, case non cochée, aucune demande envoyée.
- Non vu en ligne : la nouvelle ligne de l'écran « Vérifiez votre boîte mail ». Il aurait fallu créer un compte ; elle est couverte par un test.

## 54. Paiement en ligne par Bictorys à la place de Stripe (7 décembre 2026)

Demandes : « Arrêtons avec Stripe et voyons la possibilité avec Bictorys », puis « Construire maintenant ».

### Pourquoi Stripe s'arrête
- Le compte Stripe de BPrestations est un compte France. Pour passer en mode réel, Stripe demande une adresse en France (pays verrouillé dans le formulaire). L'entreprise et son représentant sont au Sénégal ; on ne donne pas d'informations fausses à Stripe. L'activation n'a pas été soumise.
- **Problème trouvé en préparant le passage en réel** : les secrets de **test** de Stripe (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) étaient posés sur le projet Supabase de production. Toute personne qui s'inscrit est administratrice de sa propre organisation : elle pouvait voir « Payer en ligne » et la carte de test 4242. Le webhook ne contrôlait pas `livemode` : un abonnement payé avec cette carte aurait passé son organisation en Starter ou Pro sans rien payer. **Personne ne l'a fait** : tables `abonnements` et `evenements_stripe` vides (vérifié le 7 décembre). Le 7 décembre, le webhook répondait encore `SIGNATURE_INVALIDE`, donc ses secrets étaient toujours posés.
- **À faire de votre côté** : dans Supabase (projet Pilot M&E), supprimer les secrets `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` et les quatre `STRIPE_PRICE_…`, puis les trois fonctions `stripe-checkout`, `stripe-portal` et `stripe-webhook`. Dans Stripe, on peut désactiver le point d'entrée des événements en mode test.
- **Fait par vous le 7 décembre, vérifié** : les trois fonctions répondent « Requested function was not found » (404) et ne figurent plus dans la liste des fonctions du projet ; restent `submit-lead`, `invite-member` et `rapports-programmes`. Tables `abonnements` et `evenements_stripe` toujours vides, aucune organisation en Starter ou Pro. Le site en ligne interroge encore `stripe-checkout` : l'échec vaut « paiement non disponible », il n'affiche donc plus rien du paiement en ligne (cas couvert par les tests). La liste des secrets n'est pas lisible de mon côté : leur suppression est celle que vous avez faite.
- Dans le dépôt, les trois fonctions, `supabase/functions/_shared/stripe.ts` et leurs tests sont retirés. Le code reste dans l'historique git (commit d24e4ca). Les tables `abonnements` et `evenements_stripe` restent, vides : plus rien ne les écrit, et la migration du Lot 3f et son test pgTAP restent valables. `adresseApp` passe dans `_shared/commun.ts`.

### Ce que Bictorys offre (documentation lue le 7 décembre 2026)
- Sources : docs.bictorys.com (`llms.txt`, création d'un paiement, page de paiement, abonnements, notifications, environnements) et le code de l'extension WooCommerce de Bictorys (version 1.0.10).
- API sur `https://api.bictorys.com` (réel) ou `https://api.test.bictorys.com` (test). En-tête `X-API-Key` avec la clé **secrète**.
- `POST /pay/v1/charges` sans moyen de paiement renvoie `link`, la page de Bictorys où le client choisit Mobile Money (Wave, Orange Money…) ou carte. Notre référence (`merchantReference`) revient dans la notification. Les montants sont en unités de la devise.
- Mode test avec cartes de test. Mobile Money se teste par un simulateur à QR code, sans numéro de test.
- **Pas de prélèvement automatique.** Les « abonnements » de Bictorys envoient un lien à payer à chaque échéance. Aucun événement de renouvellement n'est documenté.
- **Notification sans signature** : un en-tête `X-Secret-Key` égal au secret choisi dans le tableau de bord.
- L'argent arrive sur un solde Bictorys, d'où on le reverse vers Mobile Money. Le virement bancaire n'est pas mentionné.
- **Inconnus, à demander à Bictorys** :
  - les commissions (leurs pages de tarifs ne se lisent pas sans navigateur) ;
  - l'ouverture d'un compte par une entreprise individuelle, et les documents demandés ;
  - les cartes étrangères ;
  - le versement sur un compte bancaire et son délai.

### Ce qui est construit : un paiement par période
- **Principe.** L'administrateur paie d'avance 1 mois ou 1 an de Starter ou de Pro, sur la page de Bictorys. À la confirmation, l'organisation passe au plan payé jusqu'à la fin de la période. Payer le même plan avant l'échéance prolonge la période en cours. À l'échéance, sans nouveau paiement, l'organisation passe en lecture seule, comme à la fin d'un essai : rien n'est supprimé. Pour changer de plan pendant une période payée, il faut écrire à l'équipe (erreur `CHANGEMENT_PLAN`). Un plan enterprise ne se paie pas en ligne.
- **Prix** en FCFA, fixés par le serveur (`PRIX_XOF`, `supabase/functions/_shared/bictorys.ts`) : Starter 16 400 F CFA par mois ou 157 450 par an ; Pro 32 800 par mois ou 354 200 par an. Ce sont les prix en euros de la section Tarifs à la parité fixe de 655,957, arrondis aux 50 F CFA ; un test vérifie qu'ils restent alignés.
- **Fonction `bictorys-paiement`** (administrateur connecté) :
  - `etat` dit si le paiement en ligne est disponible ;
  - `payer` enregistre le paiement en attente avec son montant, puis crée le paiement chez Bictorys, avec notre identifiant comme référence et les retours `/app/parametres?paiement=succes` et `?paiement=echec`, construits sur `APP_URL`. Elle ne redirige que vers une adresse `https://…bictorys.com`.
- **Fonction `bictorys-webhook`**, dans cet ordre :
  1. elle vérifie le secret `X-Secret-Key` (comparaison en temps constant) ;
  2. elle **redemande la transaction** à Bictorys (`GET /pay/v1/transactions/{id}`) ; c'est cette réponse qui fait foi, pour le statut comme pour le montant ;
  3. elle applique le résultat.
  
  Seul « succeeded » (ou l'équivalent français) vaut paiement. « authorized » reste en cours. Si la vérification échoue, la fonction répond 502, pour que Bictorys renvoie la notification.
- **Mode test réservé.** En mode test, le paiement en ligne n'est proposé qu'aux organisations listées dans `BICTORYS_ORGS_TEST`. C'est la leçon du problème Stripe : aucun inscrit ne peut payer avec une carte de test. Les clés de Bictorys ne disent pas leur mode : il est explicite (`BICTORYS_MODE`, `test` ou `live`) et décide de l'adresse de l'API.
- **Base** (migration `20261207100000_bictorys_paiements.sql`) :
  - tables `paiements`, lue par les administrateurs, sans les identifiants Bictorys, et `acces_payes`, la période en cours, lue par tous les membres ;
  - `bictorys_appliquer_paiement()`, réservée à la clé de service. Elle refuse un autre montant ou une autre devise, n'applique pas deux fois un même paiement et n'utilise une transaction que pour un seul paiement ;
  - `bictorys_expirer_acces()`, appelée par `pg_cron` tous les quarts d'heure. Elle ne touche une organisation que si son plan est encore celui qui a été payé : un plan changé à la main n'est pas remis en lecture seule. Sa fin d'essai prend la date d'échéance.
- **Écrans** :
  - Paramètres, carte « Paiement en ligne » (administrateurs seulement, absente tant que le serveur ne confirme pas) : prix, durée 1 mois ou 1 an, payer ou prolonger, fin de la période, derniers paiements, attente de la confirmation au retour ;
  - carte « Plan » : « Plan payé jusqu'au … » ;
  - nouveau bandeau d'échéance à J-7 pour tous les membres, avec « Prolonger » pour un administrateur ;
  - le bandeau de fin d'essai dit « Votre période payée (Starter) est terminée » au lieu de « Votre essai est terminé ».
- **Construction** : le build échoue si une variable `VITE_…BICTORYS…` existe (`scripts/verifier-env.mjs`), car les clés de Bictorys n'ont pas de préfixe reconnaissable.

### Non fait, et hypothèses à vérifier au premier paiement de test
- **Pas de rappel par e-mail avant l'échéance** : seul le bandeau dans l'application prévient.
- **Rien n'a été essayé contre l'API de Bictorys** (pas encore de compte). À confirmer au premier paiement de test :
  - la création du paiement (réponse 2xx avec `link` chez bictorys.com) ;
  - la forme de la notification (à plat ou sous `data`) et son statut « succeeded » ;
  - le fait que l'`id` reçu soit bien celui qu'accepte `GET /pay/v1/transactions/{id}` ;
  - le montant en unités.
- **Rien n'est déployé ni commité** : migration non appliquée, fonctions non déployées.
- **Les textes publics n'ont pas changé.** Tarifs et conditions d'utilisation (article 5) disent encore que le paiement se fait par virement et qu'il n'existe pas de paiement en ligne par carte. C'est vrai tant que Bictorys est en mode test, réservé à nos organisations. Au passage en réel, il faudra changer ces textes et citer Bictorys dans la politique de confidentialité, comme prestataire de paiement.

### Mise en service (par vous, aucune clé dans la conversation)
1. Ouvrir le compte Bictorys (register.bictorys.com) et obtenir les réponses aux questions ci-dessus.
2. Me demander d'appliquer la migration et de déployer `bictorys-paiement` et `bictorys-webhook`.
3. Dans le tableau de bord Bictorys, en mode test :
   - créer les clés ;
   - déclarer le point d'entrée `https://rdhjfdfbtopkgamaifda.supabase.co/functions/v1/bictorys-webhook`, avec un secret d'au moins 16 caractères.
4. Dans Supabase, poser ces secrets : `BICTORYS_SECRET_KEY`, `BICTORYS_MODE` = `test`, `BICTORYS_WEBHOOK_SECRET` (le même secret) et `BICTORYS_ORGS_TEST` (l'identifiant de l'organisation qui fera le test). `APP_URL` est déjà posé.
5. Faire un paiement de test avec la carte 2303 7799 9900 0275, puis vérifier ensemble le plan, la période et les journaux.
6. Pour le réel : clés live, `BICTORYS_MODE` = `live`, point d'entrée en mode Live, et changement des textes publics.

### Vérifié
- 62 assertions pgTAP nouvelles (`20_bictorys_paiements`), 972 en tout ;
- 961 tests Vitest, dont 35 sur les deux fonctions avec une fausse API Bictorys, et les écrans réécrits ;
- types, lint, Prettier, construction.
- Non vus : les écrans dans un navigateur, faute de session d'administrateur ; ils sont couverts par les tests.
