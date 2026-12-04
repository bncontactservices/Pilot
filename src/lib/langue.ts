import i18n from "~/i18n";

// Langue de l'interface : français par défaut, anglais au choix (DECISIONS.md section 45).
// Les pages pré-rendues (accueil, pages légales, présentation) sont produites en français : la langue choisie n'est
// appliquée qu'après l'hydratation, pour que React retrouve exactement le HTML servi.

export const LANGUES = ["fr", "en"] as const;
export type Langue = (typeof LANGUES)[number];

/** Nom de chaque langue dans cette langue : il se lit quelle que soit la langue affichée. */
export const NOMS_LANGUES: Record<Langue, string> = { fr: "Français", en: "English" };

const CLE = "pilot.langue";

export function estLangue(valeur: unknown): valeur is Langue {
  return valeur === "fr" || valeur === "en";
}

/** Langue affichée en ce moment. */
export function langueCourante(): Langue {
  return i18n.language?.startsWith("en") ? "en" : "fr";
}

/** Choix fait sur cet appareil, s'il y en a un. */
export function langueMemorisee(): Langue | null {
  try {
    const valeur = window.localStorage.getItem(CLE);
    return estLangue(valeur) ? valeur : null;
  } catch {
    return null;
  }
}

/**
 * Sans choix mémorisé, la première langue du navigateur que l'application connaît ; le français sinon. Un navigateur
 * réglé « anglais puis français » donne l'anglais, « français puis anglais » le français.
 */
export function langueNavigateur(listes: readonly string[] | undefined = globalThis.navigator?.languages): Langue {
  for (const code of listes ?? []) {
    const base = code.toLowerCase().split("-")[0];
    if (estLangue(base)) return base;
  }
  return "fr";
}

export function langueInitiale(): Langue {
  return langueMemorisee() ?? langueNavigateur();
}

const retenues = new Set<Promise<unknown>>();
const DELAI_MAX_RETENUE_MS = 4000;

/**
 * Une page dont des parties s'hydratent après le reste (sections chargées à part) retient le passage à la langue
 * initiale jusqu'à ce qu'elles le soient : changée avant, la langue les ferait hydrater dans une autre langue que le HTML
 * pré-rendu (erreur d'hydratation de React). Au-delà de quatre secondes, la langue s'applique quand même.
 */
export function retenirLangueInitiale(hydratation: Promise<unknown>): void {
  retenues.add(hydratation);
}

/** Applique, une fois la page hydratée, la langue choisie sur cet appareil ou celle du navigateur, sans la mémoriser. */
export async function appliquerLangueInitiale(): Promise<void> {
  if (langueInitiale() === langueCourante()) return;
  if (retenues.size > 0) {
    await Promise.race([
      Promise.allSettled([...retenues]),
      new Promise((resoudre) => setTimeout(resoudre, DELAI_MAX_RETENUE_MS)),
    ]);
  }
  // Relue après l'attente : un choix fait entre-temps sur le sélecteur l'emporte.
  await changerLangue(langueInitiale(), { memoriser: false });
}

export async function changerLangue(langue: Langue, { memoriser = true }: { memoriser?: boolean } = {}): Promise<void> {
  if (memoriser) {
    try {
      window.localStorage.setItem(CLE, langue);
    } catch {
      // Stockage refusé : la langue vaut pour cette visite seulement.
    }
  }
  if (langueCourante() !== langue) await i18n.changeLanguage(langue);
}
