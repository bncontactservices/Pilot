import { useTranslation } from "react-i18next";
import { Link, type MetaFunction } from "react-router";
import { langueCourante } from "~/lib/langue";
import { CLE_GUIDE, cheminPublic, GUIDES } from "~/lib/pages-publiques";
import { metaPagePublique } from "~/lib/seo";
import { EnteteGuides } from "./PageGuide";

// Sommaire des guides, en français (/guides) et en anglais (/en/guides) : la langue des balises vient de l'adresse.
export const meta: MetaFunction = ({ location }) => metaPagePublique("guides", location.pathname);

export default function Guides() {
  const { t } = useTranslation();
  const langue = langueCourante();
  return (
    <div className="min-h-dvh">
      <EnteteGuides />
      <main id="contenu" className="mx-auto grid max-w-3xl gap-8 px-4 pb-20 sm:px-6">
        <div className="grid gap-4">
          <h1 className="text-4xl font-extrabold text-navy">{t("guides.titre")}</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">{t("guides.chapeau")}</p>
        </div>
        <ul className="grid gap-4">
          {GUIDES.map((guide) => (
            <li key={guide} className="grid gap-2 rounded-2xl border border-border p-6">
              <h2 className="text-xl font-bold text-navy">
                <Link to={cheminPublic(guide, langue)} className="underline-offset-4 hover:underline">
                  {t(`${CLE_GUIDE[guide]}.titre`)}
                </Link>
              </h2>
              <p className="text-muted-foreground">{t(`${CLE_GUIDE[guide]}.description`)}</p>
              <Link
                to={cheminPublic(guide, langue)}
                className="w-fit text-sm font-semibold text-navy underline underline-offset-4"
                aria-label={t("guides.lire_titre", { titre: t(`${CLE_GUIDE[guide]}.titre`) })}
              >
                {t("guides.lire")}
              </Link>
            </li>
          ))}
        </ul>
        <p>
          <Link to={cheminPublic("accueil", langue)} className="font-semibold text-navy underline underline-offset-4">
            {t("guides.cta.decouvrir")}
          </Link>
        </p>
      </main>
    </div>
  );
}
