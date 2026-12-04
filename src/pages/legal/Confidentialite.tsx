import { useTranslation } from "react-i18next";
import { Link, type MetaFunction } from "react-router";
import { env } from "~/lib/env";
import { langueCourante } from "~/lib/langue";
import { CHEMINS_PUBLICS } from "~/lib/pages-publiques";
import { metaPagePublique } from "~/lib/seo";
import { CONSERVATION_DEMANDES_MOIS, DELAI_SUPPRESSION_JOURS } from "~/lib/legal";
import { ACompleter, NoteTraduction, PageLegale } from "./PageLegale";

// Même module pour l'adresse française et l'adresse anglaise (routes.ts) : la langue des balises vient de l'adresse.
export const meta: MetaFunction = ({ location }) => metaPagePublique("confidentialite", location.pathname);

function Contact() {
  return env.contactEmail ? (
    <a href={`mailto:${env.contactEmail}`}>{env.contactEmail}</a>
  ) : (
    <ACompleter>{langueCourante() === "en" ? "contact e-mail" : "e-mail de contact"}</ACompleter>
  );
}

// Rédigée selon la loi sénégalaise n° 2008-12 du 25 janvier 2008 sur la protection des données à caractère personnel :
// la collecte directe impose d'informer la personne de neuf points (art. 58) — responsable, finalités, catégories de
// données, destinataires, caractère obligatoire ou facultatif, possibilité de ne plus figurer au fichier, droits d'accès
// et de rectification, durée de conservation, transferts à l'étranger — qui étaient chacun traités ci-dessous.
// Sur demande (27 novembre 2026), la rubrique d'hébergement est réécrite dans le style de celle de Farata.net (« Partage des
// données ») : elle ne parle plus du transfert hors du Sénégal ni de la déclaration à la CDP (voir DECISIONS.md, section 36).
export default function Confidentialite() {
  const { t } = useTranslation();
  return (
    <PageLegale titre={t("legal.confidentialite")}>
      {langueCourante() === "en" ? <ContenuEn /> : <ContenuFr />}
    </PageLegale>
  );
}

function ContenuFr() {
  return (
    <>
      <section>
        <h2>Qui est responsable de vos données ?</h2>
        <p>
          {env.editeur ?? <ACompleter>raison sociale</ACompleter>}, éditeur de Pilot M&amp;E (voir les{" "}
          <Link to="/mentions-legales">mentions légales</Link>), est responsable du traitement des données de compte et
          de contact décrites ci-dessous. Contact pour toute question : <Contact />.
        </p>
        <p>
          Pour les données personnelles que votre organisation saisit dans ses projets (par exemple le nom d’un
          responsable, d’un partenaire ou d’un bénéficiaire), c’est l’organisation qui est responsable du traitement.
          Pilot M&amp;E les traite pour son compte, comme sous-traitant, dans les conditions décrites aux{" "}
          <Link to="/conditions-utilisation">conditions générales d’utilisation</Link>.
        </p>
      </section>
      <section>
        <h2>Quelles données, et pourquoi ?</h2>
        <p>
          Les informations demandées à l’inscription (nom, adresse e-mail, mot de passe, nom de l’organisation) sont
          obligatoires : sans elles, le compte ne peut pas être créé. Le téléphone et le logo sont facultatifs.
        </p>
        <ul>
          <li>
            <strong>Compte et organisation</strong> : nom, adresse e-mail, téléphone facultatif, mot de passe (stocké
            sous forme chiffrée), nom, pays, devise, logo facultatif et plan de l’organisation, membres et rôles,
            invitations en attente (adresse e-mail et rôle de la personne invitée). Finalité : fournir le service
            (exécution du contrat).
          </li>
          <li>
            <strong>Données de pilotage</strong> : programmes, projets, indicateurs, valeurs et commentaires, cadre
            logique, plan de travail, phases et étapes, réalisations, prochaines étapes, états d’avancement, étiquettes,
            et les documents déposés (avec nom, catégorie, taille et auteur du dépôt), l’annuaire d’acteurs (nom d’une
            organisation et, si l’organisation les saisit, la fonction, l’adresse e-mail et le téléphone d’une personne
            à contacter) et, pour les bénéficiaires, des <strong>effectifs agrégés</strong> (nombre de personnes par
            période, catégorie, sexe et tranche d’âge) : Pilot M&amp;E n’enregistre aucune fiche nominative de
            bénéficiaire. Les <strong>localités</strong> (nom, niveau, rattachement et, facultativement, coordonnées
            d’un lieu : village, quartier, commune) désignent des lieux d’intervention, pas des personnes. Un «
            responsable » désigné dans ces écrans est un simple nom saisi librement : ce n’est pas nécessairement un
            utilisateur. Finalité : fournir le service (exécution du contrat).
          </li>
          <li>
            <strong>Historique des modifications</strong> : qui a modifié quoi, et quand. Finalité : assurer la sécurité
            et la traçabilité des données, que la loi impose au responsable de mettre en œuvre.
          </li>
          <li>
            <strong>Rapport de suivi par e-mail</strong>, si vous le demandez dans votre profil : la fréquence choisie
            (chaque semaine ou chaque mois) et les dates du prochain et du dernier envoi. Le message est envoyé à
            l’adresse de votre compte et reprend l’avancement de votre organisation. Finalité : vous envoyer le rapport
            que vous avez demandé (consentement). Vous pouvez l’arrêter à tout moment dans votre profil ; la ligne est
            alors supprimée.
          </li>
          <li>
            <strong>Demandes de contact</strong> (démonstration, client pilote, offre Enterprise) : nom, organisation,
            e-mail et besoin exprimé, ainsi qu’une empreinte non réversible de l’adresse IP, conservée seulement pour
            limiter les envois abusifs (l’adresse elle-même n’est jamais enregistrée). Finalité : répondre à votre
            demande, que vous adressez volontairement (consentement et mesures précontractuelles).
          </li>
        </ul>
        <p>
          Aucune donnée n’est vendue, louée ni utilisée à des fins publicitaires, et aucune prospection commerciale
          n’est envoyée sans votre consentement préalable. Pilot M&amp;E n’est pas conçu pour des données sensibles
          (santé, opinions, appartenance syndicale, vie sexuelle, origine ethnique, données génétiques).
        </p>
      </section>
      <section>
        <h2>Qui reçoit vos données ?</h2>
        <p>
          Les données d’une organisation ne sont visibles que de ses membres, selon leur rôle. Pour faire fonctionner le
          service, l’éditeur s’appuie sur des sous-traitants, choisis pour leurs garanties de sécurité et liés par des
          engagements de confidentialité :
        </p>
        <ul>
          <li>Supabase : base de données, authentification et stockage des fichiers (Union européenne, Irlande).</li>
          <li>Vercel : diffusion du site et de l’application.</li>
          <li>
            Resend : envoi des e-mails d’invitation et de notification, et du rapport de suivi que vous choisissez de
            recevoir.
          </li>
          <li>
            Plausible Analytics : mesure d’audience sans cookie, conçue pour ne pas identifier les visiteurs, si elle
            est activée.
          </li>
          <li>Cloudflare Turnstile : vérification anti-robot du formulaire de contact, si elle est activée.</li>
          <li>
            OpenStreetMap (fondation OpenStreetMap) : images du fond de carte, chargées seulement lorsque la carte des
            zones d’intervention d’un projet est affichée. Votre navigateur les demande directement à ses serveurs :
            votre adresse IP et les caractéristiques de votre navigateur lui sont visibles, mais ni vos données de
            pilotage ni les coordonnées de vos localités ne lui sont transmises, à l’exception de la zone de carte
            affichée.
          </li>
        </ul>
        <p>Les données peuvent aussi être communiquées à une autorité, sur réquisition légale.</p>
      </section>
      <section>
        <h2>Où sont-elles hébergées ?</h2>
        <p>
          Nous ne vendons jamais vos données. Elles sont hébergées dans l’Union européenne (Irlande) et ne sont
          partagées qu’avec :
        </p>
        <ul>
          <li>
            <strong>Prestataires techniques</strong> : hébergement (Vercel), base de données, authentification et
            fichiers (Supabase), e-mails (Resend), ainsi que les services cités plus haut lorsqu’ils sont activés.
          </li>
          <li>
            <strong>Autorités</strong> : si la loi l’exige ou pour protéger nos droits et la sécurité des utilisateurs.
          </li>
        </ul>
        <p>Les données sont chiffrées en transit.</p>
      </section>
      <section>
        <h2>Comment sont-elles protégées ?</h2>
        <ul>
          <li>La base de données elle-même interdit à un membre d’une organisation de lire les données d’une autre.</li>
          <li>Chaque personne n’accède qu’à ce que son rôle autorise (administrateur, éditeur ou lecteur).</li>
          <li>Les mots de passe sont stockés sous forme chiffrée et les échanges sont chiffrés (HTTPS).</li>
          <li>
            Les fichiers sont stockés dans un espace privé et ne se téléchargent que par un lien temporaire, d’une
            minute, délivré aux membres de l’organisation.
          </li>
          <li>Les modifications sont tracées dans un historique.</li>
        </ul>
        <p>
          L’éditeur informe sans délai injustifié l’organisation concernée en cas d’incident de sécurité touchant ses
          données.
        </p>
      </section>
      <section>
        <h2>Cookies et stockage local</h2>
        <p>
          Pilot M&amp;E n’utilise aucun cookie publicitaire ni de suivi. Pour vous garder connecté, l’application
          conserve votre session dans le stockage local de votre navigateur ; elle s’efface quand vous vous déconnectez.
          Si la vérification anti-robot Turnstile est activée, Cloudflare peut déposer des données techniques dans votre
          navigateur le temps de cette vérification, nécessaire à l’envoi du formulaire ; vous pouvez à la place nous
          écrire par e-mail ou par WhatsApp. Votre choix de langue (français ou anglais) est aussi gardé dans le
          stockage local de votre navigateur.
        </p>
        <p>
          Pour que la saisie d’indicateurs reste possible sans réseau, l’application garde aussi, sur l’appareil et dans
          le stockage de votre navigateur : l’enveloppe de l’application (ses fichiers, par un « service worker ») ; ce
          qui sert à ouvrir un projet et à saisir (votre organisation, vos projets, leurs indicateurs, leurs saisies,
          les localités et zones d’intervention) ; et les valeurs saisies sans réseau qui n’ont pas encore été envoyées.
          Ces données sont celles de votre compte seul. Le contenu gardé pour l’ouverture sans réseau s’efface à la
          déconnexion. Une saisie non envoyée n’est jamais supprimée sans que vous l’ayez voulu : la déconnexion vous
          demande de l’envoyer ou de la supprimer ; si votre session se termine d’elle-même, elle reste sur l’appareil,
          à la disposition de votre seul compte, jusqu’à son envoi. Ces données ne sont pas chiffrées au-delà de la
          protection de l’appareil : sur un appareil partagé, déconnectez-vous après usage.
        </p>
      </section>
      <section>
        <h2>Combien de temps ?</h2>
        <ul>
          <li>
            <strong>Données d’une organisation</strong> : tant que son compte est actif. À la fin de l’essai,
            l’organisation passe en lecture seule : ses données restent consultables et exportables jusqu’à l’activation
            d’un plan. Après la fermeture du compte, elles sont supprimées, fichiers compris, dans un délai de{" "}
            {DELAI_SUPPRESSION_JOURS} jours, ou plus tôt sur demande écrite de l’administrateur.
          </li>
          <li>
            <strong>Demandes de contact</strong> : {CONSERVATION_DEMANDES_MOIS} mois à compter du dernier échange.
          </li>
          <li>
            <strong>Historique des modifications</strong> : conservé avec les données de l’organisation, et supprimé
            avec elles.
          </li>
        </ul>
      </section>
      <section>
        <h2>Vos droits</h2>
        <p>
          Conformément à la loi sénégalaise n° 2008-12 sur la protection des données à caractère personnel, vous
          disposez des droits suivants :
        </p>
        <ul>
          <li>
            <strong>Accès</strong> : obtenir la confirmation que vos données sont traitées, et en demander une copie.
          </li>
          <li>
            <strong>Rectification</strong> : corriger des informations inexactes ou incomplètes.
          </li>
          <li>
            <strong>Suppression</strong> : demander la suppression de votre compte et de vos données.
          </li>
          <li>
            <strong>Portabilité</strong> : recevoir vos données dans un format structuré et lisible.
          </li>
          <li>
            <strong>Opposition</strong> : vous opposer, pour des motifs légitimes, à certains traitements, et sans frais
            à toute prospection. Vous pouvez aussi demander à ne plus figurer dans un fichier.
          </li>
        </ul>
        <p>
          Pour les exercer, écrivez à <Contact />, en justifiant de votre identité. La rectification ou la suppression
          est faite sans frais, dans un délai d’un mois après l’enregistrement de la demande ; nous répondons dans le
          même délai à une demande d’accès. Si vos données figurent dans les projets d’une organisation cliente, nous
          vous orientons vers elle, qui en est responsable, et l’aidons à répondre.
        </p>
      </section>
      <section>
        <h2>Mises à jour de cette politique</h2>
        <p>
          Cette politique peut évoluer avec le produit : la version en vigueur est celle publiée sur cette page.
          L’éditeur conserve les versions successives.
        </p>
      </section>
    </>
  );
}

/** Traduction de courtoisie : la version française fait foi (DECISIONS.md section 45). */
function ContenuEn() {
  return (
    <>
      <NoteTraduction />
      <section>
        <h2>Who is responsible for your data?</h2>
        <p>
          {env.editeur ?? <ACompleter>company name</ACompleter>}, publisher of Pilot M&amp;E (see the{" "}
          <Link to={CHEMINS_PUBLICS.mentions.en}>legal notice</Link>), is the controller of the account and contact data
          described below. Contact for any question: <Contact />.
        </p>
        <p>
          For the personal data your organisation enters in its projects (for example the name of a manager, a partner
          or a beneficiary), the organisation is the data controller. Pilot M&amp;E processes it on the organisation’s
          behalf, as a processor, under the conditions described in the{" "}
          <Link to={CHEMINS_PUBLICS.conditions.en}>general terms of use</Link>.
        </p>
      </section>
      <section>
        <h2>What data, and why?</h2>
        <p>
          The information requested at sign-up (name, e-mail address, password, organisation name) is mandatory: without
          it, the account cannot be created. The phone number and the logo are optional.
        </p>
        <ul>
          <li>
            <strong>Account and organisation</strong>: name, e-mail address, optional phone number, password (stored in
            encrypted form), the organisation’s name, country, currency, optional logo and plan, members and roles,
            pending invitations (e-mail address and role of the invited person). Purpose: to provide the service
            (performance of the contract).
          </li>
          <li>
            <strong>Steering data</strong>: programmes, projects, indicators, values and comments, logical framework,
            work plan, phases and milestones, achievements, next steps, progress reports, tags, and uploaded documents
            (with name, category, size and uploader), the stakeholder directory (name of an organisation and, if the
            organisation enters them, the job title, e-mail address and phone number of a contact person) and, for
            beneficiaries, <strong>aggregated counts</strong> (number of people by period, category, sex and age group):
            Pilot M&amp;E stores no named beneficiary records. <strong>Locations</strong> (name, level, parent and,
            optionally, coordinates of a place: village, neighbourhood, municipality) designate places of intervention,
            not people. A “person responsible” named in these screens is simply a name entered freely: it is not
            necessarily a user. Purpose: to provide the service (performance of the contract).
          </li>
          <li>
            <strong>Change history</strong>: who changed what, and when. Purpose: to ensure the security and
            traceability of data, which the law requires the controller to implement.
          </li>
          <li>
            <strong>Monitoring report by e-mail</strong>, if you request it in your profile: the chosen frequency (every
            week or every month) and the dates of the next and last sending. The message is sent to your account address
            and summarises your organisation’s progress. Purpose: to send you the report you asked for (consent). You
            can stop it at any time in your profile; the entry is then deleted.
          </li>
          <li>
            <strong>Contact requests</strong> (demo, pilot customer, Enterprise offer): name, organisation, e-mail and
            stated needs, as well as a non-reversible fingerprint of the IP address, kept only to limit abusive sending
            (the address itself is never stored). Purpose: to answer your request, which you send voluntarily (consent
            and pre-contractual measures).
          </li>
        </ul>
        <p>
          No data is sold, rented or used for advertising, and no marketing is sent without your prior consent. Pilot
          M&amp;E is not designed for sensitive data (health, opinions, trade union membership, sex life, ethnic origin,
          genetic data).
        </p>
      </section>
      <section>
        <h2>Who receives your data?</h2>
        <p>
          An organisation’s data is visible only to its members, according to their role. To run the service, the
          publisher relies on processors, chosen for their security guarantees and bound by confidentiality commitments:
        </p>
        <ul>
          <li>Supabase: database, authentication and file storage (European Union, Ireland).</li>
          <li>Vercel: delivery of the website and the application.</li>
          <li>Resend: sending invitation and notification e-mails, and the monitoring report you choose to receive.</li>
          <li>Plausible Analytics: cookie-free audience measurement, designed not to identify visitors, if enabled.</li>
          <li>Cloudflare Turnstile: anti-bot check on the contact form, if enabled.</li>
          <li>
            OpenStreetMap (OpenStreetMap Foundation): base map images, loaded only when the map of a project’s areas of
            intervention is displayed. Your browser requests them directly from its servers: your IP address and your
            browser’s characteristics are visible to it, but neither your steering data nor the coordinates of your
            locations are sent to it, apart from the map area displayed.
          </li>
        </ul>
        <p>Data may also be disclosed to an authority, upon legal request.</p>
      </section>
      <section>
        <h2>Where is it hosted?</h2>
        <p>We never sell your data. It is hosted in the European Union (Ireland) and shared only with:</p>
        <ul>
          <li>
            <strong>Technical providers</strong>: hosting (Vercel), database, authentication and files (Supabase),
            e-mails (Resend), as well as the services mentioned above when they are enabled.
          </li>
          <li>
            <strong>Authorities</strong>: if the law requires it or to protect our rights and the safety of users.
          </li>
        </ul>
        <p>Data is encrypted in transit.</p>
      </section>
      <section>
        <h2>How is it protected?</h2>
        <ul>
          <li>The database itself prevents a member of one organisation from reading another organisation’s data.</li>
          <li>Each person accesses only what their role allows (administrator, editor or viewer).</li>
          <li>Passwords are stored in encrypted form and exchanges are encrypted (HTTPS).</li>
          <li>
            Files are stored in a private space and can only be downloaded through a temporary one-minute link, issued
            to the organisation’s members.
          </li>
          <li>Changes are tracked in a history.</li>
        </ul>
        <p>
          The publisher informs the organisation concerned without undue delay in the event of a security incident
          affecting its data.
        </p>
      </section>
      <section>
        <h2>Cookies and local storage</h2>
        <p>
          Pilot M&amp;E uses no advertising or tracking cookies. To keep you signed in, the application keeps your
          session in your browser’s local storage; it is cleared when you sign out. If the Turnstile anti-bot check is
          enabled, Cloudflare may store technical data in your browser for the duration of this check, which is needed
          to send the form; you can instead write to us by e-mail or WhatsApp. Your choice of language (French or
          English) is also kept in your browser’s local storage.
        </p>
        <p>
          So that indicator entry remains possible without a network, the application also keeps, on the device and in
          your browser’s storage: the application shell (its files, through a “service worker”); what is needed to open
          a project and enter data (your organisation, your projects, their indicators, their entries, the locations and
          areas of intervention); and the values entered without a network that have not yet been sent. This data
          belongs to your account alone. The content kept for opening without a network is cleared when you sign out. An
          unsent entry is never deleted without your say-so: signing out asks you to send it or delete it; if your
          session ends on its own, it remains on the device, available to your account alone, until it is sent. This
          data is not encrypted beyond the device’s own protection: on a shared device, sign out after use.
        </p>
      </section>
      <section>
        <h2>How long?</h2>
        <ul>
          <li>
            <strong>An organisation’s data</strong>: as long as its account is active. At the end of the trial, the
            organisation becomes read-only: its data can still be viewed and exported until a plan is activated. After
            the account is closed, it is deleted, files included, within {DELAI_SUPPRESSION_JOURS} days, or sooner at
            the administrator’s written request.
          </li>
          <li>
            <strong>Contact requests</strong>: {CONSERVATION_DEMANDES_MOIS} months from the last exchange.
          </li>
          <li>
            <strong>Change history</strong>: kept with the organisation’s data, and deleted along with it.
          </li>
        </ul>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>
          In accordance with Senegalese Law No. 2008-12 on the protection of personal data, you have the following
          rights:
        </p>
        <ul>
          <li>
            <strong>Access</strong>: obtain confirmation that your data is being processed, and request a copy.
          </li>
          <li>
            <strong>Rectification</strong>: correct inaccurate or incomplete information.
          </li>
          <li>
            <strong>Deletion</strong>: request the deletion of your account and your data.
          </li>
          <li>
            <strong>Portability</strong>: receive your data in a structured, readable format.
          </li>
          <li>
            <strong>Objection</strong>: object, on legitimate grounds, to certain processing, and at no cost to any
            marketing. You can also ask to be removed from a file.
          </li>
        </ul>
        <p>
          To exercise them, write to <Contact />, providing proof of your identity. Rectification or deletion is carried
          out free of charge, within one month of the request being recorded; we answer an access request within the
          same period. If your data appears in a client organisation’s projects, we direct you to that organisation,
          which is responsible for it, and help it respond.
        </p>
      </section>
      <section>
        <h2>Updates to this policy</h2>
        <p>
          This policy may change with the product: the version in force is the one published on this page. The publisher
          keeps the successive versions.
        </p>
      </section>
    </>
  );
}
