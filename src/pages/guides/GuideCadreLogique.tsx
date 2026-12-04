import { useTranslation } from "react-i18next";
import { Link, type MetaFunction } from "react-router";
import { langueCourante } from "~/lib/langue";
import { cheminPublic } from "~/lib/pages-publiques";
import { metaPagePublique } from "~/lib/seo";
import { DansPilot, PageGuide, Tableau } from "./PageGuide";

// Même module pour /guides/cadre-logique et /en/guides/logical-framework : la langue des balises vient de l'adresse.
export const meta: MetaFunction = ({ location }) => metaPagePublique("guideCadreLogique", location.pathname);

export default function GuideCadreLogique() {
  return langueCourante() === "en" ? <ContenuEn /> : <ContenuFr />;
}

function ContenuFr() {
  const { t } = useTranslation();
  return (
    <PageGuide
      guide="guideCadreLogique"
      chapeau="Le cadre logique résume sur une page ce qu’un projet veut changer, comment il compte y parvenir, comment on saura qu’il y est parvenu et ce qui pourrait l’en empêcher. Ce guide présente sa structure, un exemple complet et les erreurs les plus courantes."
    >
      <section>
        <h2>À quoi sert un cadre logique&nbsp;?</h2>
        <p>
          C’est à la fois un outil de conception et un outil de pilotage. À la conception, il oblige à expliciter la
          chaîne qui relie les activités aux changements attendus. Pendant la mise en œuvre, il sert de référence
          commune à l’équipe, aux partenaires et au bailleur&nbsp;: chaque indicateur suivi s’y rattache à un niveau
          précis.
        </p>
        <p>
          Beaucoup de bailleurs le demandent, sous ce nom ou sous une forme proche comme le cadre de résultats. Les
          intitulés varient d’un bailleur à l’autre&nbsp;; la logique reste la même.
        </p>
      </section>

      <section>
        <h2>Les quatre niveaux</h2>
        <p>La première colonne, la logique d’intervention, se lit de bas en haut sur quatre niveaux&nbsp;:</p>
        <ul>
          <li>
            <strong>Objectif global</strong>&nbsp;: le changement de long terme auquel le projet contribue, sans pouvoir
            l’obtenir seul (par exemple, la santé des enfants d’une région).
          </li>
          <li>
            <strong>Objectif spécifique</strong>&nbsp;: le changement que le projet vise directement chez ses
            bénéficiaires, d’ici sa fin. C’est sur lui que se juge la réussite du projet.
          </li>
          <li>
            <strong>Résultats attendus</strong>&nbsp;: ce que le projet produit et dont il a la maîtrise (des ouvrages
            construits, des personnes formées, des services en place).
          </li>
          <li>
            <strong>Activités</strong>&nbsp;: ce que l’équipe fait pour obtenir chaque résultat.
          </li>
        </ul>
        <p>
          Certains bailleurs parlent d’impact, d’effet et d’extrant (en anglais impact, outcome et output) pour les
          trois premiers niveaux.
        </p>
      </section>

      <section>
        <h2>Les quatre colonnes</h2>
        <ul>
          <li>
            <strong>Logique d’intervention</strong>&nbsp;: la description de chaque niveau.
          </li>
          <li>
            <strong>Indicateurs</strong>&nbsp;: ce que l’on mesure pour savoir si le niveau est atteint, avec une valeur
            de base et une cible. On parle souvent d’indicateurs objectivement vérifiables.
          </li>
          <li>
            <strong>Moyens de vérification</strong>&nbsp;: où et comment l’information est obtenue (registres, enquêtes,
            rapports, procès-verbaux).
          </li>
          <li>
            <strong>Hypothèses</strong>&nbsp;: les conditions extérieures, hors du contrôle du projet, qui doivent être
            réunies pour passer d’un niveau au suivant.
          </li>
        </ul>
        <p>
          Dans la présentation la plus classique, la ligne des activités indique les moyens et les coûts plutôt que des
          indicateurs. Les activités se suivent alors dans le plan de travail.
        </p>
      </section>

      <section>
        <h2>Un exemple complet</h2>
        <p>
          Voici le cadre logique simplifié d’un projet d’accès à l’eau dans douze villages. Le projet et ses chiffres
          sont inventés pour l’exemple.
        </p>
        <Tableau
          legende={t("guides.exemple")}
          entetes={["Niveau", "Logique d’intervention", "Indicateurs", "Moyens de vérification", "Hypothèses"]}
          lignes={[
            [
              "Objectif global",
              "Améliorer la santé des enfants de la zone du projet",
              "Part des enfants de moins de 5 ans ayant eu la diarrhée dans les deux semaines précédant l’enquête\u00a0: de 25\u00a0% à 15\u00a0%",
              "Enquête auprès des ménages, au début et à la fin du projet",
              "-",
            ],
            [
              "Objectif spécifique",
              "Les ménages des 12 villages utilisent durablement de l’eau potable",
              "Part des ménages qui boivent l’eau d’un point d’eau amélioré\u00a0: de 40\u00a0% à 85\u00a0%",
              "Enquête auprès des ménages, au début et à la fin du projet",
              "Les autorités locales continuent d’appuyer les comités de gestion",
            ],
            [
              "Résultat 1",
              "Les forages des 12 villages sont réhabilités et fonctionnent",
              "Nombre de forages fonctionnels\u00a0: de 0 à 24",
              "Procès-verbaux de réception, visites de contrôle trimestrielles",
              "Les ménages acceptent de payer leur contribution à l’entretien",
            ],
            [
              "Résultat 2",
              "Un comité de gestion formé entretient chaque forage",
              "Nombre de comités formés et actifs\u00a0: de 0 à 12",
              "Listes de présence aux formations, comptes rendus des comités",
              "Les pièces de rechange restent disponibles sur le marché local",
            ],
            [
              "Activités",
              "Diagnostic des forages, travaux de réhabilitation, formation des comités, sensibilisation à l’hygiène",
              "Moyens\u00a0: équipe technique, entreprise de forage, formateurs",
              "Coûts\u00a0: voir le budget du projet",
              "Des entreprises qualifiées sont disponibles dans la zone",
            ],
          ]}
        />
      </section>

      <section>
        <h2>Vérifier la logique&nbsp;: «&nbsp;si… alors&nbsp;»</h2>
        <p>
          Le cadre se vérifie de bas en haut. Si les activités sont menées et que les hypothèses de leur ligne tiennent,
          alors les résultats sont obtenus. Si les résultats sont obtenus et que leurs hypothèses tiennent, alors
          l’objectif spécifique est atteint. Et ainsi de suite jusqu’à l’objectif global.
        </p>
        <p>
          Si l’un de ces passages ne paraît pas crédible, c’est qu’il manque un résultat, ou qu’une hypothèse est trop
          risquée et doit devenir une activité du projet.
        </p>
      </section>

      <section>
        <h2>Construire son cadre logique en six étapes</h2>
        <ol>
          <li>
            <strong>Partir du problème.</strong> Décrire la situation à changer, ses causes et ses conséquences, avec
            les personnes concernées. Un arbre à problèmes aide à les ordonner.
          </li>
          <li>
            <strong>Retourner le problème en objectifs.</strong> Chaque problème devient une situation souhaitée&nbsp;;
            ses causes deviennent des moyens d’y parvenir. C’est l’arbre à objectifs.
          </li>
          <li>
            <strong>Choisir ce que le projet prend en charge.</strong> Un projet ne traite pas tout l’arbre&nbsp;: on
            retient la branche qui correspond à ses moyens, à son mandat et à sa durée. Elle donne l’objectif spécifique
            et les résultats.
          </li>
          <li>
            <strong>Lister les activités</strong> de chaque résultat, puis les hypothèses de chaque niveau.
          </li>
          <li>
            <strong>Définir les indicateurs et leurs moyens de vérification</strong>&nbsp;: pour chacun, une valeur de
            base, une cible et une source réaliste. Le guide{" "}
            <Link to={cheminPublic("guideIndicateurs", "fr")}>Définir des indicateurs SMART</Link> détaille cette étape.
          </li>
          <li>
            <strong>Relire de bas en haut</strong> avec l’équipe et les partenaires, en testant chaque «&nbsp;si…
            alors&nbsp;».
          </li>
        </ol>
      </section>

      <section>
        <h2>Les erreurs les plus fréquentes</h2>
        <ul>
          <li>
            <strong>Confondre activité et résultat.</strong> «&nbsp;Former les comités de gestion&nbsp;» est une
            activité&nbsp;; «&nbsp;12 comités de gestion sont formés et actifs&nbsp;» est un résultat.
          </li>
          <li>
            <strong>Viser trop haut avec l’objectif spécifique.</strong> Il doit être atteignable par le projet, dans sa
            durée. Ce qui dépend de trop d’autres acteurs relève de l’objectif global.
          </li>
          <li>
            <strong>Écrire des indicateurs sans valeur de base ni cible</strong>&nbsp;: on ne peut alors juger ni le
            progrès ni l’écart.
          </li>
          <li>
            <strong>Choisir des moyens de vérification hors de portée</strong>, comme une enquête que le budget ne
            permet pas de financer.
          </li>
          <li>
            <strong>Mettre en hypothèse ce qui dépend du projet.</strong> Une hypothèse est une condition
            extérieure&nbsp;; ce que l’équipe peut faire relève des activités.
          </li>
          <li>
            <strong>Remplir le cadre pour le dossier, puis l’oublier.</strong> Il doit guider le suivi, et être révisé
            quand le contexte change, en général en accord avec le bailleur.
          </li>
        </ul>
      </section>

      <DansPilot>
        <p>
          Le cadre logique a son propre écran dans chaque projet. Vous y saisissez l’objectif global, les objectifs
          spécifiques, les résultats attendus et les activités, avec leurs moyens de vérification, leurs hypothèses et
          leurs risques. Il s’affiche en arbre ou en matrice.
        </p>
        <p>
          Vous y reliez les indicateurs du projet. Chacun affiche son statut du moment (sur la trajectoire, vigilance ou
          en retard), calculé à partir des valeurs saisies&nbsp;: le cadre montre où en est chaque niveau.
        </p>
      </DansPilot>
    </PageGuide>
  );
}

function ContenuEn() {
  const { t } = useTranslation();
  return (
    <PageGuide
      guide="guideCadreLogique"
      chapeau="A logical framework sums up on one page what a project wants to change, how it intends to get there, how you will know it has, and what could stand in its way. This guide covers its structure, a complete example and the most common mistakes."
    >
      <section>
        <h2>What is a logical framework for?</h2>
        <p>
          It is both a design tool and a management tool. At the design stage, it forces you to spell out the chain that
          links activities to the expected changes. During implementation, it is the shared reference for the team,
          partners and donor: every indicator you track belongs to a specific level.
        </p>
        <p>
          Many donors ask for one, under this name or a close equivalent such as a results framework. The headings vary
          from one donor to another; the logic stays the same.
        </p>
      </section>

      <section>
        <h2>The four levels</h2>
        <p>The first column, the intervention logic, reads from bottom to top across four levels:</p>
        <ul>
          <li>
            <strong>Overall objective</strong>: the long-term change the project contributes to, without being able to
            achieve it alone (for example, the health of children in a region).
          </li>
          <li>
            <strong>Specific objective</strong>: the change the project aims for directly among its beneficiaries, by
            the time it ends. The project’s success is judged against it.
          </li>
          <li>
            <strong>Expected results</strong>: what the project delivers and has control over (facilities built, people
            trained, services in place).
          </li>
          <li>
            <strong>Activities</strong>: what the team does to achieve each result.
          </li>
        </ul>
        <p>Some donors use impact, outcome and output for the first three levels.</p>
      </section>

      <section>
        <h2>The four columns</h2>
        <ul>
          <li>
            <strong>Intervention logic</strong>: the description of each level.
          </li>
          <li>
            <strong>Indicators</strong>: what you measure to know whether the level has been reached, with a baseline
            and a target. They are often called objectively verifiable indicators.
          </li>
          <li>
            <strong>Means of verification</strong>: where and how the information is obtained (registers, surveys,
            reports, handover certificates).
          </li>
          <li>
            <strong>Assumptions</strong>: the external conditions, outside the project’s control, that must hold to move
            from one level to the next.
          </li>
        </ul>
        <p>
          In the most classic layout, the activities row shows means and costs rather than indicators. Activities are
          then tracked in the work plan.
        </p>
      </section>

      <section>
        <h2>A complete example</h2>
        <p>
          Here is the simplified logical framework of a water access project in twelve villages. The project and its
          figures are made up for the example.
        </p>
        <Tableau
          legende={t("guides.exemple")}
          entetes={["Level", "Intervention logic", "Indicators", "Means of verification", "Assumptions"]}
          lignes={[
            [
              "Overall objective",
              "Improve the health of children in the project area",
              "Share of children under 5 who had diarrhoea in the two weeks before the survey: from 25% to 15%",
              "Household survey at the start and end of the project",
              "-",
            ],
            [
              "Specific objective",
              "Households in the 12 villages use safe drinking water on a lasting basis",
              "Share of households drinking from an improved water point: from 40% to 85%",
              "Household survey at the start and end of the project",
              "Local authorities keep supporting the management committees",
            ],
            [
              "Result 1",
              "The boreholes of the 12 villages are rehabilitated and working",
              "Number of working boreholes: from 0 to 24",
              "Handover certificates, quarterly inspection visits",
              "Households agree to pay their share of maintenance",
            ],
            [
              "Result 2",
              "A trained management committee maintains each borehole",
              "Number of trained and active committees: from 0 to 12",
              "Training attendance lists, committee meeting minutes",
              "Spare parts remain available on the local market",
            ],
            [
              "Activities",
              "Borehole assessment, rehabilitation works, committee training, hygiene awareness",
              "Means: technical team, drilling contractor, trainers",
              "Costs: see the project budget",
              "Qualified contractors are available in the area",
            ],
          ]}
        />
      </section>

      <section>
        <h2>Checking the logic: “if… then”</h2>
        <p>
          The framework is checked from bottom to top. If the activities are carried out and the assumptions on their
          row hold, then the results are achieved. If the results are achieved and their assumptions hold, then the
          specific objective is reached. And so on up to the overall objective.
        </p>
        <p>
          If one of these steps does not seem credible, a result is missing, or an assumption is too risky and should
          become a project activity.
        </p>
      </section>

      <section>
        <h2>Building your logical framework in six steps</h2>
        <ol>
          <li>
            <strong>Start from the problem.</strong> Describe the situation to change, its causes and its effects, with
            the people concerned. A problem tree helps to organise them.
          </li>
          <li>
            <strong>Turn the problem into objectives.</strong> Each problem becomes a desired situation; its causes
            become ways to get there. This is the objective tree.
          </li>
          <li>
            <strong>Choose what the project takes on.</strong> A project does not tackle the whole tree: keep the branch
            that matches its resources, mandate and duration. It gives the specific objective and the results.
          </li>
          <li>
            <strong>List the activities</strong> for each result, then the assumptions for each level.
          </li>
          <li>
            <strong>Define the indicators and their means of verification</strong>: for each one, a baseline, a target
            and a realistic source. The guide{" "}
            <Link to={cheminPublic("guideIndicateurs", "en")}>Defining SMART indicators</Link> covers this step in
            detail.
          </li>
          <li>
            <strong>Review from bottom to top</strong> with the team and partners, testing each “if… then”.
          </li>
        </ol>
      </section>

      <section>
        <h2>The most common mistakes</h2>
        <ul>
          <li>
            <strong>Confusing activities and results.</strong> “Train the management committees” is an activity; “12
            management committees are trained and active” is a result.
          </li>
          <li>
            <strong>Aiming too high with the specific objective.</strong> The project must be able to reach it within
            its duration. Anything that depends on too many other actors belongs to the overall objective.
          </li>
          <li>
            <strong>Writing indicators without a baseline or a target</strong>: you can then judge neither progress nor
            the gap.
          </li>
          <li>
            <strong>Choosing means of verification out of reach</strong>, such as a survey the budget cannot pay for.
          </li>
          <li>
            <strong>Listing as assumptions what depends on the project.</strong> An assumption is an external condition;
            what the team can do belongs to the activities.
          </li>
          <li>
            <strong>Filling in the framework for the proposal, then forgetting it.</strong> It should guide monitoring,
            and be revised when the context changes, usually in agreement with the donor.
          </li>
        </ul>
      </section>

      <DansPilot>
        <p>
          The logical framework has its own screen in each project. You enter the overall objective, specific
          objectives, expected results and activities, with their means of verification, assumptions and risks. It is
          displayed as a tree or a matrix.
        </p>
        <p>
          You link the project’s indicators to it. Each one shows its current status (on track, watch or late),
          calculated from the values entered: the framework shows where each level stands.
        </p>
      </DansPilot>
    </PageGuide>
  );
}
