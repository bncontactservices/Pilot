// Les douze diapositives de la présentation client. Leurs textes, en français et en anglais, sont dans textes.ts : une
// présentation est un document éditorial, pas une interface. Elle s'adresse à une directrice de programme d'ONG, une
// unité de gestion de projet, un cabinet de suivi-évaluation ou une fondation : ce qui fonctionne aujourd'hui, comment
// démarrer, ce que ça coûte. Aucune fonction n'y figure si elle n'est pas livrée (sinon : « Bientôt »), aucune donnée
// n'y est présentée comme mesurée, et les visuels sont les vrais composants de l'application sur le projet exemple.

import {
  ArrowRight,
  Check,
  FileSpreadsheet,
  Globe,
  Mail,
  MessageCircle,
  Paperclip,
  Smartphone,
  UsersRound,
  WifiOff,
} from "lucide-react";
import type { ReactNode } from "react";
import { GanttComposantes } from "~/components/app/composantes/GanttComposantes";
import { CarteKpi } from "~/components/app/kpi/CarteKpi";
import { TauxAvancement } from "~/components/app/TauxAvancement";
import { Logo, LogoMark } from "~/components/brand/Logo";
import { Diapo } from "~/components/deck/Diapo";
import { textesDeck } from "~/components/deck/textes";
import { CadreNavigateur } from "~/components/landing/CadreNavigateur";
import { FenetreHero } from "~/components/landing/FenetreHero";
import { VisuelDispersion, VisuelFlou, VisuelRapports } from "~/components/landing/Probleme";
import { VisuelRapport } from "~/components/landing/VisuelsSolution";
import { Badge } from "~/components/ui/badge";
import { DUREE_ESSAI_JOURS, LIMITES_PLAN, NOM_PRODUIT } from "~/lib/constants";
import { DATE_DEMO, indicateursDemo } from "~/lib/demo-landing";
import { planningDemo, TAUX_DEMO } from "~/lib/demo-deck";
import { env } from "~/lib/env";
import { localeIntl } from "~/lib/format";
import { formaterEuros, prixAffiche } from "~/lib/tarifs";
import { cn } from "~/lib/utils";

type Props = { actif: boolean; date: string; pour: string | null };

const accent = "font-serif font-semibold text-accent italic";

const fcfa = (n: number) => textesDeck().offre.fcfa(new Intl.NumberFormat(localeIntl()).format(n));

/** Mention « Bientôt » : une fonction annoncée, pas encore livrée (même règle que la landing). */
function Bientot({ surSombre = false }: { surSombre?: boolean }) {
  return (
    <span
      className={cn(
        "ml-[0.4rem] inline-flex rounded-full px-[0.5rem] py-[0.05rem] align-middle font-mono text-[0.65rem] font-semibold uppercase",
        surSombre ? "bg-white/15 text-white" : "bg-subtle text-navy ring-1 ring-border",
      )}
    >
      {textesDeck().bientot}
    </span>
  );
}

/** 1. Titre */
function Titre({ actif, date, pour }: Props) {
  const x = textesDeck().titre;
  return (
    <Diapo n={1} etiquette={x.etiquette} sombre actif={actif} titre={`${NOM_PRODUIT}, ${x.baseline}`}>
      <div className="grid flex-1 grid-cols-[1.05fr_1fr] items-center gap-[3rem]">
        <div className="grid gap-[1.5rem]">
          <div data-a>
            <Logo ton="sombre" className="origin-left scale-[1.5]" />
          </div>
          <h2 data-a className="text-[3.3rem] leading-[1.04] font-extrabold">
            {x.debut}
            <em className={accent + " text-[1.12em]"}>{x.mot}</em>
            {x.fin}
          </h2>
          <p data-a className="max-w-[31rem] text-[1.15rem] text-white/80">
            {x.sousTitre}
          </p>
          {pour && (
            <p data-a className="flex flex-wrap items-baseline gap-[0.6rem] text-[1.05rem]">
              <span className="font-mono text-[0.75rem] tracking-wider text-accent uppercase">{x.preparePour}</span>
              <span className="font-bold">{pour}</span>
            </p>
          )}
          <p data-a className="font-mono text-[0.95rem] text-white/80">
            {x.presentation} · {date}
          </p>
        </div>
        <div data-a className="origin-right scale-[0.84]">
          <FenetreHero />
        </div>
      </div>
    </Diapo>
  );
}

/** 2. Le constat */
function Constat({ actif }: Props) {
  const x = textesDeck().constat;
  const visuels = [VisuelDispersion, VisuelRapports, VisuelFlou];
  const cartes = x.cartes.map((carte, i) => ({ ...carte, Visuel: visuels[i]! }));
  return (
    <Diapo n={2} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <h2 data-a className="max-w-[62rem] font-serif text-[2.6rem] leading-[1.1] font-semibold text-navy italic">
        {x.titre}
      </h2>
      <ul className="mt-[1.8rem] grid grid-cols-3 gap-[1.4rem]">
        {cartes.map(({ Visuel, titre, texte }) => (
          <li key={titre} data-a className="flex flex-col gap-[0.8rem] rounded-[1.6rem] bg-card p-[1.4rem] shadow-card">
            <div className="grid h-[9rem] place-items-center overflow-hidden">
              <div className="w-[14rem]">
                <Visuel />
              </div>
            </div>
            <h3 className="text-[1.15rem] font-extrabold text-navy">{titre}</h3>
            <p className="text-[0.9rem] text-muted-foreground">{texte}</p>
          </li>
        ))}
      </ul>
      <p data-a className="mt-auto rounded-[1.2rem] bg-navy px-[1.4rem] py-[1rem] text-[0.95rem] text-white/90">
        <span className="mr-[0.6rem] font-mono text-[0.7rem] tracking-wider text-accent uppercase">
          {x.sceneEtiquette}
        </span>
        {x.scene}
      </p>
    </Diapo>
  );
}

/** 3. Le cycle complet */
function Cycle({ actif }: Props) {
  const x = textesDeck().cycle;
  const etapes: { verbe: string; elements: ReactNode[] }[] = x.etapes.map((e, i) => ({
    verbe: e.verbe,
    elements:
      i === x.etapes.length - 1
        ? [
            ...e.elements,
            <>
              {x.rapportEmail}
              <Bientot />
            </>,
          ]
        : e.elements,
  }));
  return (
    <Diapo n={3} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <h2 data-a className="max-w-[60rem] text-[2.4rem] leading-[1.08] font-extrabold text-navy">
        {x.titre}
      </h2>
      <ol className="mt-[2rem] grid flex-1 grid-cols-4 content-start divide-x divide-border">
        {etapes.map((e, i) => (
          <li
            key={e.verbe}
            data-a
            className={cn("grid content-start gap-[1rem]", i === 0 ? "pr-[1.4rem]" : "px-[1.4rem]")}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[1rem] font-semibold text-accent-ink">0{i + 1}</span>
              {i < etapes.length - 1 && <ArrowRight className="size-[1.1rem] text-muted-foreground" aria-hidden />}
            </div>
            <h3 className="font-serif text-[1.8rem] leading-none font-semibold text-navy italic">{e.verbe}</h3>
            <ul className="grid gap-[0.65rem]">
              {e.elements.map((el, j) => (
                <li key={j} className="flex gap-[0.5rem] text-[0.92rem] leading-snug">
                  <Check className="mt-[0.2rem] size-[0.95rem] shrink-0 text-status-ok-ink" aria-hidden />
                  <span>{el}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <p data-a className="mt-auto text-[0.88rem] text-muted-foreground">
        {x.note}
      </p>
    </Diapo>
  );
}

/** 4. Piloter */
function Piloter({ actif }: Props) {
  const x = textesDeck().piloter;
  const points = x.points;
  return (
    <Diapo n={4} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <div className="grid flex-1 grid-cols-[0.9fr_1.1fr] items-center gap-[3rem]">
        <div className="grid gap-[1.4rem]">
          <h2 data-a className="text-[2.4rem] leading-[1.08] font-extrabold text-navy">
            {x.titre}
          </h2>
          <ol className="grid gap-[1rem]">
            {points.map(([titre, texte], i) => (
              <li key={titre} data-a className="flex gap-[1rem]">
                <span className="grid size-[2.2rem] shrink-0 place-items-center rounded-full bg-navy font-mono text-[0.85rem] font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="font-bold text-navy">{titre}</p>
                  <p className="text-[0.92rem] text-muted-foreground">{texte}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div data-a>
          <CadreNavigateur
            titre={x.fenetre}
            etiquette={textesDeck().donneesDemo}
            className="shadow-card-hover ring-border"
          >
            <div className="grid grid-cols-2 gap-[0.9rem]">
              {indicateursDemo()
                .slice(0, 2)
                .map(({ kpi, evaluation, serie }) => (
                  <CarteKpi key={kpi.id} kpi={kpi} evaluation={evaluation} serie={serie} peutSaisir={false} />
                ))}
            </div>
          </CadreNavigateur>
        </div>
      </div>
    </Diapo>
  );
}

/** 5. Planifier */
function Planifier({ actif }: Props) {
  const x = textesDeck().planifier;
  const cadre = x.cadre;
  return (
    <Diapo n={5} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <div className="grid flex-1 grid-cols-[20rem_1fr] gap-[2.5rem]">
        <div className="grid content-start gap-[1.2rem]">
          <h2 data-a className="text-[2.2rem] leading-[1.08] font-extrabold text-navy">
            {x.titre}
          </h2>
          <ol data-a className="grid gap-[0.55rem]" aria-label={x.exempleCadre}>
            {cadre.map((n, i) => (
              <li
                key={n.type}
                className="grid gap-[0.15rem] border-l-2 border-navy/30 pl-[0.8rem]"
                style={{ marginLeft: `${i * 0.9}rem` }}
              >
                <span className="font-mono text-[0.68rem] tracking-wider text-accent-ink uppercase">{n.type}</span>
                <span className="text-[0.86rem] leading-snug font-semibold text-navy">{n.texte}</span>
                {n.indicateur && (
                  <span className="mt-[0.2rem] w-fit rounded-full bg-navy px-[0.6rem] py-[0.1rem] text-[0.72rem] font-semibold text-white">
                    {x.indicateur} : {n.indicateur}
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p data-a className="text-[0.86rem] text-muted-foreground">
            {x.complement}
          </p>
        </div>
        <figure data-a className="grid content-center gap-[0.6rem] [&_svg]:!min-w-0">
          <figcaption className="flex items-center justify-between gap-[1rem]">
            <span className="font-bold text-navy">{x.gantt}</span>
            <Badge variante="exemple">{textesDeck().donneesDemo}</Badge>
          </figcaption>
          <GanttComposantes planning={planningDemo()} aujourdhui={DATE_DEMO} />
        </figure>
      </div>
    </Diapo>
  );
}

/** 6. Sur le terrain */
function Terrain({ actif }: Props) {
  const x = textesDeck().terrain;
  const icones = [Smartphone, WifiOff, FileSpreadsheet, Paperclip, UsersRound];
  const points = x.points.map((point, i) => ({ ...point, Icone: icones[i]! }));
  return (
    <Diapo n={6} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <div className="grid flex-1 grid-cols-[19rem_1fr] items-center gap-[3.5rem]">
        <TelephoneSaisie />
        <div className="grid content-center gap-[1.3rem]">
          <h2 data-a className="text-[2.4rem] leading-[1.08] font-extrabold text-navy">
            {x.titre}
          </h2>
          <ul className="grid grid-cols-2 gap-x-[2rem] gap-y-[1.1rem]">
            {points.map(({ Icone, titre, texte }) => (
              <li key={titre} data-a className="flex gap-[0.8rem]">
                <span className="grid size-[2.3rem] shrink-0 place-items-center rounded-[0.8rem] bg-navy/10 text-navy">
                  <Icone className="size-[1.15rem]" aria-hidden />
                </span>
                <div>
                  <p className="font-bold text-navy">{titre}</p>
                  <p className="text-[0.88rem] text-muted-foreground">{texte}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Diapo>
  );
}

/** Téléphone : l'écran de saisie hors ligne, reconstitué avec les libellés de l'application. Décoratif (le texte voisin dit la même chose). */
function TelephoneSaisie() {
  const x = textesDeck().terrain.telephone;
  const champ = (libelle: string, valeur: string, mono = false) => (
    <div className="grid gap-[0.2rem]">
      <span className="text-[0.62rem] font-semibold text-muted-foreground">{libelle}</span>
      <span
        className={cn(
          "rounded-[0.55rem] border border-input bg-card px-[0.6rem] py-[0.4rem] text-[0.75rem] font-semibold text-navy",
          mono && "font-mono",
        )}
      >
        {valeur}
      </span>
    </div>
  );
  return (
    <div data-a aria-hidden className="mx-auto w-[16.5rem] rounded-[2.6rem] bg-navy p-[0.7rem] shadow-card-hover">
      <div className="grid gap-[0.7rem] overflow-hidden rounded-[2rem] bg-sand px-[0.9rem] pt-[1.4rem] pb-[1.2rem]">
        <div className="rounded-[0.8rem] bg-status-warn/15 px-[0.7rem] py-[0.5rem] text-[0.66rem] leading-snug text-status-warn-ink">
          <p className="flex items-center gap-[0.4rem] font-bold">
            <WifiOff className="size-[0.8rem]" />
            {x.horsLigne}
          </p>
          <p>{x.attente}</p>
        </div>
        <p className="text-[0.95rem] font-extrabold text-navy">{x.nouvelle}</p>
        {champ(x.indicateur, x.indicateurValeur)}
        {champ(x.date, x.dateValeur, true)}
        {champ(x.valeur, "14", true)}
        {champ(x.commentaire, x.commentaireValeur)}
        <span className="mt-[0.2rem] rounded-[0.7rem] bg-navy py-[0.55rem] text-center text-[0.78rem] font-bold text-white">
          {x.enregistrer}
        </span>
      </div>
    </div>
  );
}

/** 7. Rendre compte */
function RendreCompte({ actif }: Props) {
  const x = textesDeck().rendreCompte;
  const points: { titre: ReactNode; texte: string }[] = [
    ...x.points,
    {
      titre: (
        <>
          {x.rapportEmail}
          <Bientot />
        </>
      ),
      texte: x.rapportEmailTexte,
    },
  ];
  return (
    <Diapo n={7} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <div className="grid flex-1 grid-cols-[1.1fr_0.9fr] items-center gap-[3rem]">
        <div className="grid content-center gap-[1.2rem]">
          <h2 data-a className="text-[2.4rem] leading-[1.08] font-extrabold text-navy">
            {x.titre}
          </h2>
          <ul className="grid gap-[0.85rem]">
            {points.map((p, i) => (
              <li key={i} data-a className="grid grid-cols-[1.4rem_1fr] gap-[0.6rem]">
                <Check className="mt-[0.2rem] size-[1.05rem] text-status-ok-ink" aria-hidden />
                <div>
                  <p className="font-bold text-navy">{p.titre}</p>
                  <p className="text-[0.88rem] text-muted-foreground">{p.texte}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-[1.2rem]">
          <div data-a className="rounded-[1.4rem] bg-card p-[1.3rem] shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-[0.6rem]">
              <p className="text-[0.95rem] font-extrabold text-navy">{x.projet}</p>
              <Badge variante="exemple">{textesDeck().donneesDemo}</Badge>
            </div>
            <p className="mt-[0.2rem] mb-[0.9rem] text-[0.8rem] text-muted-foreground">{x.avancementAu}</p>
            <TauxAvancement
              resultats={TAUX_DEMO.resultats}
              physique={TAUX_DEMO.physique}
              financier={TAUX_DEMO.financier}
              avecAide
            />
          </div>
          <div data-a className="mx-auto w-[22rem]">
            <VisuelRapport />
          </div>
        </div>
      </div>
    </Diapo>
  );
}

/** 8. Démarrer */
function Demarrer({ actif }: Props) {
  const x = textesDeck().demarrer;
  const etapes = x.etapes;
  return (
    <Diapo n={8} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <h2 data-a className="max-w-[60rem] text-[2.4rem] leading-[1.08] font-extrabold text-navy">
        {x.titre}
      </h2>
      <p data-a className="mt-[0.8rem] text-[1.1rem] text-muted-foreground">
        {x.essai(DUREE_ESSAI_JOURS)}
      </p>
      <ol className="relative mt-[3rem] grid grid-cols-4 gap-[1.8rem]">
        <span aria-hidden className="absolute top-[1.6rem] right-[6%] left-[6%] h-[2px] bg-navy/20" />
        {etapes.map((e, i) => (
          <li key={e.titre} data-a className="relative grid content-start gap-[0.9rem]">
            <span
              className={cn(
                "grid size-[3.2rem] place-items-center rounded-full font-mono text-[1.15rem] font-bold",
                i === etapes.length - 1 ? "bg-accent text-accent-foreground" : "bg-navy text-white",
              )}
            >
              {i + 1}
            </span>
            <p className="text-[1.35rem] leading-tight font-extrabold text-navy">{e.titre}</p>
            <p className="text-[1rem] text-muted-foreground">{e.texte}</p>
          </li>
        ))}
      </ol>
      <p data-a className="mt-auto rounded-[1.2rem] bg-navy px-[1.4rem] py-[1rem] text-[1rem] text-white/90">
        <span className="mr-[0.6rem] font-mono text-[0.72rem] tracking-wider text-accent uppercase">
          {x.rienPerduEtiquette}
        </span>
        {x.rienPerdu}
      </p>
    </Diapo>
  );
}

/** 9. Vos données */
function Donnees({ actif }: Props) {
  const x = textesDeck().donnees;
  const garanties = x.garanties;
  return (
    <Diapo n={9} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <h2 data-a className="max-w-[60rem] text-[2.4rem] leading-[1.08] font-extrabold text-navy">
        {x.titre}
      </h2>
      <div className="mt-[2.2rem] grid grid-cols-[1fr_1.2fr] items-start gap-[2.6rem]">
        <div data-a className="grid content-start gap-[1.5rem] rounded-[1.8rem] bg-navy p-[2rem] text-white">
          <div>
            <p className="font-mono text-[0.75rem] tracking-wider text-accent uppercase">{x.cloisonnementEtiquette}</p>
            <p className="mt-[0.5rem] text-[1.5rem] leading-snug font-bold">{x.cloisonnement}</p>
            <p className="mt-[0.5rem] text-[1rem] text-white/80">{x.cloisonnementTexte}</p>
          </div>
          <div className="border-t border-white/15 pt-[1.3rem]">
            <p className="font-mono text-[0.75rem] tracking-wider text-accent uppercase">{x.chiffrementEtiquette}</p>
            <p className="mt-[0.5rem] text-[1rem] text-white/85">{x.chiffrement}</p>
          </div>
        </div>
        <ul className="grid content-start gap-[1.5rem] pt-[0.4rem]">
          {garanties.map(([titre, texte]) => (
            <li key={titre} data-a className="grid grid-cols-[1.6rem_1fr] gap-[0.7rem]">
              <Check className="mt-[0.25rem] size-[1.2rem] text-status-ok-ink" aria-hidden />
              <div>
                <p className="text-[1.15rem] font-bold text-navy">{titre}</p>
                <p className="text-[1rem] text-muted-foreground">{texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Diapo>
  );
}

/** 10. L'offre */
function Offre({ actif }: Props) {
  const x = textesDeck().offre;
  const plans = [
    { cle: "starter" as const, nom: "Starter", texte: x.starter },
    { cle: "pro" as const, nom: "Pro", texte: x.pro, vedette: true },
  ];
  const limites = (cle: "starter" | "pro") => {
    const l = LIMITES_PLAN[cle];
    return [x.projets(l.projects!), x.kpis(l.kpis!), x.utilisateurs(l.users!), ...(cle === "pro" ? [x.roles] : [])];
  };
  return (
    <Diapo n={10} etiquette={x.etiquette} actif={actif} titre={x.titreLu}>
      <h2 data-a className="text-[2.4rem] leading-[1.08] font-extrabold text-navy">
        {x.titre}
      </h2>
      <div className="mt-[1.6rem] grid grid-cols-3 items-stretch gap-[1.3rem]">
        {plans.map((p) => {
          const mensuel = prixAffiche(p.cle, false);
          const annuel = prixAffiche(p.cle, true);
          return (
            <div
              key={p.cle}
              data-a
              className={cn(
                "grid content-start gap-[0.7rem] rounded-[1.6rem] p-[1.5rem]",
                p.vedette ? "bg-navy text-white" : "bg-card shadow-card",
              )}
            >
              <p className={cn("text-[1.3rem] font-extrabold", !p.vedette && "text-navy")}>{p.nom}</p>
              <p className={cn("text-[0.88rem]", p.vedette ? "text-white/80" : "text-muted-foreground")}>{p.texte}</p>
              <p className={cn("font-mono text-[2.2rem] leading-none font-semibold", !p.vedette && "text-navy")}>
                {formaterEuros(mensuel.mensuelEur)}
                <span
                  className={cn(
                    "ml-[0.3rem] font-sans text-[0.85rem] font-normal",
                    p.vedette ? "text-white/70" : "text-muted-foreground",
                  )}
                >
                  {x.parMois}
                </span>
              </p>
              <p className={cn("text-[0.8rem]", p.vedette ? "text-white/75" : "text-muted-foreground")}>
                {x.equivalent(
                  fcfa(mensuel.mensuelFcfa),
                  formaterEuros(annuel.mensuelEur),
                  formaterEuros(annuel.totalAnnuelEur ?? 0),
                )}
              </p>
              <ul className="grid gap-[0.35rem] pt-[0.3rem]">
                {limites(p.cle).map((l) => (
                  <li key={l} className="flex items-center gap-[0.5rem] text-[0.9rem]">
                    <Check
                      className={cn("size-[0.95rem]", p.vedette ? "text-accent" : "text-status-ok-ink")}
                      aria-hidden
                    />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        <div data-a className="grid content-start gap-[0.7rem] rounded-[1.6rem] bg-card p-[1.5rem] shadow-card">
          <p className="text-[1.3rem] font-extrabold text-navy">Enterprise</p>
          <p className="text-[0.88rem] text-muted-foreground">{x.enterprise}</p>
          <p className="font-mono text-[1.8rem] leading-none font-semibold text-navy">{x.surDevis}</p>
          <ul className="grid gap-[0.35rem] pt-[0.3rem]">
            {x.enterpriseInclus.map((l) => (
              <li key={l} className="flex items-center gap-[0.5rem] text-[0.9rem]">
                <Check className="size-[0.95rem] text-status-ok-ink" aria-hidden />
                {l}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div data-a className="mt-auto grid gap-[0.4rem] text-[0.92rem]">
        <p>
          <b className="text-navy">{x.essai(DUREE_ESSAI_JOURS)}</b>
          {x.essaiSuite}
          <b className="text-navy">{x.accompagne}</b>
          {x.accompagneSuite}
        </p>
        <p className="text-muted-foreground">{x.inclus}</p>
      </div>
    </Diapo>
  );
}

/** 11. Le fondateur */
function Fondateur({ actif }: Props) {
  const x = textesDeck().fondateur;
  const parcours = x.parcours;
  return (
    <Diapo n={11} etiquette={x.etiquette} sombre actif={actif} titre={x.titreLu}>
      <div className="grid flex-1 content-center">
        <div className="grid max-w-[64rem] gap-[1.3rem]">
          <div>
            <h2 data-a className="text-[2.6rem] leading-[1.05] font-extrabold">
              {x.debut}
              <em className={accent}>{x.mot}</em>
              {x.fin}
            </h2>
            <p data-a className="mt-[0.6rem] text-[1.15rem] text-white/85">
              {x.texte(NOM_PRODUIT)}
            </p>
          </div>
          <dl className="grid gap-[0.7rem]">
            {parcours.map((p) => (
              <div key={p.quand} data-a className="grid grid-cols-[8.5rem_1fr] gap-[1rem] text-[0.95rem]">
                <dt className="font-mono text-[0.8rem] text-accent">{p.quand}</dt>
                <dd className="text-white/90">{p.texte}</dd>
              </div>
            ))}
          </dl>
          <p data-a className="border-t border-white/15 pt-[0.8rem] text-[0.78rem] text-white/65">
            {x.mention(NOM_PRODUIT)}
          </p>
        </div>
      </div>
    </Diapo>
  );
}

/** 12. Prochaine étape */
function ProchaineEtape({ actif }: Props) {
  const x = textesDeck().prochaine;
  const site = env.siteUrl?.replace(/^https?:\/\//, "");
  const offres = [
    x.demo,
    { titre: x.accompagne, texte: x.accompagneTexte(DUREE_ESSAI_JOURS, site ? `${site}/inscription` : null) },
    x.pilote,
  ];
  return (
    <Diapo n={12} etiquette={x.etiquette} sombre actif={actif} titre={x.titreLu}>
      <h2 data-a className="max-w-[56rem] text-[2.7rem] leading-[1.06] font-extrabold">
        {x.debut(NOM_PRODUIT)}
        <em className={accent}>{x.mot}</em>
        {x.fin}
      </h2>
      <p data-a className="mt-[0.9rem] max-w-[52rem] text-[1.15rem] text-white/80">
        {x.texte}
      </p>
      <div className="mt-[2.2rem] grid grid-cols-3 gap-[1.4rem]">
        {offres.map((o, i) => (
          <div
            key={o.titre}
            data-a
            className="grid content-start gap-[0.8rem] rounded-[1.6rem] border border-white/15 bg-white/[0.06] p-[1.8rem]"
          >
            <span className="font-mono text-[0.85rem] text-accent">0{i + 1}</span>
            <p className="text-[1.45rem] leading-tight font-extrabold">{o.titre}</p>
            <p className="text-[1rem] break-words text-white/80">{o.texte}</p>
          </div>
        ))}
      </div>
      <div
        data-a
        className="mt-auto flex flex-wrap items-center gap-[2rem] border-t border-white/15 pt-[1.2rem] text-[1rem]"
      >
        <LogoMark className="size-[2.4rem]" />
        {env.contactEmail && (
          <span className="flex items-center gap-[0.5rem]">
            <Mail className="size-[1.1rem] text-accent" aria-hidden />
            {env.contactEmail}
          </span>
        )}
        {env.whatsappNumber && (
          <span className="flex items-center gap-[0.5rem]">
            <MessageCircle className="size-[1.1rem] text-accent" aria-hidden />
            {x.whatsapp} +{env.whatsappNumber}
          </span>
        )}
        {site && (
          <span className="flex items-center gap-[0.5rem]">
            <Globe className="size-[1.1rem] text-accent" aria-hidden />
            {site}
          </span>
        )}
      </div>
    </Diapo>
  );
}

export const DIAPOS = [
  Titre,
  Constat,
  Cycle,
  Piloter,
  Planifier,
  Terrain,
  RendreCompte,
  Demarrer,
  Donnees,
  Offre,
  Fondateur,
  ProchaineEtape,
] as const;
/** Titres courts des diapositives, annoncés aux lecteurs d'écran, dans la langue affichée. */
export const titresDiapos = (): readonly string[] => textesDeck().titres;
