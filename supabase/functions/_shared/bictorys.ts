// Bictorys : configuration, prix, appels à l'API et lecture des notifications (DECISIONS §54). Aucune dépendance et aucun
// accès à Deno : tout est testé avec vitest (src/lib/bictorys.test.ts).
//
// Ce que la documentation de Bictorys (docs.bictorys.com) et son extension WooCommerce établissent :
//   - API : https://api.bictorys.com (réel) ou https://api.test.bictorys.com (test), en-tête X-API-Key avec la clé SECRÈTE.
//   - POST /pay/v1/charges sans moyen de paiement : renvoie `link`, la page de paiement où le client choisit Wave, Orange
//     Money, carte… ; `merchantReference` revient dans la notification ; montants en unités (FCFA, pas de centimes).
//   - Notification : en-tête X-Secret-Key égal au secret choisi dans le tableau de bord, corps à plat (id, status, amount,
//     currency, merchantReference, paymentReference…). Pas de signature : on revérifie chaque transaction par
//     GET /pay/v1/transactions/{id} avant d'activer quoi que ce soit.

import type { Env, Fetch } from "./commun.ts";

export const PLANS = ["starter", "pro"] as const;
export type Plan = (typeof PLANS)[number];
export const PERIODICITES = ["mensuelle", "annuelle"] as const;
export type Periodicite = (typeof PERIODICITES)[number];

/**
 * Prix en FCFA : les prix en euros de la section Tarifs (src/lib/constants.ts) à la parité fixe de 655,957 FCFA, arrondis
 * aux 50 FCFA. Un test vérifie qu'ils restent alignés sur les euros.
 */
export const DEVISE = "XOF";
export const PRIX_XOF: Record<Plan, Record<Periodicite, number>> = {
  starter: { mensuelle: 16_400, annuelle: 157_450 },
  pro: { mensuelle: 32_800, annuelle: 354_200 },
};

export type ConfigBictorys = {
  cle: string;
  mode: "test" | "live";
  hote: string;
  /** En mode test, seules ces organisations voient le paiement en ligne : personne d'autre ne paie avec une carte de test. */
  orgsTest: string[];
};

const MOTIF_CLE = /^[A-Za-z0-9_.-]{16,200}$/;
const MOTIF_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const estUuid = (valeur: unknown): valeur is string => typeof valeur === "string" && MOTIF_UUID.test(valeur);

/**
 * Bictorys n'est configuré que si la clé secrète et le mode (test ou live) sont posés. Les clés de Bictorys ne disent pas
 * leur mode : il est donc explicite (BICTORYS_MODE), et décide de l'adresse de l'API.
 */
export function configBictorys(env: Env): ConfigBictorys | null {
  const cle = env("BICTORYS_SECRET_KEY")?.trim();
  const mode = env("BICTORYS_MODE")?.trim();
  if (!cle || !MOTIF_CLE.test(cle)) return null;
  if (mode !== "test" && mode !== "live") return null;
  const orgsTest = (env("BICTORYS_ORGS_TEST") ?? "")
    .split(",")
    .map((o) => o.trim().toLowerCase())
    .filter(estUuid);
  return { cle, mode, hote: mode === "live" ? "https://api.bictorys.com" : "https://api.test.bictorys.com", orgsTest };
}

/** Le paiement en ligne est-il proposé à cette organisation ? En mode test, seulement aux organisations désignées. */
export const proposeA = (config: ConfigBictorys, orgId: string): boolean =>
  config.mode === "live" || config.orgsTest.includes(orgId.toLowerCase());

/** Secret des notifications, choisi dans le tableau de bord de Bictorys : au moins 16 caractères. */
export function secretNotifications(env: Env): string | null {
  const valeur = env("BICTORYS_WEBHOOK_SECRET")?.trim();
  return valeur && valeur.length >= 16 && valeur.length <= 500 ? valeur : null;
}

export class ErreurBictorys extends Error {
  constructor(
    readonly statut: number,
    readonly code: string,
  ) {
    super(`Bictorys ${statut} ${code}`);
  }
}

/** Appel à l'API de Bictorys. Le message d'erreur ne contient jamais la clé. */
export async function appelerBictorys<T = Record<string, unknown>>(
  f: Fetch,
  config: ConfigBictorys,
  methode: "GET" | "POST",
  chemin: string,
  corps?: Record<string, unknown>,
): Promise<T> {
  const reponse = await f(`${config.hote}${chemin}`, {
    method: methode,
    headers: {
      "X-API-Key": config.cle,
      Accept: "application/json",
      ...(corps ? { "Content-Type": "application/json" } : {}),
    },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const texte = await reponse.text();
  let donnees: unknown = null;
  try {
    donnees = texte ? JSON.parse(texte) : null;
  } catch {
    donnees = null;
  }
  if (!reponse.ok) {
    const o = donnees as { code?: unknown; errorCode?: unknown; error?: unknown } | null;
    const code = [o?.code, o?.errorCode, o?.error].find((v) => typeof v === "string") as string | undefined;
    throw new ErreurBictorys(reponse.status, (code ?? "inconnue").slice(0, 80));
  }
  return (donnees ?? {}) as T;
}

/** La page de paiement doit être chez Bictorys, en https : on n'y redirige jamais ailleurs. */
export function estUrlBictorys(valeur: unknown): valeur is string {
  if (typeof valeur !== "string") return false;
  try {
    const url = new URL(valeur);
    return url.protocol === "https:" && (url.hostname === "bictorys.com" || url.hostname.endsWith(".bictorys.com"));
  } catch {
    return false;
  }
}

// Statuts --------------------------------------------------------------------------------------------------------

export type IssuePaiement = "reussi" | "echoue" | "en_cours";

/**
 * Statut d'une transaction. La documentation en donne deux jeux : anglais (succeeded, failed, cancelled, pending,
 * processing, reversed, authorized) et français (succès, échoué, expiré, initié, en attente). « authorized » (une carte
 * autorisée mais pas encore débitée) n'est PAS un paiement : il reste « en cours ». Un statut inconnu aussi.
 */
export function issueDuStatut(statut: unknown): IssuePaiement {
  if (typeof statut !== "string") return "en_cours";
  const s = statut.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  if (["succeeded", "successful", "success", "succes", "reussi"].includes(s)) return "reussi";
  if (["failed", "cancelled", "canceled", "reversed", "expired", "echoue", "expire", "annule"].includes(s))
    return "echoue";
  return "en_cours";
}

// Transactions et notifications ------------------------------------------------------------------------------------

export type Transaction = {
  id: string;
  /** Notre identifiant de paiement (merchantReference, ou paymentReference à défaut). */
  reference: string | null;
  statut: unknown;
  montant: number | null;
  devise: string | null;
};

const texte = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const nombre = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
};

/** Lit une transaction, telle que la renvoient l'API ou une notification (à plat, ou sous `data`). */
export function lireTransaction(brut: unknown): Transaction | null {
  if (!brut || typeof brut !== "object") return null;
  const racine = brut as Record<string, unknown>;
  const o = (racine.data && typeof racine.data === "object" ? racine.data : racine) as Record<string, unknown>;
  const id = texte(o.id) ?? texte(o.transactionId);
  if (!id || id.length > 200) return null;
  const references = [texte(o.merchantReference), texte(o.paymentReference)];
  return {
    id,
    reference: references.find(estUuid)?.toLowerCase() ?? null,
    statut: o.status,
    montant: nombre(o.amount),
    devise: texte(o.currency)?.toUpperCase() ?? null,
  };
}
