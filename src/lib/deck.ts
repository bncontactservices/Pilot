// Présentation client (/deck) : réglages lus dans l'adresse.

/** Caractère de contrôle (sauts de ligne, tabulations…) : remplacé par une espace. */
const controle = (c: string) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127;

/**
 * Organisation à qui la présentation est destinée : `/deck?pour=Nom` l'affiche sur la première diapositive (et donc
 * dans le PDF). Texte libre, nettoyé et borné ; React l'échappe à l'affichage.
 */
export function destinataire(recherche: string): string | null {
  const brut = new URLSearchParams(recherche).get("pour") ?? "";
  const propre = [...brut]
    .map((c) => (controle(c) ? " " : c))
    .join("")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return propre || null;
}
