import i18n, { chargerTraductions } from "~/i18n";
import { cheminPublic, pagePubliqueDe } from "~/lib/pages-publiques";

// Langue de l'interface : français par défaut, anglais au choix (DECISIONS.md sections 45 et 47).
// Pages publiques (accueil, pages légales) : une adresse par langue, pré-rendue dans cette langue ; c'est l'adresse qui
// fixe la langue (~/lib/pages-publiques). Ailleurs (application, connexion, présentation, servies par la page de repli),
// la langue choisie n'est appliquée qu'après l'hydratation, pour que React retrouve exactement le HTML servi.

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

/**
 * Page publique ouverte dans une autre langue que celle choisie sur cet appareil : adresse de la même page dans la langue
 * choisie (paramètres et ancre gardés), sinon null. Seul un choix fait sur le sélecteur compte, jamais la langue du
 * navigateur : le robot de Google, qui ne garde aucun choix, voit toujours chaque page dans la langue de son adresse.
 */
export function adresseSelonChoix(
  lieu: Pick<Location, "pathname" | "search" | "hash">,
  choix: Langue | null = langueMemorisee(),
): string | null {
  const publique = pagePubliqueDe(lieu.pathname);
  if (!publique || !choix || choix === publique.langue) return null;
  return cheminPublic(publique.page, choix) + lieu.search + lieu.hash;
}

/**
 * Applique, une fois la page hydratée, la langue choisie sur cet appareil ou celle du navigateur, sans la mémoriser.
 * Sans effet sur une page publique : la langue de son adresse fait foi.
 */
export async function appliquerLangueInitiale(chemin: string = window.location.pathname): Promise<void> {
  if (pagePubliqueDe(chemin)) return;
  if (langueInitiale() === langueCourante()) return;
  await changerLangue(langueInitiale(), { memoriser: false });
}

/** Mémorise le choix fait sur cet appareil (sans changer la langue affichée). */
export function memoriserLangue(langue: Langue): void {
  try {
    window.localStorage.setItem(CLE, langue);
  } catch {
    // Stockage refusé : la langue vaut pour cette visite seulement.
  }
}

export async function changerLangue(langue: Langue, { memoriser = true }: { memoriser?: boolean } = {}): Promise<void> {
  if (memoriser) memoriserLangue(langue);
  if (langueCourante() === langue) return;
  // Les textes anglais sont téléchargés à la première bascule (~/i18n) ; s'ils ne viennent pas (réseau coupé avant
  // qu'ils soient gardés hors ligne), la langue ne change pas et le choix servira à la prochaine ouverture.
  try {
    await chargerTraductions(langue);
  } catch {
    return;
  }
  await i18n.changeLanguage(langue);
}
