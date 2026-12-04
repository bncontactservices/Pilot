import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Logo } from "~/components/brand/Logo";
import { SelecteurLangue } from "~/components/ui/SelecteurLangue";
import { langueCourante } from "~/lib/langue";
import { cheminPublic } from "~/lib/pages-publiques";

export function PageLegale({ titre, children }: { titre: string; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="min-h-dvh">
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
      <main id="contenu" className="mx-auto grid max-w-3xl gap-8 px-4 pb-20 sm:px-6">
        <div className="grid gap-2">
          <h1 className="text-4xl font-extrabold text-navy">{titre}</h1>
        </div>
        {/* Paragraphes et listes justifiés, sans jamais couper un mot en fin de ligne (`hyphens-none`). */}
        <div className="grid gap-8 text-[0.975rem] leading-relaxed hyphens-none [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-navy [&_li]:ml-5 [&_li]:list-disc [&_li]:text-justify [&_p]:text-justify [&_section]:grid [&_section]:gap-3">
          {children}
        </div>
      </main>
    </div>
  );
}

/** Valeur légale à compléter : visible, jamais déguisée en vraie donnée (voir PLACEHOLDERS.md). */
export function ACompleter({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const suffixe = i18n.language?.startsWith("en") ? "to be completed" : "à compléter";
  return (
    <mark className="rounded bg-status-warn/15 px-1 text-status-warn-ink">
      [{children} - {suffixe}]
    </mark>
  );
}

/** En tête des versions anglaises : la traduction est donnée par commodité, la version française fait foi. */
export function NoteTraduction() {
  return (
    <p className="rounded-xl bg-subtle px-4 py-3 text-sm text-muted-foreground">
      This English translation is provided for convenience. In the event of any discrepancy, the French version
      prevails.
    </p>
  );
}
