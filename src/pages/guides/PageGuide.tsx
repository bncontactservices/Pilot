import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Logo } from "~/components/brand/Logo";
import { SelecteurLangue } from "~/components/ui/SelecteurLangue";
import { DUREE_ESSAI_JOURS } from "~/lib/constants";
import { langueCourante } from "~/lib/langue";
import { CLE_GUIDE, cheminPublic, GUIDES, type Guide } from "~/lib/pages-publiques";

// Guides de suivi-évaluation (DECISIONS.md, section 48) : des pages publiques pré-rendues en français et en anglais,
// écrites pour être utiles par elles-mêmes. Ce qu'elles disent de Pilot M&E se limite à ce que l'application fait déjà.

/** En-tête commun aux guides et à leur sommaire : logo vers l'accueil, choix de la langue. */
export function EnteteGuides() {
  const { t } = useTranslation();
  return (
    <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-6 sm:px-6">
      <Link
        to={cheminPublic("accueil", langueCourante())}
        className="lift rounded-lg"
        aria-label={t("commun.accueil_logo")}
      >
        <Logo />
      </Link>
      <SelecteurLangue />
    </header>
  );
}

/** Mise en page d'un guide : fil d'Ariane, titre, chapeau, contenu, puis les autres guides et l'essai. */
export function PageGuide({ guide, chapeau, children }: { guide: Guide; chapeau: string; children: ReactNode }) {
  const { t } = useTranslation();
  const langue = langueCourante();
  return (
    <div className="min-h-dvh">
      <EnteteGuides />
      <main id="contenu" className="mx-auto grid max-w-3xl gap-8 px-4 pb-20 sm:px-6">
        <div className="grid gap-4">
          <nav aria-label={t("guides.fil")} className="text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link to={cheminPublic("accueil", langue)} className="underline-offset-4 hover:underline">
                  {t("guides.accueil")}
                </Link>
              </li>
              <li aria-hidden>›</li>
              <li>
                <Link to={cheminPublic("guides", langue)} className="underline-offset-4 hover:underline">
                  {t("guides.pied")}
                </Link>
              </li>
              <li aria-hidden>›</li>
              <li aria-current="page" className="text-foreground">
                {t(`${CLE_GUIDE[guide]}.titre`)}
              </li>
            </ol>
          </nav>
          <h1 className="text-4xl font-extrabold text-navy">{t(`${CLE_GUIDE[guide]}.titre`)}</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">{chapeau}</p>
        </div>
        {/* Même typographie que les pages légales : paragraphes justifiés, sans coupure de mot en fin de ligne. */}
        <article className="grid gap-10 text-[0.975rem] leading-relaxed hyphens-none [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-navy [&_ol]:grid [&_ol]:list-decimal [&_ol]:gap-2 [&_ol]:pl-6 [&_p]:text-justify [&_section]:grid [&_section]:gap-4 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-6">
          {children}
        </article>
        <AppelEssai />
        <AutresGuides actuel={guide} />
      </main>
    </div>
  );
}

/** Tableau d'exemple, défilant horizontalement sur un petit écran. */
export function Tableau({ legende, entetes, lignes }: { legende: string; entetes: string[]; lignes: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
        <caption className="bg-subtle px-4 py-2 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {legende}
        </caption>
        <thead>
          <tr className="border-b border-border bg-subtle">
            {entetes.map((entete) => (
              <th key={entete} scope="col" className="px-3 py-2 align-bottom font-semibold text-navy">
                {entete}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((ligne, i) => (
            <tr key={i} className="border-b border-border last:border-0">
              {ligne.map((cellule, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="px-3 py-2 align-top font-semibold text-navy">
                    {cellule}
                  </th>
                ) : (
                  <td key={j} className="px-3 py-2 align-top">
                    {cellule}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ce que l'application fait sur le sujet du guide. */
export function DansPilot({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <section className="rounded-2xl border border-border bg-subtle p-6">
      <h2>{t("guides.dans_pilot")}</h2>
      {children}
    </section>
  );
}

function AppelEssai() {
  const { t } = useTranslation();
  return (
    <aside className="grid gap-4 rounded-2xl bg-navy p-6 text-white sm:p-8">
      <p className="text-xl font-bold">{t("guides.cta.titre")}</p>
      <p className="text-white/85">{t("guides.cta.texte", { jours: DUREE_ESSAI_JOURS })}</p>
      <div className="flex flex-wrap gap-3">
        <Link
          to="/inscription"
          className="lift rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy hover:bg-white/90"
        >
          {t("guides.cta.essai")}
        </Link>
        <Link
          to={cheminPublic("accueil", langueCourante())}
          className="lift rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
        >
          {t("guides.cta.decouvrir")}
        </Link>
      </div>
    </aside>
  );
}

function AutresGuides({ actuel }: { actuel: Guide }) {
  const { t } = useTranslation();
  const langue = langueCourante();
  return (
    <nav aria-labelledby="autres-guides" className="grid gap-3">
      <h2 id="autres-guides" className="text-xl font-bold text-navy">
        {t("guides.autres")}
      </h2>
      <ul className="grid gap-2">
        {GUIDES.filter((guide) => guide !== actuel).map((guide) => (
          <li key={guide}>
            <Link to={cheminPublic(guide, langue)} className="font-semibold text-navy underline underline-offset-4">
              {t(`${CLE_GUIDE[guide]}.titre`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
