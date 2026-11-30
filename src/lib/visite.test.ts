import { describe, expect, it } from "vitest";
import fr from "~/i18n/fr.json";
import {
  cleStockage,
  doitPresenter,
  ecrireEtat,
  lireEtat,
  marquerVue,
  pageDepuisChemin,
  PAGES_VISITE,
  type Stockage,
} from "./visite";

function fauxStockage(depart: Record<string, string> = {}): Stockage & { donnees: Record<string, string> } {
  const donnees = { ...depart };
  return {
    donnees,
    getItem: (cle) => donnees[cle] ?? null,
    setItem: (cle, valeur) => {
      donnees[cle] = valeur;
    },
  };
}

describe("pageDepuisChemin : chaque adresse de l'application a sa présentation", () => {
  const P = "/app/projets/3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90";
  it.each([
    ["/app", "projets"],
    ["/app/", "projets"],
    ["/app/programmes", "programmes"],
    ["/app/programmes/abc", "programme"],
    ["/app/acteurs", "acteurs"],
    ["/app/localites", "localites"],
    ["/app/equipe", "equipe"],
    ["/app/parametres", "parametres"],
    [P, "tableau"],
    [`${P}/indicateurs`, "indicateurs"],
    [`${P}/saisie`, "saisie"],
    [`${P}/import`, "import"],
    [`${P}/rapports`, "rapports"],
    [`${P}/cadre-logique`, "cadre"],
    [`${P}/composantes`, "composantes"],
    [`${P}/plan-de-travail`, "pta"],
    [`${P}/phases`, "phases"],
    [`${P}/acteurs`, "acteurs_projet"],
    [`${P}/zones`, "zones"],
    [`${P}/realisations`, "realisations"],
    [`${P}/prochaines-etapes`, "prochaines"],
    [`${P}/etats-avancement`, "etats"],
    [`${P}/documents`, "documents"],
    [`${P}/finances`, "finances"],
    [`${P}/beneficiaires`, "beneficiaires"],
  ])("%s → %s", (chemin, page) => {
    expect(pageDepuisChemin(chemin)).toBe(page);
  });

  it("les 24 pages sont toutes atteintes, et une adresse inconnue n'en donne aucune", () => {
    expect(PAGES_VISITE).toHaveLength(24);
    expect(pageDepuisChemin("/app/inconnue")).toBeNull();
    expect(pageDepuisChemin(`/app/projets/x/inconnue`)).toBeNull();
    expect(pageDepuisChemin("/connexion")).toBeNull();
  });
});

describe("textes de la visite", () => {
  const pages = (fr as { visite: { pages: Record<string, Record<string, string>> } }).visite.pages;

  it("chaque page a un titre, une phrase et au moins un point, sans tiret long", () => {
    expect(Object.keys(pages).sort()).toEqual([...PAGES_VISITE].sort());
    for (const page of PAGES_VISITE) {
      const textes = pages[page]!;
      expect(textes.titre, page).toBeTruthy();
      expect(textes.texte, page).toBeTruthy();
      expect(textes.point1, page).toBeTruthy();
      expect(Object.values(textes).join(" "), page).not.toMatch(/—/);
    }
  });
});

describe("mémoire de la visite", () => {
  it("une clé par personne : ce qu'a vu l'une ne compte pas pour l'autre", () => {
    const stockage = fauxStockage();
    ecrireEtat(stockage, "alice", { vues: ["projets"], coupee: false });
    expect(lireEtat(stockage, "alice").vues).toEqual(["projets"]);
    expect(lireEtat(stockage, "bob")).toEqual({ vues: [], coupee: false });
    expect(Object.keys(stockage.donnees)).toEqual([cleStockage("alice")]);
  });

  it("un contenu illisible, des pages inconnues ou un stockage refusé donnent une visite vierge, sans erreur", () => {
    expect(lireEtat(fauxStockage({ [cleStockage("a")]: "{pas du json" }), "a")).toEqual({ vues: [], coupee: false });
    expect(
      lireEtat(fauxStockage({ [cleStockage("a")]: '{"vues":["projets","disparue"],"coupee":"oui"}' }), "a"),
    ).toEqual({
      vues: ["projets"],
      coupee: false,
    });
    expect(lireEtat(null, "a")).toEqual({ vues: [], coupee: false });
    const refuse: Stockage = {
      getItem: () => {
        throw new Error("refusé");
      },
      setItem: () => {
        throw new Error("plein");
      },
    };
    expect(lireEtat(refuse, "a")).toEqual({ vues: [], coupee: false });
    expect(() => ecrireEtat(refuse, "a", { vues: [], coupee: true })).not.toThrow();
  });

  it("une page se présente seule une fois, jamais après « Ne plus afficher »", () => {
    const vierge = { vues: [], coupee: false };
    expect(doitPresenter(vierge, "saisie")).toBe(true);
    expect(doitPresenter(marquerVue(vierge, "saisie"), "saisie")).toBe(false);
    expect(doitPresenter({ vues: [], coupee: true }, "saisie")).toBe(false);
    expect(doitPresenter(vierge, null)).toBe(false);
    expect(marquerVue(marquerVue(vierge, "saisie"), "saisie").vues).toEqual(["saisie"]);
  });
});
