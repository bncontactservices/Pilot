import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { useGestionErreur } from "~/components/app/LimitePlan";
import { Badge } from "~/components/ui/badge";
import { Bandeau } from "~/components/ui/banner";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { useOrg } from "~/hooks/useContexteOrg";
import { LIMITES_PLAN } from "~/lib/constants";
import { formaterDate } from "~/lib/format";
import {
  clesPaiement,
  formaterPrix,
  montantMensuelDepuisAnnuel,
  type PaiementHistorique,
  payer,
  type Periodicite,
  periodeEnCours,
  type PlanPayant,
  type PlanProposable,
  useAccesPaye,
  useEtatPaiement,
  useHistoriquePaiements,
} from "~/lib/paiement";

/** Après un paiement, on interroge la base toutes les 2,5 s, au plus 40 s, le temps que Bictorys confirme. */
const INTERVALLE_CONFIRMATION_MS = 2500;
const DELAI_CONFIRMATION_MS = 40_000;
/** Un paiement confirmé depuis moins de 30 minutes est celui dont on revient. */
const PAIEMENT_RECENT_MS = 30 * 60_000;

/**
 * Paiement en ligne par Bictorys (DECISIONS §54). Réservé aux administrateurs et absent tant que le serveur ne confirme pas
 * que le paiement en ligne est configuré : aucun bouton qui ne marcherait pas. La facturation par virement reste décrite
 * dans la carte « Plan ».
 */
export function CarteAbonnement() {
  const org = useOrg();
  if (!org.estAdmin) return null;
  return <Contenu />;
}

function Contenu() {
  const { t } = useTranslation();
  const org = useOrg();
  const orgId = org.organisation.id;
  const queryClient = useQueryClient();
  const gererErreur = useGestionErreur();
  const [params] = useSearchParams();
  const etat = useEtatPaiement(true);
  const acces = useAccesPaye(orgId);
  const historique = useHistoriquePaiements(orgId, true);
  const [periodicite, setPeriodicite] = useState<Periodicite>("mensuelle");
  const retour = params.get("paiement");
  const [confirmationLente, setConfirmationLente] = useState(false);
  // Heure d'arrivée sur la page : un paiement confirmé peu avant est celui dont on revient.
  const [montage] = useState(() => Date.now());

  const dernier = historique.data?.[0];
  const confirme = !!dernier?.paye_le && montage - Date.parse(dernier.paye_le) < PAIEMENT_RECENT_MS;
  // Retour de la page de paiement : le plan change quand Bictorys a confirmé le paiement (quelques secondes).
  const enAttente = retour === "succes" && historique.isSuccess && !confirme;
  useEffect(() => {
    if (!enAttente) return;
    const debut = Date.now();
    const minuteur = setInterval(() => {
      void queryClient.invalidateQueries({ queryKey: ["contexte-org"] });
      void queryClient.invalidateQueries({ queryKey: clesPaiement.acces(orgId) });
      void queryClient.invalidateQueries({ queryKey: clesPaiement.historique(orgId) });
      if (Date.now() - debut > DELAI_CONFIRMATION_MS) setConfirmationLente(true);
    }, INTERVALLE_CONFIRMATION_MS);
    return () => clearInterval(minuteur);
  }, [enAttente, queryClient, orgId]);
  const annonce = useRef(false);
  useEffect(() => {
    if (retour !== "succes" || !confirme || !dernier?.periode_fin || annonce.current) return;
    annonce.current = true;
    void queryClient.invalidateQueries({ queryKey: ["contexte-org"] });
    toast.success(
      t("abonnement.confirme", {
        plan: t(`plans.${dernier.plan}`),
        date: formaterDate(acces.data?.periode_fin ?? dernier.periode_fin, "d MMMM yyyy"),
      }),
    );
  }, [retour, confirme, dernier, acces.data, queryClient, t]);

  const redirection = useMutation({
    mutationFn: ({ url }: { url: string }) => {
      window.location.assign(url);
      return Promise.resolve();
    },
  });
  const demarrer = useMutation({
    mutationFn: ({ plan, periode }: { plan: PlanPayant; periode: Periodicite }) => payer(plan, periode),
    onSuccess: ({ url }) => redirection.mutate({ url }),
    onError: gererErreur,
  });

  const disponible = etat.data?.disponible === true ? etat.data : null;
  const periodes = useMemo(
    () => (["mensuelle", "annuelle"] as const).filter((p) => disponible?.plans.some((o) => o.periodicite === p)),
    [disponible],
  );
  const periodeChoisie = periodes.includes(periodicite) ? periodicite : (periodes[0] ?? periodicite);

  if (etat.isPending || acces.isPending || historique.isPending) return null;
  const paiements = historique.data ?? [];
  // Rien à montrer : pas de paiement en ligne configuré et jamais de paiement.
  if (!disponible && paiements.length === 0 && !retour) return null;

  const a = acces.data ?? null;
  const enCours = periodeEnCours(a) ? a : null;
  // Pendant une période payée, on ne propose que de la prolonger ; un plan enterprise ne se paie pas en ligne.
  const propositions =
    org.organisation.plan === "enterprise"
      ? []
      : (disponible?.plans.filter((p) => p.periodicite === periodeChoisie && (!enCours || p.plan === enCours.plan)) ??
        []);
  const occupe = demarrer.isPending || redirection.isPending;

  return (
    <Card id="abonnement">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="inline-flex items-center gap-2">
            <CreditCard className="size-5" aria-hidden />
            {t("abonnement.titre")}
          </CardTitle>
          {disponible?.mode === "test" && <Badge variante="vigilance">Test</Badge>}
        </div>
        <CardDescription>{t("abonnement.description")}</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4">
        {disponible?.mode === "test" && <Bandeau variante="vigilance">{t("abonnement.mode_test")}</Bandeau>}
        {retour === "echec" && <Bandeau>{t("abonnement.retour_echec")}</Bandeau>}
        {enAttente && (
          <Bandeau role="status">{confirmationLente ? t("abonnement.lent") : t("abonnement.retour_succes")}</Bandeau>
        )}

        {a && (
          <div className="grid gap-1 rounded-2xl bg-sand px-4 py-3">
            {enCours ? (
              <>
                <p className="font-semibold text-navy">
                  {t("abonnement.paye_jusquau", {
                    plan: t(`plans.${enCours.plan}`),
                    date: formaterDate(enCours.periode_fin, "d MMMM yyyy"),
                  })}
                </p>
                <p className="text-sm text-muted-foreground">{t("abonnement.sans_prelevement")}</p>
              </>
            ) : (
              <p className="text-sm">
                {t("abonnement.periode_terminee", {
                  plan: t(`plans.${a.plan}`),
                  date: formaterDate(a.periode_fin, "d MMMM yyyy"),
                })}
              </p>
            )}
          </div>
        )}

        {propositions.length > 0 && (
          <div className="grid gap-3">
            {periodes.length > 1 && (
              <fieldset className="flex flex-wrap items-center gap-2">
                <legend className="mb-1 text-sm font-semibold text-foreground">{t("abonnement.duree")}</legend>
                {periodes.map((p) => (
                  <label
                    key={p}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                  >
                    <input
                      type="radio"
                      name="periodicite"
                      className="sr-only"
                      value={p}
                      checked={periodeChoisie === p}
                      onChange={() => setPeriodicite(p)}
                    />
                    {t(`abonnement.periodicites.${p}`)}
                  </label>
                ))}
              </fieldset>
            )}
            <ul className="grid gap-3 sm:grid-cols-2">
              {propositions.map((p) => (
                <li key={p.plan} className="grid content-between gap-3 rounded-2xl border border-border bg-card p-4">
                  <div className="grid gap-1">
                    <h3 className="text-lg font-bold text-navy">{t(`plans.${p.plan}`)}</h3>
                    <Prix proposition={p} />
                    <Limites plan={p.plan} />
                  </div>
                  <Button
                    onClick={() => demarrer.mutate({ plan: p.plan, periode: p.periodicite })}
                    chargement={demarrer.isPending && demarrer.variables?.plan === p.plan}
                    disabled={occupe}
                  >
                    {redirection.isPending
                      ? t("abonnement.redirection")
                      : t(enCours ? "abonnement.prolonger" : "abonnement.payer", { plan: t(`plans.${p.plan}`) })}
                  </Button>
                </li>
              ))}
            </ul>
            {enCours && <p className="text-sm text-muted-foreground">{t("abonnement.changement_plan")}</p>}
          </div>
        )}

        {paiements.length > 0 && <Historique paiements={paiements} />}
      </CardContent>
    </Card>
  );
}

function Prix({ proposition: p }: { proposition: PlanProposable }) {
  const { t } = useTranslation();
  return (
    <>
      <p className="font-mono text-xl font-semibold text-navy tabular">
        {t(p.periodicite === "mensuelle" ? "abonnement.par_mois" : "abonnement.par_an", {
          prix: formaterPrix(p.montant, p.devise),
        })}
      </p>
      {p.periodicite === "annuelle" && (
        <p className="text-sm text-muted-foreground">
          {t("abonnement.equivalent", { prix: formaterPrix(montantMensuelDepuisAnnuel(p.montant), p.devise) })}
        </p>
      )}
    </>
  );
}

function Limites({ plan }: { plan: PlanPayant }) {
  const { t } = useTranslation();
  const l = LIMITES_PLAN[plan];
  return (
    <p className="text-sm text-muted-foreground">
      {[
        t("abonnement.projets", { count: l.projects ?? 0 }),
        t("abonnement.indicateurs", { count: l.kpis ?? 0 }),
        t("abonnement.utilisateurs", { count: l.users ?? 0 }),
      ].join(", ")}
    </p>
  );
}

function Historique({ paiements }: { paiements: PaiementHistorique[] }) {
  const { t } = useTranslation();
  return (
    <section className="grid gap-2" aria-labelledby="historique-paiements">
      <h3 id="historique-paiements" className="text-sm font-semibold text-foreground">
        {t("abonnement.historique")}
      </h3>
      <ul className="grid gap-2">
        {paiements.map((p) => (
          <li key={p.id} className="grid gap-0.5 rounded-xl border border-border px-3 py-2 text-sm">
            <span className="inline-flex flex-wrap items-center gap-2">
              {t("abonnement.ligne_historique", {
                date: p.paye_le ? formaterDate(p.paye_le, "d MMM yyyy") : "",
                plan: t(`plans.${p.plan}`),
                duree: t(`abonnement.periodicites.${p.periodicite}`),
                montant: formaterPrix(p.montant, p.devise),
              })}
              {p.mode === "test" && <Badge variante="vigilance">Test</Badge>}
            </span>
            {p.periode_debut && p.periode_fin && (
              <span className="text-muted-foreground">
                {t("abonnement.periode", {
                  debut: formaterDate(p.periode_debut, "d MMM yyyy"),
                  fin: formaterDate(p.periode_fin, "d MMM yyyy"),
                })}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
