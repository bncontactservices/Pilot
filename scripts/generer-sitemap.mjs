#!/usr/bin/env node
// Génère sitemap.xml et ajoute la ligne « Sitemap » à robots.txt après la construction (npm run build).
// Un sitemap exige des adresses absolues : il n'est produit que si VITE_SITE_URL est défini
// (variable d'environnement, ou fichier .env / .env.production / .env.local à la racine).
// Les pages listées sont les pages publiques pré-rendues, trouvées dans build/client, chacune avec ses versions française
// et anglaise (balises hreflang, le français servant par défaut). La liste reprend CHEMINS_PUBLICS de
// src/lib/pages-publiques.ts (ce script ne lit pas le TypeScript) : un test vérifie qu'elles restent identiques.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SORTIE = path.join(RACINE, "build", "client");

/** Chaque page publique : son adresse française et son adresse anglaise. */
export const PAGES_PUBLIQUES = [
  { fr: "/", en: "/en" },
  { fr: "/mentions-legales", en: "/en/legal-notice" },
  { fr: "/confidentialite", en: "/en/privacy" },
  { fr: "/conditions-utilisation", en: "/en/terms" },
  { fr: "/guides", en: "/en/guides" },
  { fr: "/guides/cadre-logique", en: "/en/guides/logical-framework" },
  { fr: "/guides/indicateurs-smart", en: "/en/guides/smart-indicators" },
  { fr: "/guides/rapport-bailleur", en: "/en/guides/donor-report" },
];

/** Contenu de sitemap.xml pour les pages données (adresses relatives), avec leurs versions dans chaque langue. */
export function contenuSitemap(site, pages) {
  const absolue = (chemin) => `${site}${chemin === "/" ? "/" : chemin}`;
  const urls = pages.flatMap((page) => {
    const versions = Object.entries(page).filter(([, chemin]) => chemin);
    const alternatives = [
      ...versions.map(
        ([langue, chemin]) => `    <xhtml:link rel="alternate" hreflang="${langue}" href="${absolue(chemin)}"/>`,
      ),
      ...(page.fr ? [`    <xhtml:link rel="alternate" hreflang="x-default" href="${absolue(page.fr)}"/>`] : []),
    ];
    return versions.map(
      ([, chemin]) => `  <url>\n    <loc>${absolue(chemin)}</loc>\n${alternatives.join("\n")}\n  </url>`,
    );
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}

function lireVariable(nom) {
  if (process.env[nom]) return process.env[nom];
  for (const fichier of [".env.production.local", ".env.local", ".env.production", ".env"]) {
    const chemin = path.join(RACINE, fichier);
    if (!existsSync(chemin)) continue;
    const ligne = readFileSync(chemin, "utf8")
      .split(/\r?\n/)
      .find((l) => l.startsWith(`${nom}=`));
    if (ligne)
      return ligne
        .slice(nom.length + 1)
        .trim()
        .replace(/^["']|["']$/g, "");
  }
  return "";
}

const preRendue = (chemin) => chemin === "/" || existsSync(path.join(SORTIE, chemin, "index.html"));

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!existsSync(SORTIE)) {
    console.error("build/client introuvable : lancez d'abord `npm run build`.");
    process.exit(1);
  }

  const site = lireVariable("VITE_SITE_URL").replace(/\/+$/, "");
  if (!/^https?:\/\/[^\s/]+/.test(site)) {
    console.warn("VITE_SITE_URL n'est pas défini : sitemap.xml n'est pas généré (il exige des adresses absolues).");
    process.exit(0);
  }

  // Une version qui n'a pas été pré-rendue n'est pas annoncée.
  const pages = PAGES_PUBLIQUES.map((page) =>
    Object.fromEntries(Object.entries(page).map(([langue, chemin]) => [langue, preRendue(chemin) ? chemin : null])),
  ).filter((page) => Object.values(page).some(Boolean));
  writeFileSync(path.join(SORTIE, "sitemap.xml"), contenuSitemap(site, pages));

  const robots = path.join(SORTIE, "robots.txt");
  const contenu = existsSync(robots)
    ? readFileSync(robots, "utf8")
        .replace(/\n*Sitemap:.*\n*/g, "\n")
        .trimEnd()
    : "User-agent: *\nAllow: /";
  writeFileSync(robots, `${contenu}\n\nSitemap: ${site}/sitemap.xml\n`);
  const total = pages.reduce((n, page) => n + Object.values(page).filter(Boolean).length, 0);
  console.log(`sitemap.xml généré (${total} adresses) pour ${site}`);
}
