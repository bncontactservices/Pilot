import { useTranslation } from "react-i18next";
import { Link, type MetaFunction } from "react-router";
import { langueCourante } from "~/lib/langue";
import { cheminPublic } from "~/lib/pages-publiques";
import { metaPagePublique } from "~/lib/seo";
import { DansPilot, PageGuide, Tableau } from "./PageGuide";

// Même module pour /guides/rapport-bailleur et /en/guides/donor-report : la langue des balises vient de l'adresse.
export const meta: MetaFunction = ({ location }) => metaPagePublique("guideRapport", location.pathname);

export default function GuideRapport() {
  return langueCourante() === "en" ? <ContenuEn /> : <ContenuFr />;
}

function ContenuFr() {
  const { t } = useTranslation();
  return (
    <PageGuide
      guide="guideRapport"
      chapeau="Le rapport d’avancement montre au bailleur ce que le projet a fait, ce qu’il a obtenu et comment il s’adapte. Ce guide propose une structure, une façon de présenter les indicateurs et d’expliquer les écarts, et une liste de contrôle avant l’envoi."
    >
      <section>
        <h2>Commencer par le modèle du bailleur</h2>
        <p>
          Le bailleur fournit souvent un modèle de rapport et un calendrier, en général précisés dans la convention de
          financement. C’est la première référence&nbsp;: rubriques, longueur, annexes, format des tableaux et date
          limite. Les conseils qui suivent complètent ce modèle&nbsp;; ils ne le remplacent pas.
        </p>
      </section>

      <section>
        <h2>Les rubriques que l’on retrouve le plus souvent</h2>
        <ol>
          <li>
            <strong>Un résumé</strong> d’une page au plus&nbsp;: l’avancement, les résultats, les difficultés majeures
            et les décisions attendues du bailleur.
          </li>
          <li>
            <strong>Le contexte</strong>&nbsp;: ce qui a changé dans la zone ou chez les partenaires et qui touche le
            projet.
          </li>
          <li>
            <strong>L’avancement des activités</strong>, comparé au plan de travail de la période.
          </li>
          <li>
            <strong>Les résultats</strong>, avec le tableau des indicateurs.
          </li>
          <li>
            <strong>Les écarts</strong>, leurs causes et les mesures prises.
          </li>
          <li>
            <strong>Les risques</strong> et l’état des hypothèses du{" "}
            <Link to={cheminPublic("guideCadreLogique", "fr")}>cadre logique</Link>.
          </li>
          <li>
            <strong>La situation financière</strong>&nbsp;: budget, dépenses de la période et cumulées, taux
            d’exécution.
          </li>
          <li>
            <strong>Les prochaines étapes</strong> pour la période suivante.
          </li>
          <li>
            <strong>Les annexes</strong>&nbsp;: photos, listes de présence, procès-verbaux et autres preuves.
          </li>
        </ol>
      </section>

      <section>
        <h2>Présenter les indicateurs</h2>
        <p>
          Le tableau des indicateurs est le cœur du rapport. Pour chacun, donnez la valeur de base, la cible, la valeur
          atteinte à la fin de la période et, si possible, la valeur attendue à cette date. Un taux d’atteinte seul ne
          suffit pas&nbsp;: la moitié de la cible est un bon score à mi-parcours, un mauvais à la fin du projet.
        </p>
        <Tableau
          legende={t("guides.exemple")}
          entetes={["Indicateur", "Base", "Cible", "Atteint", "Attendu à ce jour", "Commentaire"]}
          lignes={[
            [
              "Forages réhabilités et fonctionnels",
              "0",
              "24",
              "10",
              "12",
              "Deux chantiers arrêtés par la saison des pluies\u00a0; reprise prévue le mois prochain",
            ],
            [
              "Comités de gestion formés et actifs",
              "0",
              "12",
              "7",
              "6",
              "En avance\u00a0: formations regroupées par commune",
            ],
            [
              "Ménages qui boivent l’eau d’un point d’eau amélioré",
              "40\u00a0%",
              "85\u00a0%",
              "52\u00a0%",
              "-",
              "Mesuré par l’enquête de mi-parcours",
            ],
          ]}
        />
        <p>
          Les <Link to={cheminPublic("guideIndicateurs", "fr")}>indicateurs bien définis</Link> facilitent ce
          tableau&nbsp;: avec une valeur de base, une cible et un mode de calcul clairs, les chiffres se lisent sans
          explication.
        </p>
      </section>

      <section>
        <h2>Expliquer les écarts</h2>
        <p>
          Un écart n’est pas en soi un échec. Ce qui pose problème, c’est un écart que le rapport n’explique pas. Pour
          chaque écart important, en retard comme en avance, donnez trois éléments&nbsp;:
        </p>
        <ul>
          <li>le constat chiffré (10 forages sur 12 attendus à cette date)&nbsp;;</li>
          <li>la cause (saison des pluies, retard de décaissement, changement de partenaire)&nbsp;;</li>
          <li>la mesure prise ou proposée, avec une échéance.</li>
        </ul>
        <p>
          Annoncez les difficultés tôt. Un bailleur informé en cours de période peut accepter d’ajuster un calendrier ou
          une cible&nbsp;; découvert au moment du rapport, le même retard est souvent plus difficile à défendre.
        </p>
      </section>

      <section>
        <h2>Préparer le rapport au fil de l’eau</h2>
        <p>
          Un rapport est bien plus rapide à rédiger quand les données sont réunies au fil de la période que lorsqu’il
          faut tout rassembler à l’échéance&nbsp;:
        </p>
        <ul>
          <li>
            saisissez les valeurs des indicateurs à la fréquence prévue, avec un commentaire quand un chiffre
            surprend&nbsp;;
          </li>
          <li>classez les preuves (photos, listes de présence, procès-verbaux) dès qu’elles sont produites&nbsp;;</li>
          <li>notez les décisions et les difficultés de chaque réunion d’équipe&nbsp;;</li>
          <li>rapprochez chaque mois l’avancement des activités et les dépenses.</li>
        </ul>
      </section>

      <section>
        <h2>Liste de contrôle avant l’envoi</h2>
        <ul>
          <li>Le rapport suit le modèle et les rubriques du bailleur.</li>
          <li>La période couverte est indiquée, et la même partout.</li>
          <li>Les chiffres du rapport narratif et ceux du rapport financier concordent.</li>
          <li>Chaque indicateur a sa valeur de base, sa cible et sa valeur atteinte.</li>
          <li>Chaque écart important est expliqué, avec une mesure.</li>
          <li>Les annexes citées sont jointes.</li>
          <li>Une personne qui ne l’a pas rédigé l’a relu.</li>
        </ul>
      </section>

      <DansPilot>
        <p>
          Le rapport PDF d’un projet se génère en un clic pour la période choisie. Il reprend le logo de l’organisation,
          une synthèse (progression globale et statut de chaque indicateur), le tableau des indicateurs (valeur, cible,
          avancement et écart à la trajectoire), un graphique par indicateur avec la cible et la trajectoire attendue,
          et les derniers commentaires saisis.
        </p>
        <p>
          Pour un programme, un rapport consolidé présente l’avancement des résultats, l’avancement physique et
          l’avancement financier de chaque projet, avec les points d’attention&nbsp;: résultats en retard, budget
          dépassé, étapes en retard.
        </p>
        <p>
          Ces PDF ne remplacent pas le modèle de votre bailleur&nbsp;: ils vous donnent des chiffres à jour et des
          graphiques à y reprendre. Les réalisations et leurs preuves jointes, le plan de travail annuel, le budget et
          les dépenses se suivent dans la même application.
        </p>
      </DansPilot>
    </PageGuide>
  );
}

function ContenuEn() {
  const { t } = useTranslation();
  return (
    <PageGuide
      guide="guideRapport"
      chapeau="A progress report shows the donor what the project has done, what it has achieved and how it is adapting. This guide suggests a structure, a way to present indicators and explain variances, and a checklist before sending."
    >
      <section>
        <h2>Start with the donor’s template</h2>
        <p>
          Donors often provide a report template and a schedule, usually set out in the funding agreement. That is the
          first reference: sections, length, annexes, table format and deadline. The advice below complements the
          template; it does not replace it.
        </p>
      </section>

      <section>
        <h2>The sections you will find most often</h2>
        <ol>
          <li>
            <strong>A summary</strong> of one page at most: progress, results, major difficulties and the decisions
            expected from the donor.
          </li>
          <li>
            <strong>The context</strong>: what has changed in the area or among partners that affects the project.
          </li>
          <li>
            <strong>Progress on activities</strong>, compared with the work plan for the period.
          </li>
          <li>
            <strong>Results</strong>, with the indicator table.
          </li>
          <li>
            <strong>Variances</strong>, their causes and the measures taken.
          </li>
          <li>
            <strong>Risks</strong> and the status of the{" "}
            <Link to={cheminPublic("guideCadreLogique", "en")}>logical framework</Link>’s assumptions.
          </li>
          <li>
            <strong>The financial situation</strong>: budget, spending for the period and to date, execution rate.
          </li>
          <li>
            <strong>Next steps</strong> for the following period.
          </li>
          <li>
            <strong>Annexes</strong>: photos, attendance lists, handover certificates and other evidence.
          </li>
        </ol>
      </section>

      <section>
        <h2>Presenting the indicators</h2>
        <p>
          The indicator table is the heart of the report. For each indicator, give the baseline, the target, the value
          reached at the end of the period and, if possible, the value expected by that date. An achievement rate alone
          is not enough: half the target is a good score at mid-term and a poor one at the end of the project.
        </p>
        <Tableau
          legende={t("guides.exemple")}
          entetes={["Indicator", "Baseline", "Target", "Reached", "Expected to date", "Comment"]}
          lignes={[
            [
              "Rehabilitated and working boreholes",
              "0",
              "24",
              "10",
              "12",
              "Two sites halted by the rainy season; work due to resume next month",
            ],
            [
              "Trained and active management committees",
              "0",
              "12",
              "7",
              "6",
              "Ahead of plan: training grouped by municipality",
            ],
            [
              "Households drinking from an improved water point",
              "40%",
              "85%",
              "52%",
              "-",
              "Measured by the mid-term survey",
            ],
          ]}
        />
        <p>
          <Link to={cheminPublic("guideIndicateurs", "en")}>Well-defined indicators</Link> make this table easier: with
          a clear baseline, target and calculation method, the figures speak for themselves.
        </p>
      </section>

      <section>
        <h2>Explaining variances</h2>
        <p>
          A variance is not a failure in itself. The problem is a variance the report does not explain. For each
          significant variance, behind or ahead of plan, give three things:
        </p>
        <ul>
          <li>the figures (10 boreholes out of the 12 expected by this date);</li>
          <li>the cause (rainy season, delayed disbursement, change of partner);</li>
          <li>the measure taken or proposed, with a deadline.</li>
        </ul>
        <p>
          Flag difficulties early. A donor informed during the period may agree to adjust a schedule or a target; found
          out at reporting time, the same delay is often harder to defend.
        </p>
      </section>

      <section>
        <h2>Preparing the report as you go</h2>
        <p>
          A report is much quicker to write when the data is gathered throughout the period than when everything has to
          be collected at the deadline:
        </p>
        <ul>
          <li>enter indicator values at the planned frequency, with a comment when a figure is surprising;</li>
          <li>file the evidence (photos, attendance lists, handover certificates) as soon as it is produced;</li>
          <li>note the decisions and difficulties from each team meeting;</li>
          <li>reconcile activity progress and spending every month.</li>
        </ul>
      </section>

      <section>
        <h2>Checklist before sending</h2>
        <ul>
          <li>The report follows the donor’s template and sections.</li>
          <li>The period covered is stated, and the same throughout.</li>
          <li>The figures in the narrative report and the financial report match.</li>
          <li>Each indicator has its baseline, target and value reached.</li>
          <li>Each significant variance is explained, with a measure.</li>
          <li>The annexes mentioned are attached.</li>
          <li>Someone who did not write it has proofread it.</li>
        </ul>
      </section>

      <DansPilot>
        <p>
          A project’s PDF report is generated in one click for the chosen period. It includes the organisation’s logo, a
          summary (overall progress and the status of each indicator), the indicator table (value, target, progress and
          gap to the trajectory), one chart per indicator with the target and the expected trajectory, and the latest
          comments entered.
        </p>
        <p>
          For a programme, a consolidated report shows each project’s progress on results, physical progress and
          financial progress, with points of attention: results behind schedule, budget overrun, overdue milestones.
        </p>
        <p>
          These PDFs do not replace your donor’s template: they give you up-to-date figures and charts to reuse in it.
          Achievements and their attached evidence, the annual work plan, the budget and spending are tracked in the
          same application.
        </p>
      </DansPilot>
    </PageGuide>
  );
}
