import type { MetaDescriptor } from "react-router";
import i18n from "~/i18n";
import { env } from "~/lib/env";
import { LANGUES, type Langue } from "~/lib/langue";
import { cheminPublic, GUIDES, pagePubliqueDe, type PagePublique } from "~/lib/pages-publiques";

// Balises de référencement des pages publiques (DECISIONS.md, sections 47 et 48) : titre, description, Open Graph, adresse
// canonique, versions dans l'autre langue (hreflang) et, sur l'accueil, données structurées. Les textes sont pris dans la
// langue de l'adresse, quelle que soit la langue affichée au moment de l'appel. Les adresses absolues (canonique,
// hreflang, og:url, og:image, données structurées) exigent VITE_SITE_URL : sans elle, seules les balises relatives restent.

const TEXTES: Record<PagePublique, { titre: string; description: string }> = {
  accueil: { titre: "landing.meta.titre", description: "landing.meta.description" },
  mentions: { titre: "legal.mentions_meta", description: "legal.mentions_description" },
  confidentialite: { titre: "legal.confidentialite_meta", description: "legal.confidentialite_description" },
  conditions: { titre: "legal.conditions_meta", description: "legal.conditions_description" },
  guides: { titre: "guides.meta", description: "guides.description" },
  guideCadreLogique: { titre: "guides.cadre_logique.meta", description: "guides.cadre_logique.description" },
  guideIndicateurs: { titre: "guides.indicateurs.meta", description: "guides.indicateurs.description" },
  guideRapport: { titre: "guides.rapport.meta", description: "guides.rapport.description" },
};

const LOCALES: Record<Langue, string> = { fr: "fr_FR", en: "en_GB" };

const absolue = (chemin: string) => `${env.siteUrl}${chemin === "/" ? "/" : chemin}`;

/** Balises <head> d'une page publique ; la langue est celle de l'adresse (le français si l'adresse n'est pas reconnue). */
export function metaPagePublique(page: PagePublique, chemin: string): MetaDescriptor[] {
  const langue = pagePubliqueDe(chemin)?.langue ?? "fr";
  const t = i18n.getFixedT(langue);
  const titre = t(TEXTES[page].titre);
  const description = t(TEXTES[page].description);
  const autre: Langue = langue === "fr" ? "en" : "fr";

  const balises: MetaDescriptor[] = [
    { title: titre },
    { name: "description", content: description },
    { property: "og:type", content: (GUIDES as readonly PagePublique[]).includes(page) ? "article" : "website" },
    { property: "og:locale", content: LOCALES[langue] },
    { property: "og:locale:alternate", content: LOCALES[autre] },
    { property: "og:site_name", content: "Pilot M&E" },
    { property: "og:title", content: titre },
    { property: "og:description", content: description },
  ];
  if (!env.siteUrl) return [...balises, { name: "twitter:card", content: "summary" }];

  const ici = absolue(cheminPublic(page, langue));
  balises.push(
    { property: "og:url", content: ici },
    { property: "og:image", content: `${env.siteUrl}/images/og.png` },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
    { tagName: "link", rel: "canonical", href: ici },
    // Chaque version annonce toutes les versions, elle-même comprise ; le français sert aux autres langues.
    ...LANGUES.map((l) => ({ tagName: "link", rel: "alternate", hrefLang: l, href: absolue(cheminPublic(page, l)) })),
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: absolue(cheminPublic(page, "fr")) },
  );
  if (page === "accueil") balises.push({ "script:ld+json": donneesStructurees(langue, description) });
  return balises;
}

/**
 * Données structurées schema.org de l'accueil : l'éditeur, le site et le logiciel. Rien d'autre que ce que la page dit
 * déjà : ni note, ni avis, ni prix (ils changeraient sans que ces données suivent).
 */
function donneesStructurees(langue: Langue, description: string) {
  const site = `${env.siteUrl}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site}#organisation`,
        name: "Pilot M&E",
        url: site,
        logo: `${env.siteUrl}/icons/icon-512.png`,
        ...(env.contactEmail ? { email: env.contactEmail } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${site}#site`,
        name: "Pilot M&E",
        url: site,
        inLanguage: [...LANGUES],
        publisher: { "@id": `${site}#organisation` },
      },
      {
        "@type": "SoftwareApplication",
        name: "Pilot M&E",
        url: absolue(cheminPublic("accueil", langue)),
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: langue,
        publisher: { "@id": `${site}#organisation` },
      },
    ],
  };
}
