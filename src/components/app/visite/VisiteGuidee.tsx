// Visite guidée : une bulle présente chaque page à sa première ouverture ; le bouton « Présenter cette page » la rouvre.
// La bulle ne prend pas le focus quand elle s'ouvre seule (elle ne doit pas interrompre) ; ouverte à la demande, elle
// le prend, et le rend à la fermeture.

import { Check, CircleHelp, ShieldCheck, X } from "lucide-react";
import { createContext, type ReactNode, useContext, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import {
  doitPresenter,
  ecrireEtat,
  type EtatVisite,
  lireEtat,
  marquerVue,
  pageDepuisChemin,
  type PageVisite,
  stockageLocal,
} from "~/lib/visite";

type ContexteVisite = {
  page: PageVisite | null;
  affichee: boolean;
  coupee: boolean;
  /** Vrai quand la bulle a été ouverte par le bouton : elle prend alors le focus. */
  demandee: boolean;
  ouvrir: () => void;
  fermer: () => void;
  couper: () => void;
  reactiver: () => void;
};

const Contexte = createContext<ContexteVisite | null>(null);

function useVisite(): ContexteVisite | null {
  return useContext(Contexte);
}

export function VisiteProvider({ utilisateurId, children }: { utilisateurId: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const page = pageDepuisChemin(pathname);
  const [etat, setEtat] = useState<EtatVisite>(() => lireEtat(stockageLocal(), utilisateurId));
  const [affichee, setAffichee] = useState(false);
  const [demandee, setDemandee] = useState(false);
  const [pagePrecedente, setPagePrecedente] = useState<PageVisite | null | undefined>(undefined);

  // À chaque nouvelle page (ajustement pendant le rendu, sans effet) : la présenter si elle ne l'a jamais été.
  if (page !== pagePrecedente) {
    setPagePrecedente(page);
    setDemandee(false);
    if (doitPresenter(etat, page)) {
      setAffichee(true);
      setEtat(marquerVue(etat, page));
    } else {
      setAffichee(false);
    }
  }

  useEffect(() => {
    ecrireEtat(stockageLocal(), utilisateurId, etat);
  }, [etat, utilisateurId]);

  const valeur: ContexteVisite = {
    page,
    affichee: affichee && page !== null,
    coupee: etat.coupee,
    demandee,
    ouvrir: () => {
      if (!page) return;
      setAffichee(true);
      setDemandee(true);
    },
    fermer: () => setAffichee(false),
    couper: () => {
      setEtat({ ...etat, coupee: true });
      setAffichee(false);
    },
    reactiver: () => setEtat({ ...etat, coupee: false }),
  };
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

/** La bulle de présentation de la page affichée. */
export function BulleVisite() {
  const { t, i18n } = useTranslation();
  const visite = useVisite();
  const idTitre = useId();
  const titre = useRef<HTMLHeadingElement>(null);
  const focusAvant = useRef<HTMLElement | null>(null);
  const ouverte = Boolean(visite?.affichee && visite.page);
  const demandee = Boolean(visite?.demandee);

  // Ouverte à la demande : le focus va au titre, et revient ensuite là où il était.
  useEffect(() => {
    if (!ouverte || !demandee) return;
    focusAvant.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    titre.current?.focus();
    return () => {
      const avant = focusAvant.current;
      if (avant?.isConnected) avant.focus();
    };
  }, [ouverte, demandee]);

  if (!visite || !ouverte || !visite.page) return null;
  const base = `visite.pages.${visite.page}`;
  const points = [1, 2, 3].map((n) => `${base}.point${n}`).filter((cle) => i18n.exists(cle));
  const droits = i18n.exists(`${base}.droits`) ? t(`${base}.droits`) : null;

  return (
    <aside
      aria-labelledby={idTitre}
      onKeyDown={(e) => {
        if (e.key === "Escape") visite.fermer();
      }}
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 max-h-[70dvh] overflow-y-auto rounded-[1.5rem] bg-card p-5 shadow-card-hover ring-1 ring-border",
        "sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[25rem]",
        "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <p className="font-mono text-xs tracking-wider text-accent-ink uppercase">{t("visite.surtitre")}</p>
          <h2 id={idTitre} ref={titre} tabIndex={-1} className="text-lg font-extrabold text-navy outline-none">
            {t(`${base}.titre`)}
          </h2>
        </div>
        <Button
          variante="fantome"
          taille="icone"
          className="-mt-1 -mr-2 shrink-0"
          onClick={visite.fermer}
          aria-label={t("visite.fermer")}
        >
          <X aria-hidden />
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{t(`${base}.texte`)}</p>
      {points.length > 0 && (
        <ul className="mt-3 grid gap-2 text-sm">
          {points.map((cle) => (
            <li key={cle} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-status-ok-ink" aria-hidden />
              <span>{t(cle)}</span>
            </li>
          ))}
        </ul>
      )}
      {droits && (
        <p className="mt-3 flex gap-2 rounded-xl bg-subtle px-3 py-2 text-xs text-navy">
          <ShieldCheck className="mt-px size-4 shrink-0" aria-hidden />
          <span>
            <b>{t("visite.droits")} : </b>
            {droits}
          </span>
        </p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">{t("visite.rappel")}</p>
      {/* Sur téléphone : « Compris » en pleine largeur, au-dessus du lien ; sur écran large, côte à côte. */}
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button variante="lien" taille="sm" onClick={visite.coupee ? visite.reactiver : visite.couper}>
          {visite.coupee ? t("visite.reactiver") : t("visite.couper")}
        </Button>
        <Button taille="sm" className="w-full sm:w-auto" onClick={visite.fermer}>
          {t("visite.compris")}
        </Button>
      </div>
    </aside>
  );
}

/** « Présenter cette page » : dans le menu de navigation (barre latérale ou volet mobile) ou dans l'en-tête mobile. */
export function BoutonPresenterPage({
  apparence,
  avant,
}: {
  apparence: "menu" | "entete";
  /** Appelé avant l'ouverture (fermer le volet de navigation mobile). */
  avant?: () => void;
}) {
  const { t } = useTranslation();
  const visite = useVisite();
  if (!visite?.page) return null;
  const ouvrir = () => {
    avant?.();
    visite.ouvrir();
  };
  if (apparence === "entete") {
    return (
      <Button
        variante="fantome"
        taille="icone"
        className="text-white hover:bg-white/10"
        aria-label={t("visite.bouton")}
        onClick={ouvrir}
      >
        <CircleHelp className="size-5" aria-hidden />
      </Button>
    );
  }
  return (
    <button
      type="button"
      onClick={ouvrir}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-white/70 transition-colors duration-200 hover:bg-white/5 hover:text-white focus-visible:outline-accent"
    >
      <CircleHelp className="size-[1.125rem]" aria-hidden />
      {t("visite.bouton")}
    </button>
  );
}
