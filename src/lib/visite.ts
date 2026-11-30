// Visite guidée : à la première ouverture de chaque page de l'application, une bulle la présente (textes dans fr.json,
// rubrique « visite »). Ce module dit quelle page est affichée et garde, pour chaque personne, les pages déjà présentées.
// Fonctions pures ; le stockage est passé en paramètre (localStorage dans l'application, un faux dans les tests).

import { matchPath } from "react-router";

export const PAGES_VISITE = [
  "projets",
  "programmes",
  "programme",
  "acteurs",
  "localites",
  "equipe",
  "parametres",
  "tableau",
  "indicateurs",
  "saisie",
  "import",
  "rapports",
  "cadre",
  "composantes",
  "pta",
  "phases",
  "acteurs_projet",
  "zones",
  "realisations",
  "prochaines",
  "etats",
  "documents",
  "finances",
  "beneficiaires",
] as const;

export type PageVisite = (typeof PAGES_VISITE)[number];

/** Adresse de chaque page (celles de routes.ts), de la plus précise à la plus large. */
const MOTIFS: [string, PageVisite][] = [
  ["/app/projets/:projetId/indicateurs", "indicateurs"],
  ["/app/projets/:projetId/saisie", "saisie"],
  ["/app/projets/:projetId/import", "import"],
  ["/app/projets/:projetId/rapports", "rapports"],
  ["/app/projets/:projetId/cadre-logique", "cadre"],
  ["/app/projets/:projetId/composantes", "composantes"],
  ["/app/projets/:projetId/plan-de-travail", "pta"],
  ["/app/projets/:projetId/phases", "phases"],
  ["/app/projets/:projetId/acteurs", "acteurs_projet"],
  ["/app/projets/:projetId/zones", "zones"],
  ["/app/projets/:projetId/realisations", "realisations"],
  ["/app/projets/:projetId/prochaines-etapes", "prochaines"],
  ["/app/projets/:projetId/etats-avancement", "etats"],
  ["/app/projets/:projetId/documents", "documents"],
  ["/app/projets/:projetId/finances", "finances"],
  ["/app/projets/:projetId/beneficiaires", "beneficiaires"],
  ["/app/projets/:projetId", "tableau"],
  ["/app/programmes/:programmeId", "programme"],
  ["/app/programmes", "programmes"],
  ["/app/acteurs", "acteurs"],
  ["/app/localites", "localites"],
  ["/app/equipe", "equipe"],
  ["/app/parametres", "parametres"],
  ["/app", "projets"],
];

/** La page présentée pour une adresse de l'application, ou null (adresse inconnue). */
export function pageDepuisChemin(chemin: string): PageVisite | null {
  return MOTIFS.find(([motif]) => matchPath({ path: motif, end: true }, chemin))?.[1] ?? null;
}

/** Pages déjà présentées à une personne, et son choix de ne plus voir les présentations s'ouvrir seules. */
export type EtatVisite = { vues: PageVisite[]; coupee: boolean };

const ETAT_VIDE: EtatVisite = { vues: [], coupee: false };

/** Une clé par personne : sur un appareil partagé, chacun a sa propre visite. */
export const cleStockage = (utilisateurId: string) => `pilot.visite.v1.${utilisateurId}`;

export type Stockage = Pick<Storage, "getItem" | "setItem">;

/** localStorage, ou null quand le navigateur le refuse (navigation privée stricte, stockage désactivé). */
export function stockageLocal(): Stockage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function lireEtat(stockage: Stockage | null, utilisateurId: string): EtatVisite {
  try {
    const brut = stockage?.getItem(cleStockage(utilisateurId));
    if (!brut) return ETAT_VIDE;
    const lu = JSON.parse(brut) as Partial<EtatVisite>;
    const connues = new Set<string>(PAGES_VISITE);
    return {
      vues: Array.isArray(lu.vues) ? lu.vues.filter((p): p is PageVisite => connues.has(p)) : [],
      coupee: lu.coupee === true,
    };
  } catch {
    return ETAT_VIDE;
  }
}

export function ecrireEtat(stockage: Stockage | null, utilisateurId: string, etat: EtatVisite): void {
  try {
    stockage?.setItem(cleStockage(utilisateurId), JSON.stringify(etat));
  } catch {
    // Stockage plein ou refusé : la visite reste en mémoire pour cette session.
  }
}

/** Une page s'ouvre seule si elle n'a jamais été présentée et que la personne n'a pas coupé les présentations. */
export const doitPresenter = (etat: EtatVisite, page: PageVisite | null): page is PageVisite =>
  page !== null && !etat.coupee && !etat.vues.includes(page);

export const marquerVue = (etat: EtatVisite, page: PageVisite): EtatVisite =>
  etat.vues.includes(page) ? etat : { ...etat, vues: [...etat.vues, page] };
