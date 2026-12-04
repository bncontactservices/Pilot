import { useTranslation } from "react-i18next";
import { Link, type MetaFunction } from "react-router";
import { SEUIL_AMBRE, SEUIL_VERT } from "~/lib/constants";
import { langueCourante } from "~/lib/langue";
import { cheminPublic } from "~/lib/pages-publiques";
import { metaPagePublique } from "~/lib/seo";
import { DansPilot, PageGuide, Tableau } from "./PageGuide";

// Même module pour /guides/indicateurs-smart et /en/guides/smart-indicators : la langue des balises vient de l'adresse.
export const meta: MetaFunction = ({ location }) => metaPagePublique("guideIndicateurs", location.pathname);

export default function GuideIndicateurs() {
  return langueCourante() === "en" ? <ContenuEn /> : <ContenuFr />;
}

function ContenuFr() {
  const { t } = useTranslation();
  return (
    <PageGuide
      guide="guideIndicateurs"
      chapeau="Un indicateur dit si le projet avance dans la bonne direction, et à quel rythme. Encore faut-il qu’il soit bien défini. Ce guide explique les critères SMART, le contenu d’une fiche indicateur et le choix du mode de calcul, avec des exemples réécrits."
    >
      <section>
        <h2>Qu’est-ce qu’un bon indicateur&nbsp;?</h2>
        <p>
          Un indicateur est une mesure, chiffrée ou qualitative, qui renseigne sur l’atteinte d’un niveau du{" "}
          <Link to={cheminPublic("guideCadreLogique", "fr")}>cadre logique</Link>. Il ne décrit pas ce que l’on veut
          faire, mais ce que l’on observera si cela réussit.
        </p>
        <p>
          On distingue en général les indicateurs de résultat (ce que le projet produit&nbsp;: forages réhabilités,
          personnes formées), d’effet (ce qui change chez les bénéficiaires&nbsp;: ménages qui boivent de l’eau potable)
          et d’impact (le changement de long terme&nbsp;: la santé des enfants).
        </p>
      </section>

      <section>
        <h2>Les critères SMART</h2>
        <p>
          L’acronyme SMART résume ce qu’on attend d’un indicateur. Le sens de ses lettres varie selon les sources&nbsp;;
          voici la lecture la plus courante&nbsp;:
        </p>
        <ul>
          <li>
            <strong>Spécifique</strong>&nbsp;: il porte sur une seule chose, définie sans ambiguïté (qui, quoi, où).
          </li>
          <li>
            <strong>Mesurable</strong>&nbsp;: on sait comment le compter ou le mesurer, et avec quelle unité.
          </li>
          <li>
            <strong>Atteignable</strong>&nbsp;: la cible est réaliste au vu des moyens et de la durée du projet.
          </li>
          <li>
            <strong>Pertinent</strong>&nbsp;: il renseigne vraiment le niveau du cadre logique auquel il est relié.
          </li>
          <li>
            <strong>Temporellement défini</strong>&nbsp;: la cible a une échéance, et la mesure une fréquence.
          </li>
        </ul>
      </section>

      <section>
        <h2>Des exemples réécrits</h2>
        <p>
          Les formulations de gauche décrivent une intention&nbsp;; celles de droite disent quoi mesurer, où, de combien
          à combien et pour quand. Les chiffres sont inventés pour l’exemple.
        </p>
        <Tableau
          legende={t("guides.exemple")}
          entetes={["Formulation vague", "Indicateur SMART"]}
          lignes={[
            [
              "Améliorer l’accès à l’eau",
              "Nombre de forages réhabilités et fonctionnels dans les 12 villages du projet\u00a0: de 0 à 24 d’ici décembre 2027",
            ],
            [
              "Former les femmes",
              "Nombre de femmes ayant suivi au moins 80\u00a0% de la formation en gestion\u00a0: de 0 à 300 d’ici la fin de la deuxième année",
            ],
            [
              "Les enfants vont davantage à l’école",
              "Taux de présence des élèves de 6 à 11 ans dans les écoles appuyées, d’après les registres d’appel\u00a0: de 62\u00a0% à 80\u00a0% d’ici juin 2028",
            ],
            [
              "Des comités mieux gérés",
              "Nombre de comités de gestion qui se réunissent et rédigent un compte rendu au moins une fois par trimestre\u00a0: de 0 à 12",
            ],
          ]}
        />
      </section>

      <section>
        <h2>La fiche indicateur</h2>
        <p>
          Chaque indicateur gagne à avoir une fiche, partagée par toute l’équipe&nbsp;: elle évite que la mesure change
          selon la personne qui la fait. On y trouve au minimum&nbsp;:
        </p>
        <ul>
          <li>le nom et une définition précise, qui dit ce qui est compté et ce qui ne l’est pas&nbsp;;</li>
          <li>l’unité (forages, personnes, %, jours)&nbsp;;</li>
          <li>la valeur de base, mesurée avant le début des activités, et sa date&nbsp;;</li>
          <li>la cible et son échéance, et si possible des cibles intermédiaires&nbsp;;</li>
          <li>la fréquence de collecte et la personne qui en est chargée&nbsp;;</li>
          <li>la source et la méthode de collecte (registre, enquête, observation)&nbsp;;</li>
          <li>
            les ventilations utiles (par sexe, par âge, par zone) quand le bailleur ou l’analyse les demandent&nbsp;;
          </li>
          <li>le mode de calcul de la valeur sur une période.</li>
        </ul>
      </section>

      <section>
        <h2>Valeur de base et cible</h2>
        <p>
          Sans valeur de base, une cible ne veut rien dire&nbsp;: atteindre 80&nbsp;% est un grand progrès si l’on part
          de 20&nbsp;%, un recul si l’on part de 90&nbsp;%. Quand aucune donnée n’existe, il faut prévoir une mesure de
          départ dès le lancement, par exemple une enquête de base.
        </p>
        <p>
          La cible se fixe à partir de la valeur de base, des moyens du projet et des résultats de projets comparables.
          Des cibles intermédiaires, par année ou par semestre, permettent de repérer tôt un retard.
        </p>
      </section>

      <section>
        <h2>Bien choisir le mode de calcul</h2>
        <p>C’est une source d’erreurs fréquente&nbsp;: toutes les valeurs ne s’additionnent pas.</p>
        <ul>
          <li>
            <strong>Cumul</strong>&nbsp;: chaque valeur saisie est la quantité réalisée sur la période, et s’ajoute aux
            précédentes. Exemple&nbsp;: les forages réhabilités ce mois-ci.
          </li>
          <li>
            <strong>Dernière valeur</strong>&nbsp;: seule la mesure la plus récente compte. Exemple&nbsp;: un taux
            mesuré par enquête. Additionner deux taux n’a pas de sens.
          </li>
          <li>
            <strong>Moyenne</strong>&nbsp;: la valeur est la moyenne des mesures de la période. Exemple&nbsp;: un temps
            d’attente relevé chaque semaine.
          </li>
        </ul>
        <p>
          Le sens de l’objectif compte aussi&nbsp;: certains indicateurs doivent augmenter (ménages desservis), d’autres
          diminuer (temps passé à chercher l’eau, cas de diarrhée).
        </p>
      </section>

      <section>
        <h2>Les erreurs les plus fréquentes</h2>
        <ul>
          <li>
            <strong>Trop d’indicateurs.</strong> Chacun a un coût de collecte. Mieux vaut quelques indicateurs vraiment
            suivis qu’une longue liste remplie à l’échéance.
          </li>
          <li>
            <strong>Un pourcentage sans dénominateur</strong>&nbsp;: «&nbsp;80&nbsp;% des ménages&nbsp;», mais lesquels,
            et combien sont-ils&nbsp;?
          </li>
          <li>
            <strong>Une définition qui change en cours de projet</strong>, ce qui rend les chiffres incomparables.
          </li>
          <li>
            <strong>Une source qui n’existe pas</strong>, ou que personne n’est chargé de collecter.
          </li>
          <li>
            <strong>Un indicateur d’activité au niveau de l’objectif spécifique</strong>&nbsp;: il montre que l’équipe
            travaille, pas que la situation change.
          </li>
        </ul>
      </section>

      <DansPilot>
        <p>
          Chaque indicateur se crée avec son nom, sa description, son unité, sa valeur de base, sa cible, sa fréquence
          de saisie (hebdomadaire, mensuelle, trimestrielle ou annuelle), son mode de calcul (cumul, dernière valeur ou
          moyenne) et le sens de son objectif (à augmenter ou à diminuer).
        </p>
        <p>
          L’application compare ensuite le pourcentage de la cible atteint à la part de la durée du projet déjà écoulée.
          Par défaut, un indicateur est «&nbsp;sur la trajectoire&nbsp;» à partir de {SEUIL_VERT}&nbsp;% de l’avancement
          attendu, en «&nbsp;vigilance&nbsp;» à partir de {SEUIL_AMBRE}&nbsp;%, «&nbsp;en retard&nbsp;» en
          dessous&nbsp;; un administrateur peut régler ces seuils pour toute l’organisation. Un badge signale aussi une
          saisie en retard, au-delà d’une fois et demie la fréquence prévue.
        </p>
      </DansPilot>
    </PageGuide>
  );
}

function ContenuEn() {
  const { t } = useTranslation();
  return (
    <PageGuide
      guide="guideIndicateurs"
      chapeau="An indicator tells you whether the project is moving in the right direction, and how fast. That only works if it is well defined. This guide explains the SMART criteria, what an indicator reference sheet contains and how to choose the calculation method, with rewritten examples."
    >
      <section>
        <h2>What makes a good indicator?</h2>
        <p>
          An indicator is a measure, numerical or qualitative, that shows whether a level of the{" "}
          <Link to={cheminPublic("guideCadreLogique", "en")}>logical framework</Link> has been reached. It does not
          describe what you intend to do, but what you will observe if it works.
        </p>
        <p>
          A distinction is usually made between output indicators (what the project delivers: boreholes rehabilitated,
          people trained), outcome indicators (what changes for beneficiaries: households drinking safe water) and
          impact indicators (the long-term change: children’s health).
        </p>
      </section>

      <section>
        <h2>The SMART criteria</h2>
        <p>
          The SMART acronym sums up what is expected of an indicator. The meaning of its letters varies between sources;
          here is the most common reading:
        </p>
        <ul>
          <li>
            <strong>Specific</strong>: it covers one thing only, defined without ambiguity (who, what, where).
          </li>
          <li>
            <strong>Measurable</strong>: you know how to count or measure it, and in which unit.
          </li>
          <li>
            <strong>Achievable</strong>: the target is realistic given the project’s resources and duration.
          </li>
          <li>
            <strong>Relevant</strong>: it genuinely tells you about the logical framework level it is linked to.
          </li>
          <li>
            <strong>Time-bound</strong>: the target has a deadline, and the measurement a frequency.
          </li>
        </ul>
      </section>

      <section>
        <h2>Rewritten examples</h2>
        <p>
          The wording on the left describes an intention; the wording on the right says what to measure, where, from how
          much to how much and by when. The figures are made up for the example.
        </p>
        <Tableau
          legende={t("guides.exemple")}
          entetes={["Vague wording", "SMART indicator"]}
          lignes={[
            [
              "Improve access to water",
              "Number of rehabilitated and working boreholes in the project’s 12 villages: from 0 to 24 by December 2027",
            ],
            [
              "Train women",
              "Number of women who attended at least 80% of the management training: from 0 to 300 by the end of year two",
            ],
            [
              "Children go to school more",
              "Attendance rate of pupils aged 6 to 11 in the supported schools, from the class registers: from 62% to 80% by June 2028",
            ],
            [
              "Better-run committees",
              "Number of management committees that meet and write minutes at least once a quarter: from 0 to 12",
            ],
          ]}
        />
      </section>

      <section>
        <h2>The indicator reference sheet</h2>
        <p>
          Each indicator benefits from a reference sheet shared by the whole team: it keeps the measurement from
          changing depending on who takes it. At a minimum, it contains:
        </p>
        <ul>
          <li>the name and a precise definition, stating what is counted and what is not;</li>
          <li>the unit (boreholes, people, %, days);</li>
          <li>the baseline, measured before activities start, and its date;</li>
          <li>the target and its deadline, and if possible interim targets;</li>
          <li>the collection frequency and the person responsible;</li>
          <li>the source and collection method (register, survey, observation);</li>
          <li>useful breakdowns (by sex, age, area) when the donor or the analysis requires them;</li>
          <li>how the value is calculated over a period.</li>
        </ul>
      </section>

      <section>
        <h2>Baseline and target</h2>
        <p>
          Without a baseline, a target means nothing: reaching 80% is great progress from 20%, and a decline from 90%.
          When no data exists, plan a starting measurement at launch, for example a baseline survey.
        </p>
        <p>
          The target is set from the baseline, the project’s resources and what comparable projects have achieved.
          Interim targets, per year or half-year, help you spot delays early.
        </p>
      </section>

      <section>
        <h2>Choosing the right calculation method</h2>
        <p>This is a common source of errors: not all values add up.</p>
        <ul>
          <li>
            <strong>Cumulative</strong>: each value entered is the quantity achieved over the period and adds to the
            previous ones. Example: boreholes rehabilitated this month.
          </li>
          <li>
            <strong>Latest value</strong>: only the most recent measurement counts. Example: a rate measured by survey.
            Adding two rates together makes no sense.
          </li>
          <li>
            <strong>Average</strong>: the value is the average of the period’s measurements. Example: a waiting time
            recorded every week.
          </li>
        </ul>
        <p>
          The direction of the objective matters too: some indicators should go up (households served), others down
          (time spent fetching water, cases of diarrhoea).
        </p>
      </section>

      <section>
        <h2>The most common mistakes</h2>
        <ul>
          <li>
            <strong>Too many indicators.</strong> Each one has a collection cost. A few indicators that are really
            tracked are better than a long list filled in at the deadline.
          </li>
          <li>
            <strong>A percentage without a denominator</strong>: “80% of households”, but which ones, and how many are
            there?
          </li>
          <li>
            <strong>A definition that changes during the project</strong>, which makes the figures impossible to
            compare.
          </li>
          <li>
            <strong>A source that does not exist</strong>, or that nobody is responsible for collecting.
          </li>
          <li>
            <strong>An activity indicator at specific objective level</strong>: it shows that the team is working, not
            that the situation is changing.
          </li>
        </ul>
      </section>

      <DansPilot>
        <p>
          Each indicator is created with its name, description, unit, baseline, target, data entry frequency (weekly,
          monthly, quarterly or yearly), calculation method (cumulative, latest value or average) and the direction of
          its objective (to increase or to decrease).
        </p>
        <p>
          The application then compares the percentage of the target reached with the share of the project’s duration
          already elapsed. By default, an indicator is “on track” from {SEUIL_VERT}% of the expected progress, on
          “watch” from {SEUIL_AMBRE}%, and “late” below that; an administrator can adjust these thresholds for the whole
          organisation. A badge also flags overdue data entry, beyond one and a half times the planned frequency.
        </p>
      </DansPilot>
    </PageGuide>
  );
}
