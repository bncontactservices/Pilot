import { describe, expect, it } from "vitest";
import { formaterPrix, montantMensuelDepuisAnnuel, periodeEnCours } from "./paiement";

describe("prix", () => {
  it("affiche les montants de Bictorys en unités de la devise, sans décimales (le FCFA n'en a pas)", () => {
    expect(formaterPrix(16400, "XOF").replace(/\s/g, " ")).toBe("16 400 F CFA");
    expect(formaterPrix(354200, "XOF").replace(/\s/g, " ")).toBe("354 200 F CFA");
  });

  it("replie sur le montant brut quand la devise est inconnue", () => {
    expect(formaterPrix(2500, "pas-une-devise")).toBe("2500 pas-une-devise");
  });

  it("ramène un prix annuel au mois, arrondi aux 50", () => {
    expect(montantMensuelDepuisAnnuel(157450)).toBe(13100);
    expect(montantMensuelDepuisAnnuel(354200)).toBe(29500);
  });
});

describe("période en cours", () => {
  const maintenant = Date.parse("2026-12-07T10:00:00Z");
  const acces = (periode_fin: string, expire = false) => ({
    org_id: "o1",
    plan: "pro" as const,
    periodicite: "mensuelle" as const,
    periode_fin,
    expire,
  });

  it("n'est en cours que si la fin n'est pas passée et que la période n'est pas échue", () => {
    expect(periodeEnCours(acces("2026-12-08T10:00:00Z"), maintenant)).toBe(true);
    expect(periodeEnCours(acces("2026-12-07T09:59:00Z"), maintenant)).toBe(false);
    expect(periodeEnCours(acces("2026-12-08T10:00:00Z", true), maintenant)).toBe(false);
    expect(periodeEnCours(null, maintenant)).toBe(false);
    expect(periodeEnCours(undefined, maintenant)).toBe(false);
  });
});
