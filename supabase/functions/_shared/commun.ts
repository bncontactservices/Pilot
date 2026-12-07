// Petits outils partagés par les Edge Functions (paiement, rapports). Aucune dépendance et aucun accès à Deno : la lecture
// des variables et le réseau sont passés en paramètre, ce qui permet de tout tester avec vitest.

export type Env = (nom: string) => string | undefined;
export type Fetch = typeof fetch;

/** Adresse de l'application : sert aux redirections et aux liens. Jamais prise d'une requête (pas de redirection ouverte). */
export function adresseApp(env: Env): string | null {
  const valeur = env("APP_URL")?.trim().replace(/\/$/, "");
  if (!valeur) return null;
  try {
    const url = new URL(valeur);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    return url.protocol === "https:" || (local && url.protocol === "http:") ? url.origin : null;
  } catch {
    return null;
  }
}

/** Comparaison en temps constant de deux chaînes : ne dit rien, par sa durée, de la partie juste d'un secret deviné. */
export function egalesEnTempsConstant(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let ecart = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) ecart |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return ecart === 0;
}
