// Données de démonstration de la présentation client (/deck) : le planning et les taux du projet exemple « Eau,
// hygiène et assainissement », repris du contenu que la base charge dans tout projet exemple (migrations des Lots 2
// et 3b), datés autour de la date de référence fixe de la landing. Fictives et étiquetées comme telles à l'écran.
// Les taux passent par les mêmes fonctions que l'application : rien n'est recalculé à la main.

import { moyenneTaux, tauxPhysique } from "./avancement";
import { construirePlanning, type ActivitePlan, type ComposantePlan } from "./composantes";
import { DATE_DEMO, INDICATEURS_DEMO } from "./demo-landing";
import { isoDepuisJour, numeroJour } from "./kpi";

const jour = (decalage: number) => isoDepuisJour(numeroJour(DATE_DEMO) + decalage);

type DefActivite = [intitule: string, debut: number, fin: number, statut: ActivitePlan["statut"], pct: number];

/** Composantes et activités du projet exemple (décalages en jours par rapport à DATE_DEMO, comme dans la migration). */
const DEFINITION: { nom: string; responsable: string; activites: DefActivite[] }[] = [
  {
    nom: "Accès à l'eau potable",
    responsable: "Ingénieur hydraulicien",
    activites: [
      ["Diagnostic des forages en panne", -150, -100, "termine", 100],
      ["Réhabilitation des forages - lot 1", -120, -30, "termine", 100],
      ["Réhabilitation des forages - lot 2", -20, 80, "en_cours", 20],
      ["Formation des artisans réparateurs", -90, -60, "termine", 100],
    ],
  },
  {
    nom: "Gouvernance des points d'eau",
    responsable: "Animateur social",
    activites: [["Mise en place des comités de gestion", -100, -20, "termine", 100]],
  },
  {
    nom: "Hygiène et assainissement",
    responsable: "Chargé d'infrastructures",
    activites: [
      ["Séances de sensibilisation à l'hygiène", -200, 150, "en_cours", 57],
      ["Appui à la construction des latrines", -90, 60, "en_cours", 60],
    ],
  },
  {
    nom: "Suivi-évaluation et capitalisation",
    responsable: "Responsable S&E",
    activites: [
      ["Enquête de satisfaction des usagers", 30, 60, "reporte", 0],
      ["Atelier de capitalisation des acquis", 70, 100, "a_faire", 0],
    ],
  },
];

const COMPOSANTES: ComposantePlan[] = [];
const ACTIVITES: ActivitePlan[] = [];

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
  COMPOSANTES.push({
    id,
    nom: def.nom,
    responsable: def.responsable,
    date_debut: jour(debut - 14),
    date_fin: jour(fin + 14),
    statut,
    ordre: i + 1,
  });
  def.activites.forEach(([intitule, d, f, s, pct], j) =>
    ACTIVITES.push({
      id: `${id}a${j + 1}`,
      intitule,
      date_debut: jour(d),
      date_fin: jour(f),
      statut: s,
      pct_realisation: pct,
      composante_id: id,
    }),
  );
});

export const PLANNING_DEMO = construirePlanning(COMPOSANTES, ACTIVITES, DATE_DEMO);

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
