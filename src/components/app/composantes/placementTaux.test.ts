import { describe, expect, it } from "vitest";
import { placementTaux } from "./GanttComposantes";

// Axe du diagramme : de 200 (après la colonne des noms) à 900 (largeur du dessin).
describe("pourcentage d'une composante dans le diagramme de Gantt", () => {
  it("s'écrit à droite de la barre quand il y a la place", () => {
    expect(placementTaux(300, 600, 200, "en_cours", false)).toMatchObject({ x: 606, textAnchor: "start" });
  });

  it("s'écrit à gauche quand la barre touche le bord droit", () => {
    expect(placementTaux(400, 880, 200, "en_cours", false)).toMatchObject({ x: 394, textAnchor: "end" });
  });

  it("s'écrit dans la barre quand elle couvre tout l'axe, sans chevaucher le nom de la composante", () => {
    const p = placementTaux(200, 888, 200, "en_cours", false);
    expect(p).toMatchObject({ x: 882, textAnchor: "end" });
    expect(p.className).toContain("fill-white");
  });

  it("reste foncé dans une barre claire (à faire, reportée)", () => {
    expect(placementTaux(200, 888, 200, "a_faire", false).className).toContain("fill-navy");
    expect(placementTaux(200, 888, 200, "a_faire", true).className).toContain("fill-white");
  });
});
