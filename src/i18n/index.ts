import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import type { Langue } from "~/lib/langue";
import { pagePubliqueDe } from "~/lib/pages-publiques";
import fr from "./fr.json";

// Le français, langue par défaut, est dans le code principal ; l'anglais est un fichier à part, téléchargé seulement quand
// il sert (DECISIONS.md, section 48) : une page française n'en charge pas les 125 Ko. Le pré-rendu l'a déjà
// (src/entry.server.tsx) ; dans le navigateur, src/entry.client.tsx le charge avant l'hydratation si la page s'ouvre en
// anglais, et changerLangue (~/lib/langue) avant de basculer.

type Textes = Record<string, unknown>;
const CHARGEURS: Record<Exclude<Langue, "fr">, () => Promise<{ default: Textes }>> = {
  en: () => import("./en.json"),
};

/**
 * Langue de départ : celle de l'adresse sur une page publique (son HTML pré-rendu est dans cette langue, l'hydratation
 * doit le retrouver), le français ailleurs (la langue choisie s'y applique après l'hydratation, voir ~/lib/langue).
 */
export const langueDeDepart: Langue =
  typeof window === "undefined" ? "fr" : (pagePubliqueDe(window.location.pathname)?.langue ?? "fr");

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: { fr: { translation: fr } },
    lng: langueDeDepart,
    fallbackLng: "fr",
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

/** Textes d'une langue déjà en main (pré-rendu, tests). */
export function ajouterTraductions(langue: Langue, textes: Textes): void {
  if (!i18n.hasResourceBundle(langue, "translation")) i18n.addResourceBundle(langue, "translation", textes);
}

/** Télécharge les textes d'une langue s'ils manquent encore ; sans effet pour le français, toujours présent. */
export async function chargerTraductions(langue: Langue): Promise<void> {
  if (langue === "fr" || i18n.hasResourceBundle(langue, "translation")) return;
  const { default: textes } = await CHARGEURS[langue]();
  ajouterTraductions(langue, textes);
}

export default i18n;
