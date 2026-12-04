#!/usr/bin/env node
// Produit build/client/404.html (étape « postbuild », avant la CSP) : la dernière réécriture de vercel.json l'envoie pour
// toute adresse qui n'est ni un fichier, ni une page pré-rendue, ni une route de l'application. Sans cette réécriture, le
// préréglage React Router de Vercel servirait la page d'accueil (index.html) à ces adresses, et React Router l'hydraterait
// en page « introuvable » (erreur n° 418). Le statut reste 200 : Vercel ne sert 404.html avec le statut 404 que pour un
// projet sans framework (DECISIONS.md, section 47).
//
// C'est une copie de la page de repli de l'application : une fois chargée, React Router reconnaît l'adresse inconnue et
// affiche la page « introuvable » (balise noindex). Une page pré-rendue ne conviendrait pas : servie à une autre adresse
// que la sienne, React Router la rechargerait sans fin.

import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOSSIER = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "build", "client");
const REPLI = path.join(DOSSIER, "__spa-fallback.html");

if (!existsSync(REPLI)) {
  console.error("build/client/__spa-fallback.html introuvable : lancez d'abord `npm run build`.");
  process.exit(1);
}
copyFileSync(REPLI, path.join(DOSSIER, "404.html"));
console.log("404.html généré (copie de la page de repli).");
