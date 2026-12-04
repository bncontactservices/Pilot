// Pages publiques (accueil et pages légales) : une adresse par langue, pré-rendue dans cette langue, pour que les moteurs
// de recherche indexent les deux versions (DECISIONS.md, section 47). Sur ces pages, c'est l'adresse qui fixe la langue ;
// ailleurs (application, connexion, présentation), c'est le choix mémorisé ou la langue du navigateur.
//
// Module sans dépendance (il est lu par l'initialisation d'i18n et par react-router.config.ts) : seuls des types sont
// importés. scripts/generer-sitemap.mjs en garde une copie, contrôlée par un test.

import type { Langue } from "./langue";

export type PagePublique = "accueil" | "mentions" | "confidentialite" | "conditions";

export const CHEMINS_PUBLICS: Record<PagePublique, Record<Langue, string>> = {
  accueil: { fr: "/", en: "/en" },
  mentions: { fr: "/mentions-legales", en: "/en/legal-notice" },
  confidentialite: { fr: "/confidentialite", en: "/en/privacy" },
  conditions: { fr: "/conditions-utilisation", en: "/en/terms" },
};

const PAGES = Object.keys(CHEMINS_PUBLICS) as PagePublique[];
const LANGUES_PAGES: readonly Langue[] = ["fr", "en"];

/** Toutes les adresses pré-rendues, français puis anglais pour chaque page. */
export const CHEMINS_PRE_RENDUS: string[] = PAGES.flatMap((page) => LANGUES_PAGES.map((l) => CHEMINS_PUBLICS[page][l]));

/** La page publique et sa langue d'après l'adresse (une barre finale est tolérée), ou null hors des pages publiques. */
export function pagePubliqueDe(chemin: string): { page: PagePublique; langue: Langue } | null {
  const normalise = chemin.length > 1 ? chemin.replace(/\/+$/, "") || "/" : chemin;
  for (const page of PAGES) {
    for (const langue of LANGUES_PAGES) {
      if (CHEMINS_PUBLICS[page][langue] === normalise) return { page, langue };
    }
  }
  return null;
}

/** Adresse d'une page publique dans une langue. */
export function cheminPublic(page: PagePublique, langue: Langue): string {
  return CHEMINS_PUBLICS[page][langue];
}
