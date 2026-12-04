import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { type Langue, langueCourante } from "~/lib/langue";
import { getSupabase } from "~/lib/supabase";

/**
 * Garde dans le profil la langue dans laquelle la personne utilise l'application : les e-mails qu'elle reçoit (rapport de
 * suivi programmé) sont rédigés dans cette langue. Écrit seulement quand la langue affichée diffère de celle du profil ;
 * sans réseau, l'écriture échoue sans bruit et sera refaite à la prochaine ouverture.
 */
export function useLangueProfil(profil: { id: string; langue: Langue }): void {
  useTranslation(); // nouveau rendu au changement de langue
  const langue = langueCourante();
  const enregistree = useRef<Langue>(profil.langue);
  useEffect(() => {
    if (langue === enregistree.current) return;
    enregistree.current = langue;
    void getSupabase()
      .from("profiles")
      .update({ langue })
      .eq("id", profil.id)
      .then(({ error }) => {
        if (error) enregistree.current = profil.langue;
      });
  }, [langue, profil.id, profil.langue]);
}
