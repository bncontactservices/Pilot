// Implémentation de `Base` (voir paiement.ts) avec supabase-js et la clé de service. Fichier propre à Deno : il n'est pas
// importé par les tests, qui utilisent une fausse base. Il reste volontairement mince : une requête par méthode.

import { createClient } from "jsr:@supabase/supabase-js@2.119.2";
import type { AccesPaye, Base } from "./paiement.ts";

export function creerBase(): Base {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return {
    async utilisateur(jwt) {
      const { data, error } = await admin.auth.getUser(jwt);
      if (error || !data.user) return null;
      return { id: data.user.id, email: data.user.email ?? null };
    },
    async membre(userId) {
      const { data, error } = await admin
        .from("memberships")
        .select("org_id, role, organisation:organisations(nom, plan)")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const organisation = data.organisation as unknown as { nom: string; plan: string };
      return { orgId: data.org_id, role: data.role, orgNom: organisation.nom, plan: organisation.plan };
    },
    async acces(orgId) {
      const { data, error } = await admin
        .from("acces_payes")
        .select("plan, periodicite, periode_fin, expire")
        .eq("org_id", orgId)
        .maybeSingle();
      if (error) throw error;
      return data
        ? {
            plan: data.plan,
            periodicite: data.periodicite as AccesPaye["periodicite"],
            periodeFin: data.periode_fin,
            expire: data.expire,
          }
        : null;
    },
    async creerPaiement(p) {
      const { data, error } = await admin
        .from("paiements")
        .insert({
          org_id: p.orgId,
          plan: p.plan,
          periodicite: p.periodicite,
          montant: p.montant,
          devise: p.devise,
          mode: p.mode,
          cree_par: p.userId,
        })
        .select("id")
        .single();
      if (error) throw error;
      return data.id;
    },
    async lierCharge(paiementId, chargeId) {
      const { error } = await admin.from("paiements").update({ charge_id: chargeId }).eq("id", paiementId);
      if (error) throw error;
    },
    async appliquer(c) {
      const { data, error } = await admin.rpc("bictorys_appliquer_paiement", {
        p_paiement: c.paiementId,
        p_transaction: c.transactionId,
        p_reussi: c.reussi,
        // Un montant absent ne correspond à rien : la base répond « montant_different ».
        p_montant: c.montant ?? -1,
        p_devise: c.devise ?? "",
      });
      if (error) throw error;
      return data as string;
    },
  };
}
