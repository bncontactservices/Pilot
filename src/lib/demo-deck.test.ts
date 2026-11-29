import { describe, expect, it } from "vitest";
import { PLANNING_DEMO, TAUX_DEMO } from "./demo-deck";

describe("données de démonstration de la présentation", () => {
  it("le planning reprend les quatre composantes du projet exemple, toutes datées", () => {
    expect(PLANNING_DEMO.groupes.map((g) => g.composante.nom)).toEqual([
      "Accès à l'eau potable",
      "Gouvernance des points d'eau",
      "Hygiène et assainissement",
      "Suivi-évaluation et capitalisation",
    ]);
    expect(PLANNING_DEMO.aPlanifier).toEqual([]);
    expect(PLANNING_DEMO.sansComposante).toEqual([]);
    expect(PLANNING_DEMO.groupes.reduce((n, g) => n + g.activitesDatees.length, 0)).toBe(9);
  });

  it("aucun tiret long dans le texte affiché (DECISIONS §31)", () => {
    const textes = PLANNING_DEMO.groupes.flatMap((g) => [
      g.composante.nom,
      ...g.activitesDatees.map((a) => a.intitule),
    ]);
    expect(textes.join(" ")).not.toMatch(/—/);
  });

  it("les trois taux sont calculés et plausibles", () => {
    for (const taux of [TAUX_DEMO.resultats, TAUX_DEMO.physique, TAUX_DEMO.financier]) {
      expect(taux).not.toBeNull();
      expect(taux!).toBeGreaterThan(0);
      expect(taux!).toBeLessThanOrEqual(100);
    }
    expect(TAUX_DEMO.financier).toBeCloseTo(24.8, 5);
  });
});
