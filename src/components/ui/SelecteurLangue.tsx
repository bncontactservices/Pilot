import { useTranslation } from "react-i18next";
import { changerLangue, type Langue, LANGUES, langueCourante, NOMS_LANGUES } from "~/lib/langue";
import { cn } from "~/lib/utils";

/**
 * Bascule FR / EN. Chaque bouton porte le nom de sa langue dans cette langue (« Français », « English ») pour les lecteurs
 * d'écran, et l'état choisi par aria-pressed. `ton` « sombre » sur fond navy, « clair » sur fond sable ou blanc.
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
            className={cn(
              "min-h-8 min-w-9 rounded-full px-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              actif
                ? ton === "sombre"
                  ? "bg-white text-navy"
                  : "bg-navy text-white"
                : ton === "sombre"
                  ? "text-white/80 hover:text-white"
                  : "text-navy/75 hover:text-navy",
            )}
          >
            <span aria-hidden>{langue.toUpperCase()}</span>
            <span className="sr-only">{NOMS_LANGUES[langue]}</span>
          </button>
        );
      })}
    </div>
  );
}
