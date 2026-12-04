import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import type { MetaFunction } from "react-router";
import { Hero } from "~/components/landing/Hero";
import { useAncres } from "~/hooks/useAncres";
import { Navbar } from "~/components/landing/Navbar";
import { metaPagePublique } from "~/lib/seo";

// Tout ce qui est sous le premier écran est découpé en fichiers à part et hydraté ensuite, section par section
// (hydratation sélective de React) : le thread principal n'a pas à tout hydrater avant que la page réponde. Chaque
// section a sa propre frontière Suspense : React l'hydrate dès que son fichier arrive, en tâches courtes, au lieu
// d'attendre les sept et de tout traiter d'un bloc (DECISIONS.md, section 49).
// Le HTML pré-rendu est complet, dans la langue de l'adresse (/ ou /en) ; l'export nommé est converti en export par
// défaut pour React.lazy.
function section<T extends string>(importer: () => Promise<Record<T, React.ComponentType>>, nom: T) {
  const Contenu = lazy<React.ComponentType>(() => importer().then((module) => ({ default: module[nom] })));
  return function Section() {
    return (
      <Suspense fallback={null}>
        <Contenu />
      </Suspense>
    );
  };
}
const Probleme = section(() => import("~/components/landing/Probleme"), "Probleme");
const Solution = section(() => import("~/components/landing/Solution"), "Solution");
const Demo = section(() => import("~/components/landing/Demo"), "Demo");
const Pilotes = section(() => import("~/components/landing/Pilotes"), "Pilotes");
const Tarifs = section(() => import("~/components/landing/Tarifs"), "Tarifs");
const Faq = section(() => import("~/components/landing/Faq"), "Faq");
const Contact = section(() => import("~/components/landing/Contact"), "Contact");
const PiedDePage = section(() => import("~/components/landing/PiedDePage"), "PiedDePage");

// Même module pour / et /en (routes.ts) : la langue des balises vient de l'adresse.
export const meta: MetaFunction = ({ location }) => metaPagePublique("accueil", location.pathname);

/** Landing : les sections A à I du brief. Le contenu est complet et lisible sans JavaScript ni animation. */
export default function Landing() {
  const { t } = useTranslation();
  useAncres();
  return (
    <div className="bruit relative">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-xl focus:bg-card focus:px-4 focus:py-2 focus:font-semibold focus:text-navy focus:shadow-card-hover"
      >
        {t("landing.aller_contenu")}
      </a>
      <div id="debut" aria-hidden className="absolute top-0 left-0 h-px w-px" />
      <Navbar />
      <main id="contenu">
        <Hero />
        <Probleme />
        <Solution />
        <Demo />
        <Pilotes />
        <Tarifs />
        <Faq />
        <Contact />
      </main>
      <PiedDePage />
    </div>
  );
}
