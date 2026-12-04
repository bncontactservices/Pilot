import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { type Langue, langueCourante } from "./langue";

// Dates et nombres suivent la langue affichée : « 4 déc. 2026 » et « 1 250,5 » en français, « 4 Dec 2026 » et « 1,250.5 »
// en anglais (anglais britannique : le jour avant le mois, comme en français).
const LOCALES_DATE = { fr, en: enGB } as const;
const LOCALES_INTL = { fr: "fr-FR", en: "en-GB" } as const;

/** Code de langue pour les API Intl (« fr-FR » ou « en-GB »). */
export function localeIntl(): string {
  return LOCALES_INTL[langueCourante()];
}

export function formaterDate(iso: string, motif = "d MMM yyyy"): string {
  return format(parseISO(iso), motif, { locale: LOCALES_DATE[langueCourante()] });
}

export function formaterPeriode(debut: string, fin: string): string {
  return `${formaterDate(debut, "MMM yyyy")} – ${formaterDate(fin, "MMM yyyy")}`;
}

/** Jours restants avant une échéance (0 le jour même, négatif une fois passée). */
export function joursRestants(iso: string, maintenant = new Date()): number {
  return differenceInCalendarDays(parseISO(iso), maintenant);
}

export function formaterMontant(valeur: number, devise: string): string {
  return new Intl.NumberFormat(localeIntl(), { style: "currency", currency: devise, maximumFractionDigits: 0 }).format(
    valeur,
  );
}

/** Montant avec ses centimes seulement s'il en a : « 12,5 FCFA » mais « 12 000 FCFA ». Pour les dépenses saisies à la main. */
export function formaterMontantExact(valeur: number, devise: string): string {
  const entier = Number.isInteger(valeur);
  return new Intl.NumberFormat(localeIntl(), {
    style: "currency",
    currency: devise,
    minimumFractionDigits: entier ? 0 : 2,
    maximumFractionDigits: entier ? 0 : 2,
  }).format(valeur);
}

export function initiales(nom: string | null | undefined, email?: string | null): string {
  const source = (nom || email || "?").trim();
  const mots = source.split(/[\s@._-]+/).filter(Boolean);
  return ((mots[0]?.[0] ?? "?") + (mots[1]?.[0] ?? "")).toUpperCase();
}

// Formats créés à la première demande, pour la seule langue affichée : le premier Intl.NumberFormat d'une page coûte
// cher (chargement des données ICU), mieux vaut ne pas le payer au chargement du module (DECISIONS.md, section 49).
const FORMAT_NOMBRE: Partial<Record<Langue, Intl.NumberFormat>> = {};

export function formaterNombre(valeur: number): string {
  const langue = langueCourante();
  FORMAT_NOMBRE[langue] ??= new Intl.NumberFormat(LOCALES_INTL[langue], { maximumFractionDigits: 2 });
  return FORMAT_NOMBRE[langue].format(valeur);
}

/** Signe pourcentage : séparé du nombre en français (« 74 % »), collé en anglais (« 74% »). */
function pourcent(nombre: string): string {
  return langueCourante() === "en" ? `${nombre}%` : `${nombre} %`;
}

/** Valeur suivie de son unité, ex. « 1 250 personnes » ou « 74 % ». */
export function formaterValeur(valeur: number, unite: string): string {
  const nombre = formaterNombre(valeur);
  if (!unite) return nombre;
  return unite === "%" ? pourcent(nombre) : `${nombre} ${unite}`;
}

export function formaterEcart(valeur: number): string {
  return `${valeur > 0 ? "+" : valeur < 0 ? "−" : ""}${formaterNombre(Math.abs(valeur))}`;
}

const FORMAT_TAILLE: Partial<Record<Langue, Intl.NumberFormat>> = {};
const UNITES_TAILLE = { fr: ["o", "Ko", "Mo"], en: ["B", "KB", "MB"] } as const;

/** Taille d'un fichier : « 850 o », « 12,4 Ko », « 3,2 Mo » (« 850 B », « 12.4 KB », « 3.2 MB » en anglais). */
export function formaterTaille(octets: number): string {
  const langue = langueCourante();
  const [o, ko, mo] = UNITES_TAILLE[langue];
  if (octets < 1024) return `${octets} ${o}`;
  FORMAT_TAILLE[langue] ??= new Intl.NumberFormat(LOCALES_INTL[langue], { maximumFractionDigits: 1 });
  if (octets < 1024 * 1024) return `${FORMAT_TAILLE[langue].format(octets / 1024)} ${ko}`;
  return `${FORMAT_TAILLE[langue].format(octets / (1024 * 1024))} ${mo}`;
}

/** Pourcentage arrondi à l'unité : « 74 % » en français, « 74% » en anglais. */
export function formaterPourcentage(valeur: number): string {
  return pourcent(String(Math.round(valeur)));
}

/** Écart signé en points de pourcentage, arrondi à l'unité : « +12 % » (« +12% » en anglais). */
export function formaterEcartPourcentage(valeur: number): string {
  return pourcent(formaterEcart(Math.round(valeur)));
}

/** Ce qui sépare un nombre de son signe % quand ils sont dans deux éléments : une espace insécable en français, rien en anglais. */
export function espacePourcent(): string {
  return langueCourante() === "en" ? "" : "\u00a0";
}
