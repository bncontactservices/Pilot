import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { changerLangue, type Langue, LANGUES, langueCourante, memoriserLangue, NOMS_LANGUES } from "~/lib/langue";
import { cheminPublic, pagePubliqueDe } from "~/lib/pages-publiques";
import { cn } from "~/lib/utils";

/**
 * Bascule FR / EN. Chaque choix porte le nom de sa langue dans cette langue (« Français », « English ») pour les lecteurs
 * d'écran. `ton` « sombre » sur fond navy, « clair » sur fond sable ou blanc.
 *
 * Sur une page publique (accueil, pages légales), chaque langue a son adresse : le choix est un vrai lien vers la même page
 * dans l'autre langue (que les moteurs suivent), chargée telle qu'elle a été pré-rendue ; la langue active porte
 * aria-current. Ailleurs, ce sont des boutons (aria-pressed) qui changent la langue sur place.
 */
export function SelecteurLangue({
  ton = "clair",
  className,
  onChange,
}: {
  ton?: "clair" | "sombre";
  className?: string;
  onChange?: (langue: Langue) => void;
}) {
  const { t } = useTranslation();
  const courante = langueCourante();
  const publique = pagePubliqueDe(useLocation().pathname);
  return (
    <div
      role="group"
      aria-label={t("langue.libelle")}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border p-0.5 font-mono text-xs font-semibold",
        ton === "sombre" ? "border-white/25" : "border-border bg-card",
        className,
      )}
    >
      {LANGUES.map((langue) => {
        const actif = langue === courante;
        const classe = cn(
          "inline-flex min-h-8 min-w-9 items-center justify-center rounded-full px-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          actif
            ? ton === "sombre"
              ? "bg-white text-navy"
              : "bg-navy text-white"
            : ton === "sombre"
              ? "text-white/80 hover:text-white"
              : "text-navy/75 hover:text-navy",
        );
        const libelle = (
          <>
            <span aria-hidden>{langue.toUpperCase()}</span>
            <span className="sr-only">{NOMS_LANGUES[langue]}</span>
          </>
        );
        if (publique) {
          return (
            <a
              key={langue}
              href={cheminPublic(publique.page, langue)}
              hrefLang={langue}
              lang={langue}
              aria-current={actif ? "true" : undefined}
              title={NOMS_LANGUES[langue]}
              onClick={() => memoriserLangue(langue)}
              className={classe}
            >
              {libelle}
            </a>
          );
        }
        return (
          <button
            key={langue}
            type="button"
            lang={langue}
            aria-pressed={actif}
            title={NOMS_LANGUES[langue]}
            onClick={() => {
              if (actif) return;
              void changerLangue(langue).then(() => onChange?.(langue));
            }}
            className={classe}
          >
            {libelle}
          </button>
        );
      })}
    </div>
  );
}
