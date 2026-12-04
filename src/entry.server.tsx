import { PassThrough } from "node:stream";

import type { AppLoadContext, EntryContext } from "react-router";
import { createReadableStreamFromReadable } from "@react-router/node";
import { ServerRouter } from "react-router";
import { renderToPipeableStream } from "react-dom/server";
import { ajouterTraductions } from "~/i18n";
import en from "~/i18n/en.json";

// Entrée du pré-rendu : celle de React Router (@react-router/dev, config/defaults/entry.server.node.tsx), à deux
// différences près.
// 1. Dans le navigateur, les textes anglais sont téléchargés à la demande (~/i18n) ; ici, les pages anglaises sont
//    produites d'un trait, ils sont donc chargés d'emblée (DECISIONS.md, section 48).
// 2. Il n'y a pas de serveur en production (ssr: false) : ce fichier ne sert qu'à écrire les pages HTML statiques au
//    build. React y attend donc tout le contenu, et le garde à sa place dans la page. Par défaut, il envoyait les
//    sections sous le premier écran (chargées par React.lazy) dans des blocs cachés en fin de page, que des scripts
//    révélaient après le premier affichage : grosse tâche du fil principal après l'affichage, et sections invisibles
//    sans JavaScript (DECISIONS.md, section 49).
ajouterTraductions("en", en);

export const streamTimeout = 5_000;

export default function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
  _loadContext: AppLoadContext,
) {
  // https://httpwg.org/specs/rfc9110.html#HEAD
  if (request.method.toUpperCase() === "HEAD") {
    return new Response(null, {
      status: responseStatusCode,
      headers: responseHeaders,
    });
  }

  return new Promise((resolve, reject) => {
    let shellRendered = false;

    // Interrompt le rendu après streamTimeout, en laissant le temps d'envoyer les parties en échec.
    let timeoutId: ReturnType<typeof setTimeout> | undefined = setTimeout(() => abort(), streamTimeout + 1000);

    const { pipe, abort } = renderToPipeableStream(<ServerRouter context={routerContext} url={request.url} />, {
      // Aucune limite de taille : un bloc terminé n'est jamais sorti du flux (12 800 octets par défaut).
      progressiveChunkSize: Number.POSITIVE_INFINITY,
      onAllReady() {
        shellRendered = true;
        const body = new PassThrough({
          final(callback) {
            clearTimeout(timeoutId);
            timeoutId = undefined;
            callback();
          },
        });
        const stream = createReadableStreamFromReadable(body);

        responseHeaders.set("Content-Type", "text/html");

        pipe(body);

        resolve(
          new Response(stream, {
            headers: responseHeaders,
            status: responseStatusCode,
          }),
        );
      },
      onShellError(error: unknown) {
        reject(error);
      },
      onError(error: unknown) {
        responseStatusCode = 500;
        // Les erreurs du premier rendu sont journalisées par React Router ; seules celles d'après sont affichées ici.
        if (shellRendered) {
          console.error(error);
        }
      },
    });
  });
}
