import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, type MetaFunction } from "react-router";
import { env } from "~/lib/env";
import { langueCourante } from "~/lib/langue";
import { CHEMINS_PUBLICS } from "~/lib/pages-publiques";
import { metaPagePublique } from "~/lib/seo";
import { ACompleter, NoteTraduction, PageLegale } from "./PageLegale";

// Même module pour l'adresse française et l'adresse anglaise (routes.ts) : la langue des balises vient de l'adresse.
export const meta: MetaFunction = ({ location }) => metaPagePublique("mentions", location.pathname);

// Cette page ne reprend que les rubriques des mentions légales de Farata.net (https://farata.net/mentions-legales), sur
// demande du 27 novembre 2026 : éditeur, hébergement, propriété intellectuelle, protection des données, conditions
// d'utilisation, droit applicable et litiges, question juridique, plus la ligne « Éditeur » que les conditions d'utilisation et la
// politique de confidentialité citent pour identifier l'éditeur. Les textes sont réécrits pour Pilot M&E. Les faits propres
// à l'éditeur ne sont jamais repris d'ailleurs : ils restent « à compléter » (PLACEHOLDERS.md). Les informations que la loi
// sénégalaise n° 2008-08 demande à un éditeur (immatriculation, téléphone, hébergeur des données, prix) ne figurent plus ici :
// voir DECISIONS.md, section 34.
export default function MentionsLegales() {
  const { t } = useTranslation();
  const anglais = langueCourante() === "en";
  const contact = env.contactEmail ? (
    <a href={`mailto:${env.contactEmail}`}>{env.contactEmail}</a>
  ) : (
    <ACompleter>{anglais ? "contact e-mail" : "e-mail de contact"}</ACompleter>
  );
  return (
    <PageLegale titre={t("legal.mentions")}>
      {anglais ? <ContenuEn contact={contact} /> : <ContenuFr contact={contact} />}
    </PageLegale>
  );
}

function ContenuFr({ contact }: { contact: ReactNode }) {
  return (
    <>
      <section>
        <h2>Éditeur du site</h2>
        <p>Informations légales concernant le site Pilot M&amp;E, conformément aux obligations réglementaires.</p>
        <ul>
          <li>Nom du site : Pilot M&amp;E</li>
          <li>Éditeur : {env.editeur ?? <ACompleter>raison sociale</ACompleter>}</li>
          <li>Statut : En cours d’immatriculation</li>
          <li>Siège social : Dakar, Sénégal</li>
          <li>E-mail de contact : {contact}</li>
          <li>Directeur ou directrice de la publication : le gérant ou la gérante de Pilot M&amp;E</li>
        </ul>
      </section>
      <section>
        <h2>Hébergement</h2>
        <ul>
          <li>Hébergeur : Vercel Inc.</li>
          <li>Adresse : 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis</li>
          <li>
            Site web :{" "}
            <a href="https://vercel.com" rel="noreferrer">
              vercel.com
            </a>
          </li>
        </ul>
      </section>
      <section>
        <h2>Propriété intellectuelle</h2>
        <p>
          Le contenu du site (textes, images, logos, graphismes, interface) est protégé par le droit d’auteur et le
          droit des marques. Aucune reproduction, représentation, modification, publication ni adaptation, totale ou
          partielle et par quelque moyen que ce soit, n’est permise sans l’autorisation écrite préalable de l’éditeur.
        </p>
        <p>
          Le nom Pilot M&amp;E, son logo et ses éléments graphiques appartiennent à l’éditeur : les utiliser sans son
          autorisation est interdit.
        </p>
      </section>
      <section>
        <h2>Protection des données</h2>
        <p>
          Conformément à la loi sénégalaise n° 2008-12 sur la protection des données à caractère personnel, vous
          disposez d’un droit d’accès, de rectification, de suppression et d’opposition pour des motifs légitimes à
          l’égard de vos données.
        </p>
        <p>
          Pour plus de détails sur la collecte et le traitement de vos données personnelles, consultez la{" "}
          <Link to="/confidentialite">politique de confidentialité</Link>.
        </p>
      </section>
      <section>
        <h2>Conditions d’utilisation</h2>
        <p>En utilisant Pilot M&amp;E, vous acceptez les conditions générales d’utilisation.</p>
        <ul>
          <li>
            Le service est réservé aux professionnels : organisations non gouvernementales, entreprises et structures
            qui suivent et évaluent des projets.
          </li>
          <li>Les identifiants sont personnels et confidentiels.</li>
          <li>
            Chaque organisation reste responsable des données qu’elle saisit, de leur exactitude et de leur licéité.
          </li>
          <li>
            Un accès qui menace la sécurité du service ou qui sert un usage illicite peut être suspendu ou fermé sans
            délai.
          </li>
        </ul>
        <p>
          <Link to="/conditions-utilisation">Voir les conditions générales d’utilisation complètes</Link>
        </p>
      </section>
      <section>
        <h2>Droit applicable et litiges</h2>
        <p>
          Les présentes mentions légales sont régies par le droit sénégalais. En cas de litige, et après une tentative
          de résolution amiable, les tribunaux de Dakar sont seuls compétents.
        </p>
        <p>Pour toute réclamation, écrivez à : {contact}</p>
      </section>
      <section>
        <h2>Une question juridique ?</h2>
        <p>Pour toute question concernant ces mentions légales, n’hésitez pas à nous contacter : {contact}</p>
      </section>
    </>
  );
}

/** Traduction de courtoisie : la version française fait foi (DECISIONS.md section 45). */
function ContenuEn({ contact }: { contact: ReactNode }) {
  return (
    <>
      <NoteTraduction />
      <section>
        <h2>Site publisher</h2>
        <p>Legal information about the Pilot M&amp;E website, in accordance with regulatory requirements.</p>
        <ul>
          <li>Site name: Pilot M&amp;E</li>
          <li>Publisher: {env.editeur ?? <ACompleter>company name</ACompleter>}</li>
          <li>Status: registration in progress</li>
          <li>Registered office: Dakar, Senegal</li>
          <li>Contact e-mail: {contact}</li>
          <li>Publication director: the manager of Pilot M&amp;E</li>
        </ul>
      </section>
      <section>
        <h2>Hosting</h2>
        <ul>
          <li>Host: Vercel Inc.</li>
          <li>Address: 440 N Barranca Avenue #4133, Covina, CA 91723, United States</li>
          <li>
            Website:{" "}
            <a href="https://vercel.com" rel="noreferrer">
              vercel.com
            </a>
          </li>
        </ul>
      </section>
      <section>
        <h2>Intellectual property</h2>
        <p>
          The content of the site (texts, images, logos, graphics, interface) is protected by copyright and trademark
          law. No reproduction, representation, modification, publication or adaptation, in whole or in part and by any
          means whatsoever, is permitted without the publisher’s prior written authorisation.
        </p>
        <p>
          The Pilot M&amp;E name, its logo and its graphic elements belong to the publisher: using them without its
          authorisation is prohibited.
        </p>
      </section>
      <section>
        <h2>Data protection</h2>
        <p>
          In accordance with Senegalese Law No. 2008-12 on the protection of personal data, you have a right of access,
          rectification, deletion and objection on legitimate grounds with regard to your data.
        </p>
        <p>
          For more details on how your personal data is collected and processed, see the{" "}
          <Link to={CHEMINS_PUBLICS.confidentialite.en}>privacy policy</Link>.
        </p>
      </section>
      <section>
        <h2>Terms of use</h2>
        <p>By using Pilot M&amp;E, you accept the general terms of use.</p>
        <ul>
          <li>
            The service is reserved for professionals: non-governmental organisations, companies and bodies that monitor
            and evaluate projects.
          </li>
          <li>Login credentials are personal and confidential.</li>
          <li>Each organisation remains responsible for the data it enters, its accuracy and its lawfulness.</li>
          <li>
            Access that threatens the security of the service or is used for an unlawful purpose may be suspended or
            closed without notice.
          </li>
        </ul>
        <p>
          <Link to={CHEMINS_PUBLICS.conditions.en}>See the full general terms of use</Link>
        </p>
      </section>
      <section>
        <h2>Applicable law and disputes</h2>
        <p>
          This legal notice is governed by Senegalese law. In the event of a dispute, and after an attempt at amicable
          resolution, the courts of Dakar have sole jurisdiction.
        </p>
        <p>For any complaint, write to: {contact}</p>
      </section>
      <section>
        <h2>A legal question?</h2>
        <p>For any question about this legal notice, feel free to contact us: {contact}</p>
      </section>
    </>
  );
}
