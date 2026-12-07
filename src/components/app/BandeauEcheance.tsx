import { CalendarClock, CreditCard } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Bandeau } from "~/components/ui/banner";
import { useOrg } from "~/hooks/useContexteOrg";
import { ALERTE_ECHEANCE_JOURS } from "~/lib/constants";
import { formaterDate, joursRestants } from "~/lib/format";
import { periodeEnCours, useAccesPaye, useEtatPaiement } from "~/lib/paiement";

/**
 * Fin prochaine d'une période payée en ligne (DECISIONS §54) : il n'y a pas de prélèvement automatique, donc on prévient
 * tous les membres à partir de J-7. Le lien « Prolonger » n'apparaît que pour un administrateur, et seulement si le serveur
 * confirme que le paiement en ligne est disponible. Un plan changé à la main depuis (virement, enterprise) n'est pas concerné.
 */
export function BandeauEcheance() {
  const { t } = useTranslation();
  const org = useOrg();
  const { plan } = org.organisation;
  const acces = useAccesPaye(org.organisation.id, plan === "starter" || plan === "pro");
  const periode = periodeEnCours(acces.data) && acces.data.plan === plan ? acces.data : null;
  const jours = periode ? joursRestants(periode.periode_fin) : null;
  const proche = jours !== null && jours <= ALERTE_ECHEANCE_JOURS;
  const paiement = useEtatPaiement(org.estAdmin && proche);
  if (!periode || !proche) return null;

  const nomPlan = t(`plans.${periode.plan}`);
  const date = formaterDate(periode.periode_fin, "d MMMM");
  return (
    <Bandeau variante="vigilance" className="flex-wrap items-center">
      <CalendarClock aria-hidden />
      <p className="min-w-0 flex-1">
        {jours === 0
          ? t("echeance.fin_aujourdhui", { plan: nomPlan })
          : t("echeance.fin_dans", { count: jours, plan: nomPlan, date })}{" "}
        {t(org.estAdmin ? "echeance.suite_admin" : "echeance.suite_membre")}
      </p>
      {paiement.data?.disponible && (
        <Link
          to="/app/parametres#abonnement"
          className="lift inline-flex items-center gap-1.5 rounded-lg font-semibold underline underline-offset-4"
        >
          <CreditCard className="size-4" aria-hidden />
          {t("echeance.prolonger")}
        </Link>
      )}
    </Bandeau>
  );
}
