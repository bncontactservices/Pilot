// Prix affichés sur la landing et dans la présentation. Les valeurs de base sont dans constants.ts : ce sont celles de Stripe.

import { PRIX_ANNUEL_EUR, PRIX_MENSUEL_EUR, TAUX_EUR_XOF } from "./constants";
import { langueCourante } from "./langue";

export type PlanPayant = keyof typeof PRIX_MENSUEL_EUR;

export type PrixAffiche = {
  /** Prix mensuel effectif, en euros : en facturation annuelle, le prix annuel de Stripe divisé par douze. */
  mensuelEur: number;
  /** Total facturé par an (facturation annuelle seulement) : le prix annuel créé dans Stripe. */
  totalAnnuelEur: number | null;
  /** Équivalent mensuel indicatif en FCFA, arrondi aux 50 FCFA. */
  mensuelFcfa: number;
  /** Économie du prix annuel sur douze mois au tarif mensuel, en pourcent entier (facturation annuelle seulement). */
  remisePourcent: number | null;
};

const arrondirDeuxDecimales = (n: number) => Math.round(n * 100) / 100;

/** Économie d'un plan à l'année par rapport à douze mois au tarif mensuel : Starter 20 %, Pro 10 %. */
export const remiseAnnuellePourcent = (plan: PlanPayant): number =>
  Math.round((1 - PRIX_ANNUEL_EUR[plan] / (PRIX_MENSUEL_EUR[plan] * 12)) * 100);

/** La plus forte des remises annuelles : sert au badge « jusqu'à −x % » du bouton Annuel, vrai pour chaque plan. */
export const REMISE_ANNUELLE_MAX_POURCENT = Math.max(
  ...(Object.keys(PRIX_MENSUEL_EUR) as PlanPayant[]).map(remiseAnnuellePourcent),
);

export function prixAffiche(plan: PlanPayant, annuel: boolean): PrixAffiche {
  const mensuelEur = arrondirDeuxDecimales(annuel ? PRIX_ANNUEL_EUR[plan] / 12 : PRIX_MENSUEL_EUR[plan]);
  return {
    mensuelEur,
    totalAnnuelEur: annuel ? PRIX_ANNUEL_EUR[plan] : null,
    mensuelFcfa: Math.round((mensuelEur * TAUX_EUR_XOF) / 50) * 50,
    remisePourcent: annuel ? remiseAnnuellePourcent(plan) : null,
  };
}

/** « 25 € » ou « 19,99 € » (« €25 » ou « €19.99 » en anglais) : les centimes ne sont affichés que s'il y en a. */
export function formaterEuros(montant: number): string {
  const entier = Number.isInteger(montant);
  const options = { minimumFractionDigits: entier ? 0 : 2, maximumFractionDigits: 2 };
  if (langueCourante() === "en") return `€${new Intl.NumberFormat("en-GB", options).format(montant)}`;
  return `${new Intl.NumberFormat("fr-FR", options).format(montant)} €`;
}
