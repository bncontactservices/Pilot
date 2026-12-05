// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import routes from "~/routes";
// @ts-expect-error script .mjs sans déclaration de types
import { contenuSitemap, PAGES_PUBLIQUES } from "../../scripts/generer-sitemap.mjs";
import { CHEMINS_PRE_RENDUS, CHEMINS_PUBLICS, cheminPublic, pagePubliqueDe } from "./pages-publiques";

type Entree = { path?: string; index?: boolean; children?: Entree[] };

/** Toutes les adresses déclarées dans routes.ts (paramètres remplacés par une valeur d'exemple). */
function adresses(entrees: Entree[], parent = ""): string[] {
  return entrees.flatMap((entree) => {
    const ici = entree.path ? `${parent}/${entree.path}`.replace(/\/+/g, "/") : parent;
    const propre = entree.path !== undefined || entree.index ? [ici || "/"] : [];
    return [...propre, ...adresses(entree.children ?? [], ici)];
  });
}

const vercel = JSON.parse(readFileSync(path.resolve(process.cwd(), "vercel.json"), "utf8")) as {
  framework?: string | null;
  rewrites: { source: string; destination: string }[];
};
// Même lecture des motifs que scripts/apercu-build.mjs : « /prefixe/(.*) » ou un chemin exact ; la première qui
// correspond l'emporte, comme chez Vercel.
const destination = (chemin: string) =>
  vercel.rewrites.find((r) => new RegExp(`^${r.source.replace("(.*)", ".*")}$`).test(chemin))?.destination;

describe("adresses des pages publiques", () => {
  it("reconnaît chaque page et sa langue, barre finale comprise", () => {
    expect(pagePubliqueDe("/")).toEqual({ page: "accueil", langue: "fr" });
    expect(pagePubliqueDe("/en")).toEqual({ page: "accueil", langue: "en" });
    expect(pagePubliqueDe("/en/")).toEqual({ page: "accueil", langue: "en" });
    expect(pagePubliqueDe("/confidentialite")).toEqual({ page: "confidentialite", langue: "fr" });
    expect(pagePubliqueDe("/en/terms")).toEqual({ page: "conditions", langue: "en" });
    expect(pagePubliqueDe("/guides/cadre-logique/")).toEqual({ page: "guideCadreLogique", langue: "fr" });
    expect(pagePubliqueDe("/en/guides/donor-report")).toEqual({ page: "guideRapport", langue: "en" });
    expect(cheminPublic("mentions", "en")).toBe("/en/legal-notice");
  });

  it("ignore les autres adresses", () => {
    for (const chemin of [
      "/app",
      "/connexion",
      "/deck",
      "/english",
      "/en/autre",
      "/fr",
      "/mentions-legales/x",
      "/guides/x",
    ]) {
      expect(pagePubliqueDe(chemin)).toBeNull();
    }
  });

  it("pré-rend seize pages (accueil, pages légales, guides), toutes déclarées dans routes.ts", () => {
    expect(CHEMINS_PRE_RENDUS).toHaveLength(16);
    const declarees = adresses(routes as Entree[]);
    for (const chemin of CHEMINS_PRE_RENDUS) expect(declarees).toContain(chemin);
  });

  it("sert la page de repli à toute autre route de l'application, et laisse le reste en vraie 404", () => {
    const autres = adresses(routes as Entree[])
      .filter((chemin) => chemin !== "/*" && !CHEMINS_PRE_RENDUS.includes(chemin))
      .map((chemin) => chemin.replace(/:[^/]+/g, "x"));
    expect(autres.length).toBeGreaterThan(20);
    for (const chemin of autres) expect(destination(chemin), chemin).toBe("/__spa-fallback.html");
    // Aucune réécriture pour une adresse inconnue : Vercel répond alors 404 avec build/client/404.html. Cela suppose un
    // projet sans préréglage (« framework »: null) : celui de React Router servirait l'accueil (index.html) à la place.
    expect(vercel.framework).toBeNull();
    for (const chemin of [
      "/une-page-inexistante",
      "/en/inconnue",
      "/application",
      "/assets/absent.js",
      "/guides/absent",
    ]) {
      expect(destination(chemin), chemin).toBeUndefined();
    }
  });
});

describe("sitemap", () => {
  it("reprend les mêmes adresses que l'application", () => {
    expect(PAGES_PUBLIQUES).toEqual(Object.values(CHEMINS_PUBLICS));
  });

  it("annonce chaque version avec ses équivalents dans l'autre langue", () => {
    const xml: string = contenuSitemap("https://www.exemple.org", PAGES_PUBLIQUES);
    expect(xml.match(/<url>/g)).toHaveLength(16);
    expect(xml).toContain("<loc>https://www.exemple.org/</loc>");
    expect(xml).toContain("<loc>https://www.exemple.org/en/privacy</loc>");
    expect(xml).toContain('<xhtml:link rel="alternate" hreflang="en" href="https://www.exemple.org/en/legal-notice"/>');
    expect(xml).toContain("<loc>https://www.exemple.org/guides/indicateurs-smart</loc>");
    expect(xml).toContain('<xhtml:link rel="alternate" hreflang="x-default" href="https://www.exemple.org/"/>');
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
  });

  it("n'annonce pas une version absente", () => {
    const xml: string = contenuSitemap("https://www.exemple.org", [{ fr: "/", en: null }]);
    expect(xml.match(/<url>/g)).toHaveLength(1);
    expect(xml).not.toContain("/en");
  });
});
