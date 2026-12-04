import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, type MetaFunction } from "react-router";
import { DUREE_ESSAI_JOURS } from "~/lib/constants";
import { env } from "~/lib/env";
import { langueCourante } from "~/lib/langue";
import { CHEMINS_PUBLICS } from "~/lib/pages-publiques";
import { metaPagePublique } from "~/lib/seo";
import { DELAI_EXPORT_JOURS, DELAI_SUPPRESSION_JOURS, PREAVIS_MODIFICATION_JOURS } from "~/lib/legal";
import { ACompleter, NoteTraduction, PageLegale } from "./PageLegale";

// Même module pour l'adresse française et l'adresse anglaise (routes.ts) : la langue des balises vient de l'adresse.
export const meta: MetaFunction = ({ location }) => metaPagePublique("conditions", location.pathname);

function Contact() {
  return env.contactEmail ? (
    <a href={`mailto:${env.contactEmail}`}>{env.contactEmail}</a>
  ) : (
    <ACompleter>{langueCourante() === "en" ? "contact e-mail" : "e-mail de contact"}</ACompleter>
  );
}

export default function ConditionsUtilisation() {
  const { t } = useTranslation();
  const anglais = langueCourante() === "en";
  const editeur = env.editeur ?? <ACompleter>{anglais ? "company name" : "raison sociale"}</ACompleter>;
  return (
    <PageLegale titre={t("legal.conditions_titre")}>
      {anglais ? <ContenuEn editeur={editeur} /> : <ContenuFr editeur={editeur} />}
    </PageLegale>
  );
}

function ContenuFr({ editeur }: { editeur: ReactNode }) {
  return (
    <>
      <section>
        <h2>1. Objet et champ d’application</h2>
        <p>
          Les présentes conditions régissent l’accès et l’utilisation de Pilot M&amp;E, logiciel en ligne de
          suivi-évaluation de projets, édité par {editeur} (« l’Éditeur », voir les{" "}
          <Link to="/mentions-legales">mentions légales</Link>).
        </p>
        <p>
          Le service est destiné à des <strong>professionnels</strong> : organisations non gouvernementales,
          entreprises, associations et porteurs de projets qui l’utilisent pour leur activité. Il n’est pas proposé aux
          consommateurs. En s’inscrivant, la personne déclare agir pour le compte d’une organisation et avoir le pouvoir
          de l’engager.
        </p>
        <p>
          Le contrat est conclu entre l’Éditeur et l’organisation cliente. Chaque personne invitée à rejoindre une
          organisation s’engage, à titre personnel, à respecter ces conditions. Elles forment, avec la{" "}
          <Link to="/confidentialite">politique de confidentialité</Link> et l’offre choisie (page Tarifs),
          l’intégralité de l’accord ; en cas de contradiction, ces conditions l’emportent sur l’offre, sauf mention
          expresse contraire.
        </p>
      </section>

      <section>
        <h2>2. Définitions</h2>
        <ul>
          <li>
            <strong>Organisation</strong> : la personne morale ou le groupement qui ouvre un espace sur Pilot M&amp;E.
          </li>
          <li>
            <strong>Utilisateur</strong> : toute personne qui accède à l’espace d’une Organisation, avec l’un des trois
            rôles : administrateur, éditeur ou lecteur.
          </li>
          <li>
            <strong>Données de l’Organisation</strong> : tout ce que l’Organisation et ses Utilisateurs saisissent,
            importent ou déposent dans le service (programmes, projets, indicateurs, valeurs, cadre logique, plan de
            travail, réalisations, documents, etc.).
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Compte, rôles et accès</h2>
        <ul>
          <li>
            Un administrateur crée l’espace de l’Organisation, invite les autres Utilisateurs (par e-mail ou par lien)
            et choisit leur rôle. L’administrateur peut tout faire ; l’éditeur peut saisir et modifier les données du
            suivi mais ne gère ni l’équipe ni la suppression des projets ; le lecteur consulte et exporte, sans rien
            modifier.
          </li>
          <li>
            L’Organisation répond des personnes qu’elle invite, des rôles qu’elle leur donne et de l’usage qu’elles font
            du service. Elle retire sans délai l’accès d’une personne qui quitte l’équipe.
          </li>
          <li>
            Les identifiants sont personnels et confidentiels. L’Utilisateur donne des informations exactes, ne les
            partage pas, et prévient l’Éditeur sans délai s’il soupçonne un accès non autorisé.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Essai gratuit et plans</h2>
        <p>
          Toute nouvelle Organisation bénéficie d’un essai gratuit de {DUREE_ESSAI_JOURS} jours, sans carte bancaire et
          avec les limites du plan Pro. À la fin de l’essai, si aucun plan n’est activé, l’Organisation passe en{" "}
          <strong>lecture seule</strong> : ses données restent consultables et exportables, mais plus modifiables,
          jusqu’à l’activation d’un plan. Aucun paiement n’est jamais prélevé automatiquement.
        </p>
        <p>
          Les plans (Starter, Pro, Enterprise) et leurs limites (projets, indicateurs par projet, utilisateurs) sont
          ceux de la page Tarifs. Ces limites sont appliquées par le service. Un plan est activé par l’équipe de
          l’Éditeur après réception du paiement.
        </p>
      </section>

      <section>
        <h2>5. Prix et paiement</h2>
        <ul>
          <li>
            Les prix sont ceux affichés sur la page Tarifs à la date de l’activation du plan. Ils sont indiqués en
            euros, avec un équivalent indicatif en francs CFA.
          </li>
          <li>
            Le paiement se fait par virement, d’avance pour la période choisie (mensuelle ou annuelle), à réception de
            la facture. Il n’existe pas de paiement en ligne par carte.
          </li>
          <li>
            Sans paiement dans les 15 jours suivant un rappel écrit, l’Éditeur peut suspendre l’accès en écriture, puis
            résilier le contrat. Les données restent alors conservées dans les conditions de l’article 8.
          </li>
          <li>
            Un changement de prix s’applique au renouvellement suivant, sous réserve d’un préavis de{" "}
            {PREAVIS_MODIFICATION_JOURS} jours adressé à l’administrateur.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Durée, renouvellement et résiliation</h2>
        <ul>
          <li>
            L’abonnement est conclu pour la période choisie et se renouvelle pour une durée identique, sur paiement,
            tant que l’Organisation ne l’a pas résilié.
          </li>
          <li>
            L’Organisation peut résilier à tout moment par e-mail à <Contact />. La résiliation prend effet à la fin de
            la période en cours, qui n’est pas remboursée, sauf manquement de l’Éditeur.
          </li>
          <li>
            Chaque partie peut résilier le contrat si l’autre manque à ses obligations et n’y remédie pas dans les 15
            jours suivant une mise en demeure écrite. L’Éditeur peut suspendre ou fermer sans délai un accès qui menace
            la sécurité du service ou qui sert un usage illicite.
          </li>
        </ul>
      </section>

      <section>
        <h2>7. Règles d’usage</h2>
        <p>L’Organisation et ses Utilisateurs s’engagent à :</p>
        <ul>
          <li>
            utiliser le service conformément à la loi et à ces conditions, et pour leur activité de suivi-évaluation ;
          </li>
          <li>
            ne pas porter atteinte à la sécurité ou au bon fonctionnement du service : pas de tentative d’accès aux
            données d’une autre organisation, pas de code malveillant, pas d’extraction massive, pas de contournement
            des limites du plan, pas d’ingénierie inverse ;
          </li>
          <li>
            ne déposer comme documents que des fichiers licites, dans les formats acceptés par le service (PDF, images,
            documents bureautiques, CSV, texte, archives zip) et de 20 Mo au plus ;
          </li>
          <li>
            n’y mettre aucun contenu illicite, diffamatoire, discriminatoire ou portant atteinte aux droits de tiers.
          </li>
        </ul>
      </section>

      <section>
        <h2>8. Données de l’Organisation</h2>
        <ul>
          <li>
            Les Données de l’Organisation restent sa propriété. Elle accorde à l’Éditeur le seul droit de les héberger,
            de les traiter et de les afficher pour fournir le service. L’Éditeur ne les vend pas, ne les loue pas et ne
            les utilise pas pour ses propres besoins.
          </li>
          <li>
            L’Organisation reste responsable de leur exactitude, de leur licéité et de l’usage qu’elle en fait, y
            compris dans les rapports remis à ses bailleurs.
          </li>
          <li>
            <strong>Exportation et restitution.</strong> Les rapports PDF se téléchargent à tout moment, y compris
            pendant la lecture seule. Pendant {DELAI_EXPORT_JOURS} jours après la fin de l’abonnement, l’Organisation
            peut consulter ses données et en demander par écrit une copie dans un format structuré courant (CSV ou
            JSON), remise dans les {DELAI_EXPORT_JOURS} jours.
          </li>
          <li>
            <strong>Suppression.</strong> Les données sont supprimées, fichiers compris, dans un délai de{" "}
            {DELAI_SUPPRESSION_JOURS} jours après la fermeture du compte, ou plus tôt sur demande écrite de
            l’administrateur.
          </li>
          <li>
            Le projet d’exemple fourni à l’essai contient des données fictives, étiquetées comme telles : elles ne
            décrivent aucun projet réel.
          </li>
        </ul>
      </section>

      <section>
        <h2>9. Données personnelles</h2>
        <p>
          Pour les données de ses propres Utilisateurs (compte, connexion), l’Éditeur est responsable du traitement :
          voir la <Link to="/confidentialite">politique de confidentialité</Link>. Pour les données personnelles que
          l’Organisation saisit dans ses projets (par exemple des noms de responsables, de partenaires ou de
          bénéficiaires), l’Organisation est responsable du traitement et l’Éditeur agit comme son{" "}
          <strong>sous-traitant</strong>, au sens de la loi sénégalaise n° 2008-12. À ce titre :
        </p>
        <ul>
          <li>
            l’Éditeur traite ces données uniquement pour fournir le service et selon les instructions de l’Organisation,
            exprimées par ces conditions et par l’usage du service ;
          </li>
          <li>
            les personnes qui y accèdent chez l’Éditeur sont tenues à la confidentialité et n’y accèdent que pour le
            support ou la maintenance ;
          </li>
          <li>
            l’Éditeur met en œuvre des mesures de sécurité adaptées, détaillées dans la politique de confidentialité
            (isolement des données par organisation, contrôle d’accès par rôle, chiffrement des échanges, historique des
            modifications) et informe l’Organisation sans délai injustifié en cas d’incident touchant ses données ;
          </li>
          <li>
            l’Éditeur recourt aux sous-traitants ultérieurs listés dans la politique de confidentialité, liés par des
            engagements de sécurité et de confidentialité ; l’Organisation les accepte et sera informée de tout
            changement ;
          </li>
          <li>
            l’Éditeur aide l’Organisation à répondre aux demandes d’exercice des droits des personnes concernées ;
          </li>
          <li>au terme du contrat, l’Éditeur restitue puis supprime les données dans les conditions de l’article 8.</li>
        </ul>
        <p>
          L’Organisation s’engage, pour sa part, à respecter la loi n° 2008-12 : informer les personnes dont elle saisit
          les données, disposer d’un fondement licite pour ces données et accomplir ses propres formalités auprès de la
          Commission de protection des données personnelles (CDP), y compris pour l’hébergement dans l’Union européenne.
          Pilot M&amp;E n’est pas conçu pour des données sensibles (santé, opinions politiques ou religieuses,
          appartenance syndicale, vie sexuelle, origine ethnique, données génétiques) : l’Organisation n’en saisit pas,
          sauf si la loi l’autorise et si les formalités requises sont accomplies.
        </p>
      </section>

      <section>
        <h2>10. Disponibilité, support et sauvegardes</h2>
        <ul>
          <li>
            L’Éditeur met en œuvre les moyens raisonnables pour que le service soit accessible en continu, sans garantir
            l’absence d’interruption. Les maintenances sont, autant que possible, annoncées à l’avance.
          </li>
          <li>
            Le support se fait par e-mail ou par WhatsApp, en jours ouvrés, aux coordonnées indiquées à l’article 19.
          </li>
          <li>
            Les sauvegardes dépendent de l’offre de l’hébergeur. L’Éditeur ne garantit pas de pouvoir restituer des
            données perdues à la suite d’un incident : l’Organisation exporte régulièrement ses rapports.
          </li>
        </ul>
      </section>

      <section>
        <h2>11. Propriété intellectuelle</h2>
        <p>
          Pilot M&amp;E, son code, son interface, sa documentation, sa marque et son logo appartiennent à l’Éditeur ou
          lui sont concédés. L’Organisation reçoit, pour la durée de son essai ou de son abonnement, un droit d’usage
          personnel, non exclusif et non cessible, limité à ses besoins propres. Les suggestions qu’elle formule peuvent
          être utilisées librement par l’Éditeur pour améliorer le service.
        </p>
      </section>

      <section>
        <h2>12. Responsabilité</h2>
        <ul>
          <li>
            L’Éditeur est tenu d’une obligation de moyens. Pilot M&amp;E est un outil d’aide au pilotage : les taux, les
            statuts et les rapports qu’il calcule reposent sur les données saisies, et ne remplacent ni une évaluation
            indépendante ni un audit. L’Éditeur n’est pas responsable des décisions prises à partir de ces résultats.
          </li>
          <li>
            L’Éditeur ne répond pas des dommages indirects (perte de financement, de chance, d’image ou de données), ni
            de ceux dus à un usage non conforme, à un cas de force majeure ou à un fait de l’hébergeur ou d’un autre
            tiers qu’il ne contrôle pas.
          </li>
          <li>
            Sa responsabilité, toutes causes confondues, est limitée aux sommes payées par l’Organisation au cours des
            12 derniers mois (aucune somme n’étant due pour un dommage subi pendant l’essai gratuit). Ces limites ne
            s’appliquent pas en cas de dol ou de faute lourde.
          </li>
        </ul>
      </section>

      <section>
        <h2>13. Contenus illicites et signalement</h2>
        <p>
          Toute personne qui estime qu’un contenu hébergé par le service est illicite peut le signaler à <Contact />, en
          précisant la date du signalement, son identité, la description du contenu et de son emplacement, les motifs
          juridiques invoqués et, le cas échéant, les démarches déjà faites auprès de l’auteur. L’Éditeur retire ou rend
          inaccessible sans délai un contenu manifestement illicite, avertit l’Organisation concernée et coopère avec
          les autorités judiciaires.
        </p>
      </section>

      <section>
        <h2>14. Communications</h2>
        <p>
          L’Organisation accepte de recevoir par voie électronique, à l’adresse de son administrateur, les informations
          relatives au contrat : factures, rappels, modifications des conditions, incidents. L’Éditeur n’envoie pas de
          prospection commerciale sans consentement préalable.
        </p>
      </section>

      <section>
        <h2>15. Modification des conditions</h2>
        <p>
          L’Éditeur peut modifier ces conditions, notamment pour tenir compte de l’évolution du service ou de la loi. La
          version en vigueur est datée et publiée sur cette page ; toute modification substantielle est annoncée à
          l’administrateur par e-mail {PREAVIS_MODIFICATION_JOURS} jours avant son entrée en vigueur. À défaut de
          résiliation dans ce délai, la poursuite de l’usage vaut acceptation. L’Éditeur conserve les versions
          successives et la date d’acceptation de chaque inscription, et peut produire la version applicable à un
          contrat donné.
        </p>
      </section>

      <section>
        <h2>16. Preuve</h2>
        <p>
          Les conditions sont acceptées par voie électronique, en cochant la case prévue à l’inscription : la date et la
          version acceptées sont enregistrées. Les enregistrements informatiques de l’Éditeur, conservés dans des
          conditions raisonnables de sécurité, font foi entre les parties, sauf preuve contraire.
        </p>
      </section>

      <section>
        <h2>17. Dispositions générales</h2>
        <p>
          Si une clause est déclarée nulle, les autres restent applicables. Le fait de ne pas se prévaloir d’une clause
          n’est pas une renonciation à la faire valoir. L’Éditeur peut céder le contrat à une société qui reprend son
          activité ; l’Organisation ne peut le céder sans accord écrit. Les présentes conditions sont rédigées en
          français, qui fait foi.
        </p>
      </section>

      <section>
        <h2>18. Droit applicable et litiges</h2>
        <p>
          Les présentes conditions sont régies par le droit sénégalais. En cas de différend, les parties cherchent
          d’abord une solution amiable, dans un délai de 30 jours à compter de la réclamation écrite. À défaut, les
          tribunaux de Dakar sont seuls compétents.
        </p>
      </section>

      <section>
        <h2>19. Contact et réclamations</h2>
        <p>
          Pour toute question ou réclamation : <Contact />
          {env.whatsappNumber ? `, téléphone et WhatsApp +${env.whatsappNumber}` : null}.
        </p>
      </section>
    </>
  );
}

/** Traduction de courtoisie : la version française fait foi (article 17, DECISIONS.md section 45). */
function ContenuEn({ editeur }: { editeur: ReactNode }) {
  return (
    <>
      <NoteTraduction />
      <section>
        <h2>1. Purpose and scope</h2>
        <p>
          These terms govern access to and use of Pilot M&amp;E, an online project monitoring and evaluation software,
          published by {editeur} (“the Publisher”, see the <Link to={CHEMINS_PUBLICS.mentions.en}>legal notice</Link>).
        </p>
        <p>
          The service is intended for <strong>professionals</strong>: non-governmental organisations, companies,
          associations and project leaders who use it for their activity. It is not offered to consumers. By signing up,
          the person declares that they are acting on behalf of an organisation and have the authority to bind it.
        </p>
        <p>
          The contract is concluded between the Publisher and the client organisation. Each person invited to join an
          organisation undertakes, personally, to comply with these terms. Together with the{" "}
          <Link to={CHEMINS_PUBLICS.confidentialite.en}>privacy policy</Link> and the chosen offer (Pricing page), they
          form the entire agreement; in the event of a conflict, these terms prevail over the offer, unless expressly
          stated otherwise.
        </p>
      </section>

      <section>
        <h2>2. Definitions</h2>
        <ul>
          <li>
            <strong>Organisation</strong>: the legal entity or group that opens a space on Pilot M&amp;E.
          </li>
          <li>
            <strong>User</strong>: any person who accesses an Organisation’s space, with one of the three roles:
            administrator, editor or viewer.
          </li>
          <li>
            <strong>Organisation Data</strong>: everything the Organisation and its Users enter, import or upload into
            the service (programmes, projects, indicators, values, logical framework, work plan, achievements,
            documents, etc.).
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Account, roles and access</h2>
        <ul>
          <li>
            An administrator creates the Organisation’s space, invites the other Users (by e-mail or by link) and
            chooses their role. The administrator can do everything; the editor can enter and modify monitoring data but
            manages neither the team nor the deletion of projects; the viewer reads and exports, without changing
            anything.
          </li>
          <li>
            The Organisation is answerable for the people it invites, the roles it gives them and the use they make of
            the service. It removes without delay the access of anyone who leaves the team.
          </li>
          <li>
            Login credentials are personal and confidential. The User provides accurate information, does not share it,
            and notifies the Publisher without delay if they suspect unauthorised access.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Free trial and plans</h2>
        <p>
          Every new Organisation benefits from a free {DUREE_ESSAI_JOURS}-day trial, with no bank card and with the
          limits of the Pro plan. At the end of the trial, if no plan is activated, the Organisation becomes{" "}
          <strong>read-only</strong>: its data can still be viewed and exported, but no longer modified, until a plan is
          activated. No payment is ever taken automatically.
        </p>
        <p>
          The plans (Starter, Pro, Enterprise) and their limits (projects, indicators per project, users) are those of
          the Pricing page. These limits are enforced by the service. A plan is activated by the Publisher’s team once
          payment has been received.
        </p>
      </section>

      <section>
        <h2>5. Prices and payment</h2>
        <ul>
          <li>
            Prices are those displayed on the Pricing page on the date the plan is activated. They are shown in euros,
            with an indicative equivalent in CFA francs.
          </li>
          <li>
            Payment is made by bank transfer, in advance for the chosen period (monthly or yearly), on receipt of the
            invoice. There is no online card payment.
          </li>
          <li>
            Without payment within 15 days of a written reminder, the Publisher may suspend write access, then terminate
            the contract. The data is then kept under the conditions of article 8.
          </li>
          <li>
            A price change applies at the next renewal, subject to {PREAVIS_MODIFICATION_JOURS} days’ notice sent to the
            administrator.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Term, renewal and termination</h2>
        <ul>
          <li>
            The subscription is concluded for the chosen period and is renewed for an identical period, upon payment, as
            long as the Organisation has not terminated it.
          </li>
          <li>
            The Organisation may terminate at any time by e-mail to <Contact />. Termination takes effect at the end of
            the current period, which is not refunded, except in the event of a breach by the Publisher.
          </li>
          <li>
            Either party may terminate the contract if the other fails to meet its obligations and does not remedy this
            within 15 days of a formal written notice. The Publisher may suspend or close without notice any access that
            threatens the security of the service or is used for an unlawful purpose.
          </li>
        </ul>
      </section>

      <section>
        <h2>7. Rules of use</h2>
        <p>The Organisation and its Users undertake to:</p>
        <ul>
          <li>
            use the service in accordance with the law and these terms, and for their monitoring and evaluation
            activity;
          </li>
          <li>
            not undermine the security or proper functioning of the service: no attempt to access another organisation’s
            data, no malicious code, no mass extraction, no circumvention of plan limits, no reverse engineering;
          </li>
          <li>
            upload as documents only lawful files, in the formats accepted by the service (PDF, images, office
            documents, CSV, text, zip archives) and of 20 MB at most;
          </li>
          <li>
            post no unlawful, defamatory or discriminatory content, or content that infringes the rights of others.
          </li>
        </ul>
      </section>

      <section>
        <h2>8. Organisation Data</h2>
        <ul>
          <li>
            Organisation Data remains its property. It grants the Publisher only the right to host, process and display
            it in order to provide the service. The Publisher does not sell it, rent it or use it for its own purposes.
          </li>
          <li>
            The Organisation remains responsible for its accuracy, its lawfulness and the use it makes of it, including
            in the reports submitted to its donors.
          </li>
          <li>
            <strong>Export and return.</strong> PDF reports can be downloaded at any time, including in read-only mode.
            For {DELAI_EXPORT_JOURS} days after the end of the subscription, the Organisation can view its data and
            request in writing a copy in a common structured format (CSV or JSON), delivered within {DELAI_EXPORT_JOURS}{" "}
            days.
          </li>
          <li>
            <strong>Deletion.</strong> The data is deleted, files included, within {DELAI_SUPPRESSION_JOURS} days after
            the account is closed, or sooner at the administrator’s written request.
          </li>
          <li>
            The sample project provided during the trial contains fictitious data, labelled as such: it does not
            describe any real project.
          </li>
        </ul>
      </section>

      <section>
        <h2>9. Personal data</h2>
        <p>
          For the data of its own Users (account, login), the Publisher is the data controller: see the{" "}
          <Link to={CHEMINS_PUBLICS.confidentialite.en}>privacy policy</Link>. For the personal data that the
          Organisation enters in its projects (for example the names of managers, partners or beneficiaries), the
          Organisation is the data controller and the Publisher acts as its <strong>processor</strong>, within the
          meaning of Senegalese Law No. 2008-12. As such:
        </p>
        <ul>
          <li>
            the Publisher processes this data only to provide the service and according to the Organisation’s
            instructions, expressed through these terms and through the use of the service;
          </li>
          <li>
            the people who access it at the Publisher are bound by confidentiality and access it only for support or
            maintenance;
          </li>
          <li>
            the Publisher implements appropriate security measures, detailed in the privacy policy (isolation of data by
            organisation, role-based access control, encryption of exchanges, change history) and informs the
            Organisation without undue delay in the event of an incident affecting its data;
          </li>
          <li>
            the Publisher uses the sub-processors listed in the privacy policy, bound by security and confidentiality
            commitments; the Organisation accepts them and will be informed of any change;
          </li>
          <li>the Publisher helps the Organisation respond to requests from data subjects exercising their rights;</li>
          <li>
            at the end of the contract, the Publisher returns and then deletes the data under the conditions of article
            8.
          </li>
        </ul>
        <p>
          The Organisation, for its part, undertakes to comply with Law No. 2008-12: inform the people whose data it
          enters, have a lawful basis for this data and complete its own formalities with the Personal Data Protection
          Commission (CDP), including for hosting in the European Union. Pilot M&amp;E is not designed for sensitive
          data (health, political or religious opinions, trade union membership, sex life, ethnic origin, genetic data):
          the Organisation does not enter any, unless the law allows it and the required formalities have been
          completed.
        </p>
      </section>

      <section>
        <h2>10. Availability, support and backups</h2>
        <ul>
          <li>
            The Publisher takes reasonable steps to keep the service continuously accessible, without guaranteeing that
            it will never be interrupted. Maintenance is, as far as possible, announced in advance.
          </li>
          <li>
            Support is provided by e-mail or WhatsApp, on working days, at the contact details given in article 19.
          </li>
          <li>
            Backups depend on the host’s offer. The Publisher does not guarantee that it can restore data lost following
            an incident: the Organisation exports its reports regularly.
          </li>
        </ul>
      </section>

      <section>
        <h2>11. Intellectual property</h2>
        <p>
          Pilot M&amp;E, its code, interface, documentation, brand and logo belong to the Publisher or are licensed to
          it. For the duration of its trial or subscription, the Organisation receives a personal, non-exclusive and
          non-transferable right of use, limited to its own needs. The Publisher may freely use the suggestions it makes
          to improve the service.
        </p>
      </section>

      <section>
        <h2>12. Liability</h2>
        <ul>
          <li>
            The Publisher is bound by an obligation of means. Pilot M&amp;E is a steering aid: the rates, statuses and
            reports it calculates are based on the data entered, and replace neither an independent evaluation nor an
            audit. The Publisher is not responsible for decisions made on the basis of these results.
          </li>
          <li>
            The Publisher is not liable for indirect damage (loss of funding, opportunity, reputation or data), nor for
            damage due to non-compliant use, force majeure or an act of the host or another third party it does not
            control.
          </li>
          <li>
            Its liability, for all causes combined, is limited to the sums paid by the Organisation over the last 12
            months (no sum being due for damage suffered during the free trial). These limits do not apply in the event
            of fraud or gross negligence.
          </li>
        </ul>
      </section>

      <section>
        <h2>13. Unlawful content and reporting</h2>
        <p>
          Anyone who considers that content hosted by the service is unlawful may report it to <Contact />, stating the
          date of the report, their identity, a description of the content and its location, the legal grounds relied on
          and, where applicable, the steps already taken with the author. The Publisher removes or disables access to
          clearly unlawful content without delay, notifies the Organisation concerned and cooperates with the judicial
          authorities.
        </p>
      </section>

      <section>
        <h2>14. Communications</h2>
        <p>
          The Organisation agrees to receive electronically, at its administrator’s address, information relating to the
          contract: invoices, reminders, changes to the terms, incidents. The Publisher does not send marketing without
          prior consent.
        </p>
      </section>

      <section>
        <h2>15. Changes to the terms</h2>
        <p>
          The Publisher may change these terms, in particular to take account of changes in the service or the law. The
          version in force is dated and published on this page; any substantial change is announced to the administrator
          by e-mail {PREAVIS_MODIFICATION_JOURS} days before it takes effect. Failing termination within this period,
          continued use constitutes acceptance. The Publisher keeps the successive versions and the date of acceptance
          of each sign-up, and can produce the version applicable to a given contract.
        </p>
      </section>

      <section>
        <h2>16. Evidence</h2>
        <p>
          The terms are accepted electronically, by ticking the box provided at sign-up: the date and version accepted
          are recorded. The Publisher’s computer records, kept under reasonable security conditions, are binding between
          the parties, unless proven otherwise.
        </p>
      </section>

      <section>
        <h2>17. General provisions</h2>
        <p>
          If a clause is declared void, the others remain applicable. Failure to rely on a clause does not constitute a
          waiver of the right to enforce it. The Publisher may assign the contract to a company that takes over its
          business; the Organisation may not assign it without written consent. These terms are drawn up in French,
          which is the authoritative version.
        </p>
      </section>

      <section>
        <h2>18. Applicable law and disputes</h2>
        <p>
          These terms are governed by Senegalese law. In the event of a dispute, the parties first seek an amicable
          solution, within 30 days of the written complaint. Failing this, the courts of Dakar have sole jurisdiction.
        </p>
      </section>

      <section>
        <h2>19. Contact and complaints</h2>
        <p>
          For any question or complaint: <Contact />
          {env.whatsappNumber ? `, phone and WhatsApp +${env.whatsappNumber}` : null}.
        </p>
      </section>
    </>
  );
}
