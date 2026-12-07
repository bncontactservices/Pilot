// Paiement en ligne par Bictorys (DECISIONS §54) : appels à l'Edge Function bictorys-paiement, lecture de la période payée
// et de l'historique, mise en forme des prix. Le serveur décide de tout (prix, droits, redirections) : le navigateur
// n'envoie que le plan et la périodicité choisis.

import { FunctionsHttpError } from "@supabase/supabase-js";
import { useQuery } from "@tanstack/react-query";
import type { Enums } from "./database.types";
import { localeIntl } from "./format";
import { getSupabase } from "./supabase";

export type PlanPayant = Enums<"plan_choisi">;
export type Periodicite = "mensuelle" | "annuelle";
export type PlanProposable = { plan: PlanPayant; periodicite: Periodicite; montant: number; devise: string };
export type EtatPaiement = { disponible: false } | { disponible: true; mode: "test" | "live"; plans: PlanProposable[] };

/** La période payée en cours (ou la dernière) : lisible par tous les membres. */
export type AccesPaye = {
  org_id: string;
  plan: PlanPayant;
  periodicite: Periodicite;
  periode_fin: string;
  expire: boolean;
};

/** Un paiement de l'historique : lisible par les administrateurs, jamais les identifiants Bictorys. */
export type PaiementHistorique = {
  id: string;
  plan: PlanPayant;
  periodicite: Periodicite;
  montant: number;
  devise: string;
  mode: "test" | "live";
  periode_debut: string | null;
  periode_fin: string | null;
  paye_le: string | null;
};

/** Appelle la fonction ; une erreur du serveur est relancée avec son code (« CHANGEMENT_PLAN »…), que errors.ts traduit. */
async function appeler<T>(corps: Record<string, unknown>): Promise<T> {
  const { data, error } = await getSupabase().functions.invoke<T>("bictorys-paiement", { body: corps });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const reponse = (await error.context.json().catch(() => null)) as { erreur?: string } | null;
      throw new Error(reponse?.erreur ?? "INCONNUE");
    }
    throw error;
  }
  return data as T;
}

export const lireEtatPaiement = () => appeler<EtatPaiement>({ action: "etat" });
export const payer = (plan: PlanPayant, periodicite: Periodicite) =>
  appeler<{ url: string }>({ action: "payer", plan, periodicite });

export const clesPaiement = {
  etat: ["paiement", "etat"] as const,
  acces: (orgId: string) => ["paiement", "acces", orgId] as const,
  historique: (orgId: string) => ["paiement", "historique", orgId] as const,
};

/**
 * Le paiement en ligne est-il disponible ? Une panne, une fonction non déployée ou une configuration incomplète valent
 * « non » : l'application n'affiche alors rien du paiement en ligne (la facturation par virement reste proposée).
 */
export function useEtatPaiement(actif: boolean) {
  return useQuery({
    queryKey: clesPaiement.etat,
    enabled: actif,
    retry: false,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<EtatPaiement> => {
      try {
        return await lireEtatPaiement();
      } catch {
        return { disponible: false };
      }
    },
  });
}

export function useAccesPaye(orgId: string, actif = true) {
  return useQuery({
    queryKey: clesPaiement.acces(orgId),
    enabled: actif,
    queryFn: async (): Promise<AccesPaye | null> => {
      const { data, error } = await getSupabase()
        .from("acces_payes")
        .select("org_id, plan, periodicite, periode_fin, expire")
        .eq("org_id", orgId)
        .maybeSingle();
      if (error) throw error;
      return data as AccesPaye | null;
    },
  });
}

/** Les derniers paiements confirmés de l'organisation (administrateurs seulement : la base le refuse aux autres). */
export function useHistoriquePaiements(orgId: string, actif: boolean) {
  return useQuery({
    queryKey: clesPaiement.historique(orgId),
    enabled: actif,
    queryFn: async (): Promise<PaiementHistorique[]> => {
      const { data, error } = await getSupabase()
        .from("paiements")
        .select("id, plan, periodicite, montant, devise, mode, periode_debut, periode_fin, paye_le")
        .eq("org_id", orgId)
        .eq("statut", "reussi")
        .order("paye_le", { ascending: false })
        .limit(12);
      if (error) throw error;
      return (data ?? []) as PaiementHistorique[];
    },
  });
}

/** Une période payée en cours : non échue, et dont la fin n'est pas passée. */
export const periodeEnCours = (a: AccesPaye | null | undefined, maintenant = Date.now()): a is AccesPaye =>
  !!a && !a.expire && Date.parse(a.periode_fin) > maintenant;

/** « 16 400 F CFA » : les montants de Bictorys sont en unités de la devise (le FCFA n'a pas de centimes). */
export function formaterPrix(montant: number, devise: string): string {
  try {
    return new Intl.NumberFormat(localeIntl(), {
      style: "currency",
      currency: devise,
      maximumFractionDigits: 0,
    }).format(montant);
  } catch {
    return `${montant} ${devise}`;
  }
}

/** Prix annuel ramené au mois, arrondi aux 50 : « soit 13 100 F CFA par mois ». */
export const montantMensuelDepuisAnnuel = (montantAnnuel: number): number => Math.round(montantAnnuel / 12 / 50) * 50;
