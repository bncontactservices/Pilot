// Logique des deux Edge Functions de paiement (DECISIONS §54) : bictorys-paiement (état du paiement en ligne, début d'un
// paiement) et bictorys-webhook (confirmation d'un paiement par Bictorys). Ce fichier ne dépend ni de Deno ni de
// supabase-js : la base, le réseau, les variables et l'heure arrivent par `Deps`, ce qui permet de tout tester
// (src/lib/paiement.test.ts) avec une fausse API Bictorys. Les fichiers index.ts des fonctions ne font que le branchement.
//
// Garde-fous :
//   - Le paiement en ligne n'est « disponible » que si la clé, le mode et l'adresse de l'application sont configurés ; en
//     mode test, seulement pour les organisations listées dans BICTORYS_ORGS_TEST. Sinon l'application n'en montre rien.
//   - Seul un administrateur paie. Le montant vient du serveur (PRIX_XOF), jamais du navigateur, et il est enregistré avant
//     d'aller chez Bictorys : un paiement confirmé pour un autre montant n'active rien.
//   - Une notification n'est crue que si elle porte le secret (X-Secret-Key), ET si Bictorys confirme la transaction quand
//     on la lui redemande. Les redirections ne reposent que sur APP_URL (jamais sur la requête).

import {
  appelerBictorys,
  configBictorys,
  DEVISE,
  ErreurBictorys,
  estUrlBictorys,
  issueDuStatut,
  lireTransaction,
  PERIODICITES,
  type Periodicite,
  PLANS,
  type Plan,
  PRIX_XOF,
  proposeA,
  secretNotifications,
} from "./bictorys.ts";
import { adresseApp, egalesEnTempsConstant, type Env, type Fetch } from "./commun.ts";
import { entetesCors } from "./cors.ts";

export type Membre = { orgId: string; role: string; orgNom: string; plan: string };
export type AccesPaye = { plan: Plan; periodicite: Periodicite; periodeFin: string; expire: boolean };
export type NouveauPaiement = {
  orgId: string;
  plan: Plan;
  periodicite: Periodicite;
  montant: number;
  devise: string;
  mode: "test" | "live";
  userId: string;
};
export type Confirmation = {
  paiementId: string;
  transactionId: string;
  reussi: boolean;
  montant: number | null;
  devise: string | null;
};

/** Ce que les fonctions demandent à la base ; l'implémentation (supabase-js) est dans _shared/base.ts. */
export type Base = {
  utilisateur(jwt: string): Promise<{ id: string; email: string | null } | null>;
  membre(userId: string): Promise<Membre | null>;
  acces(orgId: string): Promise<AccesPaye | null>;
  /** Enregistre un paiement en attente ; renvoie son identifiant, qui sert de référence chez Bictorys. */
  creerPaiement(paiement: NouveauPaiement): Promise<string>;
  lierCharge(paiementId: string, chargeId: string): Promise<void>;
  /** bictorys_appliquer_paiement : applique | deja_traite | echoue | paiement_inconnu | transaction_deja_utilisee | montant_different */
  appliquer(confirmation: Confirmation): Promise<string>;
};

export type Deps = {
  env: Env;
  fetch: Fetch;
  base: Base;
  maintenant: () => number;
  /** Journal des erreurs : jamais de clé, de secret ni de donnée personnelle dans ce qu'on lui passe. */
  journal: (...elements: unknown[]) => void;
};

/** Réponse JSON ; `cors` vient de entetesCors (_shared/cors.ts), et reste vide pour le webhook, qu'aucun navigateur n'appelle. */
function repondreAvec(statut: number, corps: Record<string, unknown>, cors: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(corps), {
    status: statut,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

type Authentification =
  { ok: true; userId: string; email: string | null; membre: Membre } | { ok: false; reponse: Response };

/** L'appelant doit être un utilisateur connecté, administrateur de son organisation. */
async function authentifierAdmin(requete: Request, deps: Deps): Promise<Authentification> {
  const cors = entetesCors(requete, deps.env);
  const repondre = (statut: number, corps: Record<string, unknown>) => repondreAvec(statut, corps, cors);
  const jwt = requete.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!jwt) return { ok: false, reponse: repondre(401, { erreur: "NON_AUTHENTIFIE" }) };
  try {
    const utilisateur = await deps.base.utilisateur(jwt);
    if (!utilisateur) return { ok: false, reponse: repondre(401, { erreur: "NON_AUTHENTIFIE" }) };
    const membre = await deps.base.membre(utilisateur.id);
    // Une panne de base ne doit jamais passer pour un refus de droits : elle lève, et on répond 500 plus bas.
    if (!membre || membre.role !== "admin") return { ok: false, reponse: repondre(403, { erreur: "ACCES_REFUSE" }) };
    return { ok: true, userId: utilisateur.id, email: utilisateur.email, membre };
  } catch (erreur) {
    deps.journal("paiement:authentification", String(erreur));
    return { ok: false, reponse: repondre(500, { erreur: "PAIEMENT_INDISPONIBLE" }) };
  }
}

const decrireErreur = (erreur: unknown) =>
  erreur instanceof ErreurBictorys ? `${erreur.statut} ${erreur.code}` : String(erreur);

// bictorys-paiement ----------------------------------------------------------------------------------------------

export type PlanProposable = { plan: Plan; periodicite: Periodicite; montant: number; devise: string };

export const plansProposables = (): PlanProposable[] =>
  PLANS.flatMap((plan) =>
    PERIODICITES.map((periodicite) => ({ plan, periodicite, montant: PRIX_XOF[plan][periodicite], devise: DEVISE })),
  );

export async function traiterPaiement(requete: Request, deps: Deps): Promise<Response> {
  const cors = entetesCors(requete, deps.env);
  const repondre = (statut: number, corps: Record<string, unknown>) => repondreAvec(statut, corps, cors);
  if (requete.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (requete.method !== "POST") return repondre(405, { erreur: "METHODE_NON_AUTORISEE" });
  const auth = await authentifierAdmin(requete, deps);
  if (!auth.ok) return auth.reponse;

  let corps: { action?: unknown; plan?: unknown; periodicite?: unknown };
  try {
    corps = await requete.json();
  } catch {
    return repondre(400, { erreur: "REQUETE_INVALIDE" });
  }

  const config = configBictorys(deps.env);
  const app = adresseApp(deps.env);
  const { membre } = auth;
  const configure = config !== null && app !== null && proposeA(config, membre.orgId);

  if (corps.action === "etat") {
    if (!configure) return repondre(200, { disponible: false });
    return repondre(200, { disponible: true, mode: config.mode, plans: plansProposables() });
  }

  if (corps.action !== "payer") return repondre(400, { erreur: "REQUETE_INVALIDE" });
  const plan = (PLANS as readonly unknown[]).includes(corps.plan) ? (corps.plan as Plan) : null;
  const periodicite = (PERIODICITES as readonly unknown[]).includes(corps.periodicite)
    ? (corps.periodicite as Periodicite)
    : null;
  if (!plan || !periodicite) return repondre(400, { erreur: "REQUETE_INVALIDE" });
  if (!configure) return repondre(503, { erreur: "PAIEMENT_NON_CONFIGURE" });
  // Un plan activé à la main (enterprise) ne se remplace pas par un paiement en ligne.
  if (membre.plan === "enterprise") return repondre(409, { erreur: "PLAN_ENTERPRISE" });

  try {
    // Pendant une période payée, on la prolonge avec le même plan ; changer de plan passe par l'équipe.
    const acces = await deps.base.acces(membre.orgId);
    if (acces && !acces.expire && Date.parse(acces.periodeFin) > deps.maintenant() && acces.plan !== plan) {
      return repondre(409, { erreur: "CHANGEMENT_PLAN" });
    }
    const montant = PRIX_XOF[plan][periodicite];
    const id = await deps.base.creerPaiement({
      orgId: membre.orgId,
      plan,
      periodicite,
      montant,
      devise: DEVISE,
      mode: config.mode,
      userId: auth.userId,
    });
    const charge = await appelerBictorys<{ link?: unknown; chargeId?: unknown }>(
      deps.fetch,
      config,
      "POST",
      "/pay/v1/charges",
      {
        amount: montant,
        currency: DEVISE,
        merchantReference: id,
        paymentReference: id,
        successRedirectUrl: `${app}/app/parametres?paiement=succes`,
        errorRedirectUrl: `${app}/app/parametres?paiement=echec`,
      },
    );
    if (!estUrlBictorys(charge.link)) throw new Error("Adresse de paiement inattendue");
    if (typeof charge.chargeId === "string" && charge.chargeId.length > 0 && charge.chargeId.length <= 200) {
      // Sert seulement au suivi : la confirmation retrouve le paiement par sa référence.
      await deps.base.lierCharge(id, charge.chargeId).catch((erreur) => deps.journal("paiement:lier", String(erreur)));
    }
    return repondre(200, { url: charge.link });
  } catch (erreur) {
    deps.journal("paiement:payer", decrireErreur(erreur));
    return repondre(502, { erreur: "PAIEMENT_INDISPONIBLE" });
  }
}

// bictorys-webhook -----------------------------------------------------------------------------------------------

export async function traiterWebhook(requete: Request, deps: Deps): Promise<Response> {
  // Appelé par Bictorys, jamais par un navigateur : aucun en-tête CORS.
  const repondre = (statut: number, corps: Record<string, unknown>) => repondreAvec(statut, corps);
  if (requete.method !== "POST") return repondre(405, { erreur: "METHODE_NON_AUTORISEE" });
  const secret = secretNotifications(deps.env);
  const config = configBictorys(deps.env);
  if (!secret || !config) return repondre(503, { erreur: "PAIEMENT_NON_CONFIGURE" });
  if (!egalesEnTempsConstant(requete.headers.get("X-Secret-Key") ?? "", secret)) {
    return repondre(401, { erreur: "SECRET_INVALIDE" });
  }

  let corps: unknown;
  try {
    corps = JSON.parse(await requete.text());
  } catch {
    return repondre(400, { erreur: "REQUETE_INVALIDE" });
  }
  // Une notification qui ne nous concerne pas (sans notre référence, par exemple un lien de paiement créé à la main dans
  // le tableau de bord) est acquittée : Bictorys n'a pas à la renvoyer.
  const ignorer = (raison: string) => repondre(200, { recu: true, traite: false, raison });
  const notification = lireTransaction(corps);
  if (!notification) {
    deps.journal("webhook:illisible");
    return ignorer("notification_illisible");
  }
  if (!notification.reference) return ignorer("reference_absente");
  if (issueDuStatut(notification.statut) === "en_cours") return ignorer("en_cours");

  // Le secret seul ne suffit pas : on redemande la transaction à Bictorys, et c'est sa réponse qui fait foi.
  let verifiee;
  try {
    const brut = await appelerBictorys(
      deps.fetch,
      config,
      "GET",
      `/pay/v1/transactions/${encodeURIComponent(notification.id)}`,
    );
    verifiee = lireTransaction(brut);
  } catch (erreur) {
    // Bictorys renverra la notification : le paiement n'est pas perdu.
    deps.journal("webhook:verification", decrireErreur(erreur));
    return repondre(502, { erreur: "VERIFICATION_IMPOSSIBLE" });
  }
  if (!verifiee || verifiee.id !== notification.id) {
    deps.journal("webhook:transaction_differente");
    return ignorer("transaction_differente");
  }
  if (verifiee.reference && verifiee.reference !== notification.reference) {
    deps.journal("webhook:reference_differente");
    return ignorer("reference_differente");
  }
  const issue = issueDuStatut(verifiee.statut);
  if (issue === "en_cours") return ignorer("en_cours");

  const montant = verifiee.montant ?? notification.montant;
  try {
    const resultat = await deps.base.appliquer({
      paiementId: notification.reference,
      transactionId: verifiee.id,
      reussi: issue === "reussi",
      montant: montant !== null && Number.isInteger(montant) ? montant : null,
      devise: verifiee.devise ?? notification.devise,
    });
    // Trace sans donnée personnelle ni secret : de quoi suivre un paiement dans les journaux.
    deps.journal("webhook:paiement", issue, resultat);
    return repondre(200, { recu: true, traite: true, resultat });
  } catch (erreur) {
    // Une panne de base : on répond 500 pour que Bictorys renvoie la notification.
    deps.journal("webhook:application", String(erreur));
    return repondre(500, { erreur: "TRAITEMENT_IMPOSSIBLE" });
  }
}
