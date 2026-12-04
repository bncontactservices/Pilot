// Données de démonstration de la présentation client (/deck) : le planning et les taux du projet exemple « Eau,
// hygiène et assainissement », repris du contenu que la base charge dans tout projet exemple (migrations des Lots 2
// et 3b), datés autour de la date de référence fixe de la landing. Fictives et étiquetées comme telles à l'écran.
// Les taux passent par les mêmes fonctions que l'application : rien n'est recalculé à la main.

import { moyenneTaux, tauxPhysique } from "./avancement";
import { construirePlanning, type ActivitePlan, type ComposantePlan } from "./composantes";
import { DATE_DEMO, INDICATEURS_DEMO } from "./demo-landing";
import { isoDepuisJour, numeroJour } from "./kpi";
import { type Langue, langueCourante } from "./langue";

const jour = (decalage: number) => isoDepuisJour(numeroJour(DATE_DEMO) + decalage);

/** Texte en français et en anglais : la présentation suit la langue affichée. */
type Bilingue = Record<Langue, string>;
type DefActivite = [intitule: Bilingue, debut: number, fin: number, statut: ActivitePlan["statut"], pct: number];

/** Composantes et activités du projet exemple (décalages en jours par rapport à DATE_DEMO, comme dans la migration). */
const DEFINITION: { nom: Bilingue; responsable: Bilingue; activites: DefActivite[] }[] = [
  {
    nom: { fr: "Accès à l'eau potable", en: "Access to drinking water" },
    responsable: { fr: "Ingénieur hydraulicien", en: "Water engineer" },
    activites: [
      [{ fr: "Diagnostic des forages en panne", en: "Survey of broken boreholes" }, -150, -100, "termine", 100],
      [
        { fr: "Réhabilitation des forages - lot 1", en: "Borehole rehabilitation - batch 1" },
        -120,
        -30,
        "termine",
        100,
      ],
      [{ fr: "Réhabilitation des forages - lot 2", en: "Borehole rehabilitation - batch 2" }, -20, 80, "en_cours", 20],
      [{ fr: "Formation des artisans réparateurs", en: "Training of repair artisans" }, -90, -60, "termine", 100],
    ],
  },
  {
    nom: { fr: "Gouvernance des points d'eau", en: "Water point governance" },
    responsable: { fr: "Animateur social", en: "Community facilitator" },
    activites: [
      [
        { fr: "Mise en place des comités de gestion", en: "Setting up management committees" },
        -100,
        -20,
        "termine",
        100,
      ],
    ],
  },
  {
    nom: { fr: "Hygiène et assainissement", en: "Hygiene and sanitation" },
    responsable: { fr: "Chargé d'infrastructures", en: "Infrastructure officer" },
    activites: [
      [{ fr: "Séances de sensibilisation à l'hygiène", en: "Hygiene awareness sessions" }, -200, 150, "en_cours", 57],
      [{ fr: "Appui à la construction des latrines", en: "Support for latrine construction" }, -90, 60, "en_cours", 60],
    ],
  },
  {
    nom: { fr: "Suivi-évaluation et capitalisation", en: "Monitoring, evaluation and learning" },
    responsable: { fr: "Responsable S&E", en: "M&E officer" },
    activites: [
      [{ fr: "Enquête de satisfaction des usagers", en: "User satisfaction survey" }, 30, 60, "reporte", 0],
      [{ fr: "Atelier de capitalisation des acquis", en: "Lessons-learned workshop" }, 70, 100, "a_faire", 0],
    ],
  },
];

const COMPOSANTES: ComposantePlan[] = [];
const ACTIVITES: ActivitePlan[] = [];
const COMPOSANTES_EN: ComposantePlan[] = [];
const ACTIVITES_EN: ActivitePlan[] = [];

DEFINITION.forEach((def, i) => {
  const id = `c${i + 1}`;
  const debut = Math.min(...def.activites.map((a) => a[1]));
  const fin = Math.max(...def.activites.map((a) => a[2]));
  const statuts = def.activites.map((a) => a[3]);
  // Même règle que la migration du Lot 3b : statut de la composante déduit de ses activités, dates élargies de 14 jours.
  const statut: ComposantePlan["statut"] = statuts.every((s) => s === "termine")
    ? "termine"
    : statuts.some((s) => s === "en_cours" || s === "termine")
      ? "en_cours"
      : statuts.every((s) => s === "reporte")
        ? "reporte"
        : "a_faire";
  for (const langue of ["fr", "en"] as const) {
    (langue === "fr" ? COMPOSANTES : COMPOSANTES_EN).push({
      id,
      nom: def.nom[langue],
      responsable: def.responsable[langue],
      date_debut: jour(debut - 14),
      date_fin: jour(fin + 14),
      statut,
      ordre: i + 1,
    });
    def.activites.forEach(([intitule, d, f, s, pct], j) =>
      (langue === "fr" ? ACTIVITES : ACTIVITES_EN).push({
        id: `${id}a${j + 1}`,
        intitule: intitule[langue],
        date_debut: jour(d),
        date_fin: jour(f),
        statut: s,
        pct_realisation: pct,
        composante_id: id,
      }),
    );
  }
});

export const PLANNING_DEMO = construirePlanning(COMPOSANTES, ACTIVITES, DATE_DEMO);
const PLANNING_DEMO_EN = construirePlanning(COMPOSANTES_EN, ACTIVITES_EN, DATE_DEMO);

/** Planning du projet exemple dans la langue affichée. */
export function planningDemo(langue: Langue = langueCourante()) {
  return langue === "en" ? PLANNING_DEMO_EN : PLANNING_DEMO;
}

/** Budget du projet exemple (FCFA) et dépenses à la date de référence : de quoi calculer un taux financier. */
export const BUDGET_DEMO = 250_000_000;
export const DEPENSES_DEMO = 62_000_000;

/** Les trois taux d'avancement du projet exemple, calculés comme dans l'application (vue v_avancement). */
export const TAUX_DEMO = {
  resultats: moyenneTaux(
    INDICATEURS_DEMO.map(({ evaluation }) =>
      evaluation.valeur === null || evaluation.pourcent === null ? null : Math.min(100, evaluation.pourcent),
    ),
  ),
  physique: tauxPhysique(ACTIVITES).taux,
  financier: (100 * DEPENSES_DEMO) / BUDGET_DEMO,
};
