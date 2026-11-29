// Les douze diapositives de la présentation client. Le texte est écrit en français ici (comme les pages légales) : une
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
import { CadreNavigateur } from "~/components/landing/CadreNavigateur";
import { FenetreHero } from "~/components/landing/FenetreHero";
import { VisuelDispersion, VisuelFlou, VisuelRapports } from "~/components/landing/Probleme";
import { VisuelRapport } from "~/components/landing/VisuelsSolution";
import { Badge } from "~/components/ui/badge";
import { BASELINE, DUREE_ESSAI_JOURS, LIMITES_PLAN, NOM_PRODUIT } from "~/lib/constants";
import { DATE_DEMO, INDICATEURS_DEMO } from "~/lib/demo-landing";
import { PLANNING_DEMO, TAUX_DEMO } from "~/lib/demo-deck";
import { env } from "~/lib/env";
import { formaterEuros, prixAffiche } from "~/lib/tarifs";
import { cn } from "~/lib/utils";

type Props = { actif: boolean; date: string; pour: string | null };

const accent = "font-serif font-semibold text-accent italic";

/** Le fondateur, d'après son CV public (fourni par lui le 28 novembre 2026). */
const FONDATEUR = { nom: "Boubacar NDIR", initiales: "BN" };

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

/** Mention « Bientôt » : une fonction annoncée, pas encore livrée (même règle que la landing). */
function Bientot({ surSombre = false }: { surSombre?: boolean }) {
  return (
    <span
      className={cn(
        "ml-[0.4rem] inline-flex rounded-full px-[0.5rem] py-[0.05rem] align-middle font-mono text-[0.65rem] font-semibold uppercase",
        surSombre ? "bg-white/15 text-white" : "bg-subtle text-navy ring-1 ring-border",
      )}
    >
      Bientôt
    </span>
  );
}

/** 1. Titre */
function Titre({ actif, date, pour }: Props) {
  return (
    <Diapo n={1} etiquette="Présentation" sombre actif={actif} titre={`${NOM_PRODUIT}, ${BASELINE}`}>
      <div className="grid flex-1 grid-cols-[1.05fr_1fr] items-center gap-[3rem]">
        <div className="grid gap-[1.5rem]">
          <div data-a>
            <Logo ton="sombre" className="origin-left scale-[1.5]" />
          </div>
          <h2 data-a className="text-[3.3rem] leading-[1.04] font-extrabold">
            Pilotez vos projets avec des données <em className={accent + " text-[1.12em]"}>fiables</em>, en temps réel.
          </h2>
          <p data-a className="max-w-[31rem] text-[1.15rem] text-white/80">
            Tout le suivi-évaluation d’un projet, du cadre logique au rapport du bailleur, dans une application simple,
            pensée pour les équipes d’Afrique de l’Ouest.
          </p>
          {pour && (
            <p data-a className="flex flex-wrap items-baseline gap-[0.6rem] text-[1.05rem]">
              <span className="font-mono text-[0.75rem] tracking-wider text-accent uppercase">Préparé pour</span>
              <span className="font-bold">{pour}</span>
            </p>
          )}
          <p data-a className="font-mono text-[0.95rem] text-white/80">
            {FONDATEUR.nom}, fondateur · {date}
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
  const cartes = [
    {
      Visuel: VisuelDispersion,
      titre: "Des données dispersées",
      texte: "Excel sur un poste, WhatsApp sur un autre, des e-mails égarés : personne n’a la version à jour.",
    },
    {
      Visuel: VisuelRapports,
      titre: "Des rapports qui prennent des heures",
      texte: "Chaque rapport de bailleur se reconstruit à la main, chiffre par chiffre.",
    },
    {
      Visuel: VisuelFlou,
      titre: "Des décisions à l’aveugle",
      texte: "Sans vue claire de l’avancement, les retards se découvrent trop tard.",
    },
  ];
  return (
    <Diapo n={2} etiquette="Le constat" actif={actif} titre="Données dispersées, rapports longs, décisions aveugles">
      <h2 data-a className="max-w-[62rem] font-serif text-[2.6rem] leading-[1.1] font-semibold text-navy italic">
        Vos données sont dispersées. Vos rapports prennent des heures. Vos décisions manquent de visibilité.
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
          Scène type, à titre d’illustration
        </span>
        Lundi, 17 h. Le rapport du bailleur est attendu demain matin. Les chiffres sont dans trois fichiers Excel, un
        groupe WhatsApp et la boîte mail de l’équipe terrain : il faut tout recompter.
      </p>
    </Diapo>
  );
}

/** 3. Le cycle complet */
function Cycle({ actif }: Props) {
  const etapes: { verbe: string; elements: ReactNode[] }[] = [
    {
      verbe: "Planifier",
      elements: [
        "Cadre logique : objectifs, résultats, activités",
        "Plan de travail annuel",
        "Phases, étapes et jalons",
        "Composantes en diagramme de Gantt",
        "Zones d’intervention et carte",
      ],
    },
    {
      verbe: "Mettre en œuvre",
      elements: [
        "Saisie des indicateurs, même hors ligne",
        "Import de vos fichiers Excel et CSV",
        "Réalisations avec preuves jointes",
        "Budget et dépenses",
        "Acteurs et bénéficiaires",
      ],
    },
    {
      verbe: "Piloter",
      elements: [
        "Tableau de bord en temps réel",
        "Chaque indicateur face à sa trajectoire",
        "Prochaines étapes créées depuis une alerte",
        "Taux de résultats, physique et financier",
        "Programmes de plusieurs projets",
      ],
    },
    {
      verbe: "Rendre compte",
      elements: [
        "Rapport PDF du projet",
        "Rapport PDF consolidé d’un programme",
        "États d’avancement figés à une date",
        "Documents du projet au même endroit",
        <>
          Rapport de suivi par e-mail
          <Bientot />
        </>,
      ],
    },
  ];
  return (
    <Diapo n={3} etiquette="Le cycle complet" actif={actif} titre="Tout le cycle du projet, au même endroit">
      <h2 data-a className="max-w-[60rem] text-[2.4rem] leading-[1.08] font-extrabold text-navy">
        Tout le cycle du projet, au même endroit, pour toute l’équipe.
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
        Tout ce qui figure ici fonctionne aujourd’hui dans l’application, sauf la mention « Bientôt ».
      </p>
    </Diapo>
  );
}

/** 4. Piloter */
function Piloter({ actif }: Props) {
  const points = [
    [
      "Un tableau de bord en temps réel",
      "Dès qu’une valeur est enregistrée, l’évolution face à la cible se met à jour sur les écrans de toute l’équipe.",
    ],
    [
      "Chaque indicateur dit où il en est",
      "Valeur, cible, écart à la trajectoire attendue, et un statut : sur la trajectoire, vigilance ou en retard.",
    ],
    [
      "Une alerte devient une action",
      "Sur un indicateur en vigilance ou en retard, une prochaine étape se crée en un clic, avec un responsable et une échéance.",
    ],
  ];
  return (
    <Diapo n={4} etiquette="Piloter" actif={actif} titre="Piloter : savoir à tout moment où en est chaque indicateur">
      <div className="grid flex-1 grid-cols-[0.9fr_1.1fr] items-center gap-[3rem]">
        <div className="grid gap-[1.4rem]">
          <h2 data-a className="text-[2.4rem] leading-[1.08] font-extrabold text-navy">
            Savoir à tout moment où en est chaque indicateur.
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
            titre="Pilot M&E - Tableau de bord"
            etiquette="Données de démonstration"
            className="shadow-card-hover ring-border"
          >
            <div className="grid grid-cols-2 gap-[0.9rem]">
              {INDICATEURS_DEMO.slice(0, 2).map(({ kpi, evaluation, serie }) => (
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
  const cadre = [
    { type: "Objectif global", texte: "Améliorer la santé des populations rurales par l’accès à l’eau et à l’hygiène" },
    { type: "Objectif spécifique", texte: "Améliorer l’accès durable à l’eau potable des ménages" },
    { type: "Résultat", texte: "Les points d’eau existants sont réhabilités et fonctionnent durablement" },
    { type: "Activité", texte: "Réhabilitation des forages - lot 2", indicateur: "Forages réhabilités" },
  ];
  return (
    <Diapo n={5} etiquette="Planifier" actif={actif} titre="Planifier : du cadre logique au planning de l’équipe">
      <div className="grid flex-1 grid-cols-[20rem_1fr] gap-[2.5rem]">
        <div className="grid content-start gap-[1.2rem]">
          <h2 data-a className="text-[2.2rem] leading-[1.08] font-extrabold text-navy">
            Du cadre logique au planning de l’équipe.
          </h2>
          <ol data-a className="grid gap-[0.55rem]" aria-label="Exemple de cadre logique">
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
                    Indicateur : {n.indicateur}
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p data-a className="text-[0.86rem] text-muted-foreground">
            Chaque indicateur se rattache à son niveau du cadre logique. Plan de travail annuel, phases et jalons, zones
            d’intervention sur carte complètent la planification.
          </p>
        </div>
        <figure data-a className="grid content-center gap-[0.6rem] [&_svg]:!min-w-0">
          <figcaption className="flex items-center justify-between gap-[1rem]">
            <span className="font-bold text-navy">Composantes et activités, en diagramme de Gantt</span>
            <Badge variante="exemple">Données de démonstration</Badge>
          </figcaption>
          <GanttComposantes planning={PLANNING_DEMO} aujourdhui={DATE_DEMO} />
        </figure>
      </div>
    </Diapo>
  );
}

/** 6. Sur le terrain */
function Terrain({ actif }: Props) {
  const points = [
    {
      Icone: Smartphone,
      titre: "Saisie sur téléphone",
      texte: "Un indicateur, une date, une valeur, un commentaire. Une valeur inhabituelle demande confirmation.",
    },
    {
      Icone: WifiOff,
      titre: "Même sans réseau",
      texte: "Les saisies restent sur l’appareil et partent dès que la connexion revient.",
    },
    {
      Icone: FileSpreadsheet,
      titre: "Vos fichiers Excel et CSV",
      texte: "Colonnes associées, aperçu, chaque ligne vérifiée avant l’import, rapport des erreurs.",
    },
    {
      Icone: Paperclip,
      titre: "Réalisations et preuves",
      texte: "Quantité, lieu, date, et les pièces qui le prouvent : photos, procès-verbaux, listes de présence.",
    },
    {
      Icone: UsersRound,
      titre: "Bénéficiaires",
      texte: "Effectifs par sexe et par tranche d’âge, sans aucune fiche nominative.",
    },
  ];
  return (
    <Diapo n={6} etiquette="Sur le terrain" actif={actif} titre="Sur le terrain : saisir, même sans réseau">
      <div className="grid flex-1 grid-cols-[19rem_1fr] items-center gap-[3.5rem]">
        <TelephoneSaisie />
        <div className="grid content-center gap-[1.3rem]">
          <h2 data-a className="text-[2.4rem] leading-[1.08] font-extrabold text-navy">
            Sur le terrain : saisir, même sans réseau.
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
            Vous êtes hors ligne.
          </p>
          <p>2 saisies attendent d’être envoyées.</p>
        </div>
        <p className="text-[0.95rem] font-extrabold text-navy">Nouvelle saisie</p>
        {champ("Indicateur", "Forages réhabilités")}
        {champ("Date", "02/07/2026", true)}
        {champ("Valeur", "14", true)}
        {champ("Commentaire", "Forage réceptionné, PV joint")}
        <span className="mt-[0.2rem] rounded-[0.7rem] bg-navy py-[0.55rem] text-center text-[0.78rem] font-bold text-white">
          Enregistrer
        </span>
      </div>
    </div>
  );
}

/** 7. Rendre compte */
function RendreCompte({ actif }: Props) {
  const points: { titre: ReactNode; texte: string }[] = [
    {
      titre: "Rapport PDF du projet",
      texte: "Logo de l’organisation, période, indicateurs, graphiques et commentaires.",
    },
    {
      titre: "Rapport consolidé d’un programme",
      texte: "Plusieurs projets, leurs taux d’avancement et leurs points d’attention, dans un seul PDF.",
    },
    {
      titre: "États d’avancement figés",
      texte: "Les taux d’une date sont gardés tels quels : d’un rapport à l’autre, on compare sans recalculer.",
    },
    {
      titre: "Budget et dépenses",
      texte: "Par poste et par année, avec le taux financier ; un dépassement est signalé en toutes lettres.",
    },
    {
      titre: (
        <>
          Rapport de suivi par e-mail, programmé
          <Bientot />
        </>
      ),
      texte: "Chaque membre choisit de recevoir le point sur ses projets.",
    },
  ];
  return (
    <Diapo n={7} etiquette="Rendre compte" actif={actif} titre="Rendre compte : le rapport du bailleur en un clic">
      <div className="grid flex-1 grid-cols-[1.1fr_0.9fr] items-center gap-[3rem]">
        <div className="grid content-center gap-[1.2rem]">
          <h2 data-a className="text-[2.4rem] leading-[1.08] font-extrabold text-navy">
            Le rapport du bailleur, en un clic.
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
              <p className="text-[0.95rem] font-extrabold text-navy">Projet exemple - Eau, hygiène et assainissement</p>
              <Badge variante="exemple">Données de démonstration</Badge>
            </div>
            <p className="mt-[0.2rem] mb-[0.9rem] text-[0.8rem] text-muted-foreground">Avancement au 2 juillet 2026</p>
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
  const etapes = [
    { titre: "Une démonstration", texte: "30 minutes, sur vos propres indicateurs et votre cadre logique." },
    {
      titre: "Le Démarrage accompagné",
      texte:
        "Une heure avec le fondateur : votre fichier Excel importé, vos indicateurs reliés au cadre logique. Objectif : votre premier rapport PDF à la fin de la séance.",
    },
    {
      titre: "Votre équipe",
      texte: "Formée en 30 minutes, chacun avec son rôle : administrateur, éditeur ou lecteur.",
    },
    {
      titre: "Un plan, quand vous êtes prêts",
      texte: "Facture et virement. Vos données et vos réglages restent en place.",
    },
  ];
  return (
    <Diapo n={8} etiquette="Démarrer" actif={actif} titre="Démarrer en quatre étapes, sans projet informatique">
      <h2 data-a className="max-w-[60rem] text-[2.4rem] leading-[1.08] font-extrabold text-navy">
        Démarrer en quatre étapes, sans projet informatique.
      </h2>
      <p data-a className="mt-[0.8rem] text-[1.1rem] text-muted-foreground">
        Essai gratuit de {DUREE_ESSAI_JOURS} jours, sans carte bancaire. Aucune installation : un navigateur suffit, sur
        ordinateur comme sur téléphone.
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
          Rien n’est perdu
        </span>
        À la fin de l’essai, vos données restent consultables et exportables en PDF ; la saisie reprend dès l’activation
        d’un plan.
      </p>
    </Diapo>
  );
}

/** 9. Vos données */
function Donnees({ actif }: Props) {
  const garanties = [
    ["Rôles", "Administrateur, éditeur, lecteur ; les dépenses sont réservées aux administrateurs."],
    ["Documents privés", "Les pièces jointes sont stockées dans un espace privé et ouvertes par un lien temporaire."],
    ["Aucune fiche nominative", "Les bénéficiaires sont comptés par effectifs, jamais personne par personne."],
    ["Réversibilité", "À la fin de l’essai, vos données restent consultables et exportables en PDF."],
  ];
  return (
    <Diapo n={9} etiquette="Vos données" actif={actif} titre="Vos données restent les vôtres, et restent protégées">
      <h2 data-a className="max-w-[60rem] text-[2.4rem] leading-[1.08] font-extrabold text-navy">
        Vos données restent les vôtres, et restent protégées.
      </h2>
      <div className="mt-[2.2rem] grid grid-cols-[1fr_1.2fr] items-start gap-[2.6rem]">
        <div data-a className="grid content-start gap-[1.5rem] rounded-[1.8rem] bg-navy p-[2rem] text-white">
          <div>
            <p className="font-mono text-[0.75rem] tracking-wider text-accent uppercase">Cloisonnement</p>
            <p className="mt-[0.5rem] text-[1.5rem] leading-snug font-bold">
              Chaque organisation ne voit que ses propres données.
            </p>
            <p className="mt-[0.5rem] text-[1rem] text-white/80">
              La séparation est appliquée par la base de données elle-même, pas seulement par l’application.
            </p>
          </div>
          <div className="border-t border-white/15 pt-[1.3rem]">
            <p className="font-mono text-[0.75rem] tracking-wider text-accent uppercase">Chiffrement et hébergement</p>
            <p className="mt-[0.5rem] text-[1rem] text-white/85">
              Échanges chiffrés (HTTPS). Données chiffrées au repos, hébergées dans l’Union européenne (Irlande).
            </p>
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
  const plans = [
    { cle: "starter" as const, nom: "Starter", texte: "Pour démarrer avec un projet." },
    { cle: "pro" as const, nom: "Pro", texte: "Pour piloter plusieurs projets en équipe.", vedette: true },
  ];
  const limites = (cle: "starter" | "pro") => {
    const l = LIMITES_PLAN[cle];
    return [
      `${l.projects} projet${l.projects! > 1 ? "s" : ""}`,
      `${l.kpis} KPI par projet`,
      `${l.users} utilisateur${l.users! > 1 ? "s" : ""}`,
      ...(cle === "pro" ? ["Invitations et rôles"] : []),
    ];
  };
  return (
    <Diapo n={10} etiquette="L’offre" actif={actif} titre="Une offre simple : Starter, Pro et Enterprise">
      <h2 data-a className="text-[2.4rem] leading-[1.08] font-extrabold text-navy">
        Une offre simple.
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
                  / mois
                </span>
              </p>
              <p className={cn("text-[0.8rem]", p.vedette ? "text-white/75" : "text-muted-foreground")}>
                ≈ {fcfa(mensuel.mensuelFcfa)} par mois (indicatif). En annuel : {formaterEuros(annuel.mensuelEur)} /
                mois, soit {formaterEuros(annuel.totalAnnuelEur ?? 0)} par an.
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
          <p className="text-[0.88rem] text-muted-foreground">Pour les grandes organisations et les programmes.</p>
          <p className="font-mono text-[1.8rem] leading-none font-semibold text-navy">Sur devis</p>
          <ul className="grid gap-[0.35rem] pt-[0.3rem]">
            {["Projets, KPI et utilisateurs sur mesure", "Échange direct avec l’équipe"].map((l) => (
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
          <b className="text-navy">Essai de {DUREE_ESSAI_JOURS} jours</b> avec toutes les fonctions Pro, sans carte
          bancaire, <b className="text-navy">Démarrage accompagné inclus</b> : une heure avec le fondateur pour importer
          vos données. Facturation par virement, activée par notre équipe.
        </p>
        <p className="text-muted-foreground">
          Inclus dans tous les plans : export PDF en un clic, import Excel et CSV, tableau de bord en temps réel.
        </p>
      </div>
    </Diapo>
  );
}

/** 11. Le fondateur */
function Fondateur({ actif }: Props) {
  const parcours = [
    {
      quand: "Depuis 2024",
      texte:
        "Responsable suivi-évaluation à l’APROSI : dispositif de suivi-évaluation, indicateurs et tableaux de bord de la Direction générale.",
    },
    {
      quand: "2023 - 2024",
      texte:
        "Consultant statisticien et suivi-évaluation chez Maarifa Consulting : évaluations et enquêtes pour GIZ, USAID, Oxfam, Speak Up Africa, MEDA et Teranga Capital.",
    },
    {
      quand: "2020 - 2022",
      texte: "Risques, conformité et contrôle permanent chez Afrika Bank.",
    },
    {
      quand: "Formation",
      texte:
        "Master 2 en économétrie appliquée (UADB) ; certifications en suivi-évaluation (AFD), en MEAL d’urgence (Save the Children) et en Power BI.",
    },
  ];
  return (
    <Diapo n={11} etiquette="Le fondateur" sombre actif={actif} titre={`Le fondateur : ${FONDATEUR.nom}`}>
      <div className="grid flex-1 grid-cols-[15rem_1fr] items-center gap-[3.5rem]">
        <div
          data-a
          className="grid size-[14rem] place-items-center rounded-full bg-white/10 ring-4 ring-accent/60"
          role="img"
          aria-label={`Initiales de ${FONDATEUR.nom}`}
        >
          <span className="text-[4.6rem] font-extrabold tracking-tight">{FONDATEUR.initiales}</span>
        </div>
        <div className="grid gap-[1.1rem]">
          <div>
            <h2 data-a className="text-[2.6rem] leading-[1.05] font-extrabold">
              {FONDATEUR.nom}
            </h2>
            <p data-a className="mt-[0.4rem] text-[1.15rem] text-white/85">
              Fondateur de {NOM_PRODUIT}. Un praticien du suivi-évaluation et du pilotage par les données, qui construit
              lui-même l’outil.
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
            Organisations citées au titre du parcours du fondateur : ce ne sont pas des clients de {NOM_PRODUIT}.
          </p>
        </div>
      </div>
    </Diapo>
  );
}

/** 12. Prochaine étape */
function ProchaineEtape({ actif }: Props) {
  const site = env.siteUrl?.replace(/^https?:\/\//, "");
  const offres = [
    { titre: "Une démonstration de 30 minutes", texte: "Sur vos propres indicateurs, au moment qui vous convient." },
    {
      titre: "Le Démarrage accompagné",
      texte: site
        ? `Une heure pour repartir avec votre premier rapport PDF, inclus dans l’essai gratuit de ${DUREE_ESSAI_JOURS} jours : ${site}/inscription`
        : `Une heure pour repartir avec votre premier rapport PDF, inclus dans l’essai gratuit de ${DUREE_ESSAI_JOURS} jours.`,
    },
    {
      titre: "Le programme pilote",
      texte: "Vos retours orientent la suite du produit ; votre témoignage, seulement avec votre accord.",
    },
  ];
  return (
    <Diapo n={12} etiquette="Prochaine étape" sombre actif={actif} titre="Essayons Pilot M&E sur l’un de vos projets">
      <h2 data-a className="max-w-[56rem] text-[2.7rem] leading-[1.06] font-extrabold">
        Essayons {NOM_PRODUIT} sur l’un de <em className={accent}>vos</em> projets.
      </h2>
      <p data-a className="mt-[0.9rem] max-w-[52rem] text-[1.15rem] text-white/80">
        Envoyez-nous votre fichier Excel de suivi, tel qu’il est : la démonstration se fait avec lui.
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
        <span className="font-semibold">{FONDATEUR.nom}</span>
        {env.contactEmail && (
          <span className="flex items-center gap-[0.5rem]">
            <Mail className="size-[1.1rem] text-accent" aria-hidden />
            {env.contactEmail}
          </span>
        )}
        {env.whatsappNumber && (
          <span className="flex items-center gap-[0.5rem]">
            <MessageCircle className="size-[1.1rem] text-accent" aria-hidden />
            WhatsApp : +{env.whatsappNumber}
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
export const TITRES_DIAPOS = [
  "Titre",
  "Le constat",
  "Tout le cycle du projet",
  "Piloter",
  "Planifier",
  "Sur le terrain",
  "Rendre compte",
  "Démarrer",
  "Vos données",
  "L’offre",
  "Le fondateur",
  "Prochaine étape",
] as const;
