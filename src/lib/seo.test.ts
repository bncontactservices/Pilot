import type { MetaDescriptor } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import i18n from "~/i18n";
import { env } from "./env";
import { CHEMINS_PUBLICS, type PagePublique } from "./pages-publiques";
import { metaPagePublique } from "./seo";

const SITE = "https://www.exemple.org";
const siteInitial = env.siteUrl;
const emailInitial = env.contactEmail;

beforeEach(() => {
  env.siteUrl = SITE;
  env.contactEmail = "contact@exemple.org";
});
afterEach(async () => {
  env.siteUrl = siteInitial;
  env.contactEmail = emailInitial;
  await i18n.changeLanguage("fr");
});

const valeur = (balises: MetaDescriptor[], cle: string, nom: string) =>
  (balises.find((b) => (b as Record<string, string>)[cle] === nom) as Record<string, string> | undefined)?.content;
const liens = (balises: MetaDescriptor[], rel: string) =>
  balises.filter((b) => (b as Record<string, string>).tagName === "link" && (b as Record<string, string>).rel === rel);
const titre = (balises: MetaDescriptor[]) => (balises.find((b) => "title" in b) as { title: string }).title;

describe("balises des pages publiques", () => {
  it("prend la langue de l'adresse, même si une autre langue est affichée", async () => {
    await i18n.changeLanguage("fr");
    const anglaise = metaPagePublique("confidentialite", "/en/privacy");
    expect(titre(anglaise)).toBe("Privacy policy - Pilot M&E");
    expect(valeur(anglaise, "name", "description")).toMatch(/^Pilot M&E privacy policy/);
    expect(valeur(anglaise, "property", "og:locale")).toBe("en_GB");
    expect(valeur(anglaise, "property", "og:locale:alternate")).toBe("fr_FR");

    await i18n.changeLanguage("en");
    const francaise = metaPagePublique("confidentialite", "/confidentialite");
    expect(titre(francaise)).toBe("Politique de confidentialité - Pilot M&E");
    expect(valeur(francaise, "property", "og:locale")).toBe("fr_FR");
  });

  it("donne l'adresse canonique et les versions dans chaque langue, le français par défaut", () => {
    const balises = metaPagePublique("mentions", "/en/legal-notice");
    expect(liens(balises, "canonical")).toEqual([
      { tagName: "link", rel: "canonical", href: `${SITE}/en/legal-notice` },
    ]);
    expect(liens(balises, "alternate")).toEqual([
      { tagName: "link", rel: "alternate", hrefLang: "fr", href: `${SITE}/mentions-legales` },
      { tagName: "link", rel: "alternate", hrefLang: "en", href: `${SITE}/en/legal-notice` },
      { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${SITE}/mentions-legales` },
    ]);
    expect(valeur(balises, "property", "og:url")).toBe(`${SITE}/en/legal-notice`);
    expect(valeur(balises, "property", "og:image")).toBe(`${SITE}/images/og.png`);
  });

  it("écrit l'accueil avec une barre finale et des données structurées sans note, avis ni prix", () => {
    const balises = metaPagePublique("accueil", "/");
    expect(liens(balises, "canonical")[0]).toMatchObject({ href: `${SITE}/` });
    expect(liens(balises, "alternate")[1]).toMatchObject({ hrefLang: "en", href: `${SITE}/en` });
    const bloc = balises.find((b) => "script:ld+json" in b) as { "script:ld+json": { "@graph": object[] } };
    const graphe = bloc["script:ld+json"]["@graph"];
    expect(graphe.map((n) => (n as { "@type": string })["@type"])).toEqual([
      "Organization",
      "WebSite",
      "SoftwareApplication",
    ]);
    expect(graphe[0]).toMatchObject({ url: `${SITE}/`, email: "contact@exemple.org" });
    const texte = JSON.stringify(graphe);
    for (const absent of ["aggregateRating", "review", "offers", "price"]) expect(texte).not.toContain(absent);
  });

  it("présente les guides comme des articles, dans la langue de leur adresse", () => {
    const balises = metaPagePublique("guideIndicateurs", "/en/guides/smart-indicators");
    expect(titre(balises)).toBe("SMART indicators: define, measure, track - Pilot M&E");
    expect(valeur(balises, "property", "og:type")).toBe("article");
    expect(liens(balises, "alternate")[0]).toMatchObject({ hrefLang: "fr", href: `${SITE}/guides/indicateurs-smart` });
    expect(valeur(metaPagePublique("guides", "/guides"), "property", "og:type")).toBe("website");
  });

  it("réserve les données structurées à l'accueil", () => {
    expect(metaPagePublique("conditions", "/conditions-utilisation").some((b) => "script:ld+json" in b)).toBe(false);
  });

  it("sans adresse publique, s'en tient aux balises qui n'exigent pas d'adresse absolue", () => {
    env.siteUrl = undefined;
    const balises = metaPagePublique("accueil", "/en");
    expect(titre(balises)).toBe("Pilot M&E - Monitoring and evaluation software for NGOs");
    expect(liens(balises, "canonical")).toEqual([]);
    expect(liens(balises, "alternate")).toEqual([]);
    expect(valeur(balises, "property", "og:image")).toBeUndefined();
    expect(valeur(balises, "name", "twitter:card")).toBe("summary");
  });

  it("garde des titres et descriptions à la longueur qu'affichent les moteurs, sur chaque page publique", () => {
    for (const [page, chemins] of Object.entries(CHEMINS_PUBLICS) as [PagePublique, Record<string, string>][]) {
      for (const chemin of Object.values(chemins)) {
        const balises = metaPagePublique(page, chemin);
        expect(titre(balises).length, chemin).toBeLessThanOrEqual(60);
        expect(valeur(balises, "name", "description")!.length, chemin).toBeLessThanOrEqual(160);
      }
    }
  });
});
