// Edge Function « bictorys-webhook » : branchement de traiterWebhook (logique et garde-fous dans ../_shared/paiement.ts).
// Secrets à poser dans Edge Functions > Secrets : voir DECISIONS.md, section 54. Déployée avec verify_jwt désactivé :
// Bictorys n'envoie pas de jeton Supabase ; la fonction vérifie le secret de la notification, puis redemande la
// transaction à Bictorys avant d'activer quoi que ce soit.

import { creerBase } from "../_shared/base.ts";
import { traiterWebhook } from "../_shared/paiement.ts";

const base = creerBase();

Deno.serve((requete) =>
  traiterWebhook(requete, {
    env: (nom) => Deno.env.get(nom),
    fetch,
    base,
    maintenant: () => Date.now(),
    journal: (...elements) => console.error(...elements),
  }),
);
