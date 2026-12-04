import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { pagePubliqueDe } from "~/lib/pages-publiques";
import en from "./en.json";
import fr from "./fr.json";

// Langue de départ : celle de l'adresse sur une page publique (son HTML pré-rendu est dans cette langue, l'hydratation
// doit le retrouver), le français ailleurs (la langue choisie s'y applique après l'hydratation, voir ~/lib/langue).
const langueDeDepart =
  typeof window === "undefined" ? "fr" : (pagePubliqueDe(window.location.pathname)?.langue ?? "fr");

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: { fr: { translation: fr }, en: { translation: en } },
    lng: langueDeDepart,
    fallbackLng: "fr",
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

export default i18n;
