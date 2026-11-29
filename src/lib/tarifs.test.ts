import { describe, expect, it } from "vitest";
import { formaterEuros, prixAffiche, REMISE_ANNUELLE_MAX_POURCENT, remiseAnnuellePourcent } from "./tarifs";

describe("prixAffiche", () => {
  it("mensuel : prix de base en euros et équivalent FCFA indicatif (1 € = 655,957 FCFA) arrondi à 50", () => {
    expect(prixAffiche("starter", false)).toEqual({
      mensuelEur: 25,
      totalAnnuelEur: null,
      mensuelFcfa: 16400,
      remisePourcent: null,
    });
    expect(prixAffiche("pro", false)).toEqual({
      mensuelEur: 50,
      totalAnnuelEur: null,
      mensuelFcfa: 32800,
      remisePourcent: null,
    });
  });
  it("annuel : les prix annuels de Stripe (Starter 240 €, Pro 540 €), le prix mensuel équivalent et la remise de chaque plan", () => {
    expect(prixAffiche("starter", true)).toEqual({
      mensuelEur: 20,
      totalAnnuelEur: 240,
      mensuelFcfa: 13100,
      remisePourcent: 20,
    });
    expect(prixAffiche("pro", true)).toEqual({
      mensuelEur: 45,
      totalAnnuelEur: 540,
      mensuelFcfa: 29500,
      remisePourcent: 10,
    });
  });
  it("en mensuel, aucun total ni remise annuels", () => {
    expect(prixAffiche("pro", false).totalAnnuelEur).toBeNull();
    expect(prixAffiche("pro", false).remisePourcent).toBeNull();
  });
  it("le total annuel est celui de Stripe, et la remise du Pro n'est pas celle du Starter", () => {
    expect(prixAffiche("pro", true).totalAnnuelEur).toBe(540);
    expect(remiseAnnuellePourcent("pro")).toBe(10);
    expect(remiseAnnuellePourcent("starter")).toBe(20);
    expect(REMISE_ANNUELLE_MAX_POURCENT).toBe(20);
  });
});

describe("formaterEuros", () => {
  it("n'affiche les centimes que s'il y en a", () => {
    expect(formaterEuros(25)).toBe("25 €");
    expect(formaterEuros(19.99)).toBe("19,99 €");
  });
});
