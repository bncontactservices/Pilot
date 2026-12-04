// Le rapport de suivi envoyé par e-mail (Lot 4b) : de quoi composer le message à partir du contenu que renvoie la base
// (public.rapports_contenu). Aucune dépendance et aucun accès à Deno : le texte et le HTML se testent avec Vitest
// (src/lib/rapport-email.test.ts). Les chiffres sont ceux des vues d'avancement, sans aucun recalcul ; les points d'attention
// suivent les mêmes règles que le rapport PDF d'un programme (src/lib/rapport/programme.ts).
//
// Chaque texte venu des données (organisation, projet, programme, nom du membre) est échappé avant d'entrer dans le HTML.
// Le message est rédigé dans la langue du profil du destinataire : le français par défaut, ou l'anglais (DECISIONS.md, section 45).

export type StatutResultats = "ok" | "warn" | "alert" | "none";

export type ProgrammeRapport = {
  id: string;
  nom: string;
  nb_projets: number;
  taux_resultats: number | null;
  taux_physique: number | null;
  taux_financier: number | null;
  nb_projets_depassement: number;
};

export type ProjetRapport = {
  id: string;
  nom: string;
  statut: string;
  programme_id: string | null;
  date_fin: string | null;
  statut_resultats: StatutResultats | null;
  taux_resultats: number | null;
  taux_physique: number | null;
  taux_financier: number | null;
  nb_etapes_en_retard: number;
  nb_kpis: number;
  nb_kpis_avec_donnees: number;
};

export type ContenuRapport = {
  organisation: { nom: string; devise: string } | null;
  seuils: { vert: number; ambre: number };
  programmes: ProgrammeRapport[];
  projets: ProjetRapport[];
};

export type Cadence = "hebdomadaire" | "mensuelle" | "exemple";
export type LangueRapport = "fr" | "en";
type CadenceProgrammee = Exclude<Cadence, "exemple">;

export type ParametresMessage = {
  contenu: ContenuRapport;
  /** Nom du membre (sert à la formule d'accueil) ; absent, on écrit « Bonjour, » (« Hello, »). */
  destinataire: string | null;
  cadence: Cadence;
  /** Adresse de l'application (https, ou http en local), sans barre finale. */
  appUrl: string;
  date: Date;
  /** Langue du destinataire, celle de son profil ; le français par défaut. */
  langue?: LangueRapport;
};

export type Message = { sujet: string; html: string; texte: string };

// Couleurs de la marque ; les teintes de statut sont celles de l'application (encre foncée sur fond clair).
const MARINE = "#0B2545";
const STATUTS: Record<StatutResultats, { encre: string; fond: string }> = {
  ok: { encre: "#0B6B4D", fond: "#DDF3EA" },
  warn: { encre: "#7A4B00", fond: "#FDEFD0" },
  alert: { encre: "#A12A1F", fond: "#FBE3E0" },
  none: { encre: "#4A5560", fond: "#ECEFF2" },
};

const pluriel = (n: number, un: string, plusieurs: string) => (n === 1 ? un : plusieurs);

/** Les textes du message en français (la référence). */
const FR = {
  statuts: {
    ok: "Dans la trajectoire",
    warn: "À surveiller",
    alert: "En retard",
    none: "Pas de donnée",
  } as Record<StatutResultats, string>,
  /** Ce qui sépare un libellé de sa valeur : « libellé : valeur » en français, « label: value » en anglais. */
  deuxPoints: " : ",
  attention: {
    resultats: (nom: string) => `« ${nom} » : les résultats sont en retard sur la trajectoire attendue (statut rouge).`,
    budget: (nom: string, taux: string) => `« ${nom} » : le budget est dépassé (${taux} du budget prévu).`,
    etapes: (nom: string, n: number) => `« ${nom} » : ${n} ${pluriel(n, "étape en retard", "étapes en retard")}.`,
    sansDonnees: (nom: string) => `« ${nom} » : aucune donnée d'indicateur, les résultats ne sont pas évalués.`,
    aucun:
      "Aucun point d'attention : aucun projet n'est en alerte, en dépassement de budget ou en retard sur ses étapes.",
  },
  sujetExemple: (org: string) => `Exemple de rapport de suivi - ${org}`,
  sujet: (cadence: CadenceProgrammee, org: string, date: string) =>
    `Rapport de suivi ${cadence === "hebdomadaire" ? "hebdomadaire" : "mensuel"} - ${org} · ${date}`,
  votreOrganisation: "votre organisation",
  accueil: (nom: string | null) => (nom ? `Bonjour ${nom},` : "Bonjour,"),
  introVide: (org: string, date: string) => `Aucun projet n'est en cours de suivi dans ${org} au ${date}.`,
  intro: (org: string, date: string, n: number, alerte: number) =>
    `Voici l'avancement de ${org} au ${date} : ${n} ${pluriel(n, "projet suivi", "projets suivis")}, ${alerte} ${pluriel(alerte, "en retard sur ses résultats", "en retard sur leurs résultats")}.`,
  pourquoiExemple: "Ceci est un exemple, envoyé à votre demande : il ne change rien à vos envois programmés.",
  pourquoi: (cadence: CadenceProgrammee) =>
    `Vous recevez ce rapport ${cadence === "hebdomadaire" ? "chaque semaine" : "chaque mois"} parce que vous l'avez demandé dans votre profil.`,
  projets: (n: number) => `${n} ${pluriel(n, "projet", "projets")}`,
  resultats: "résultats",
  physique: "physique",
  financier: "financier",
  titreProgrammes: "Programmes",
  titreProjets: "Projets",
  titreAttention: "Points d'attention",
  colonnesProgrammes: ["Programme", "Résultats", "Physique", "Financier"],
  colonnesProjets: ["Projet", "Résultats", "Physique", "Financier"],
  ouvrir: "Ouvrir Pilot M&E",
  arreter: "Pour l'arrêter ou changer la fréquence",
  lienParametres: "paramètres de votre profil",
  enTete: "Rapport de suivi",
};

/** Les mêmes textes en anglais ; les libellés de statut sont ceux de l'application (src/i18n/en.json, kpi.statuts). */
const EN: typeof FR = {
  statuts: { ok: "On track", warn: "Watch", alert: "Late", none: "No data" },
  deuxPoints: ": ",
  attention: {
    resultats: (nom) => `“${nom}”: results are behind the expected trajectory (red status).`,
    budget: (nom, taux) => `“${nom}”: the budget is exceeded (${taux} of the planned budget).`,
    etapes: (nom, n) => `“${nom}”: ${n} ${pluriel(n, "milestone late", "milestones late")}.`,
    sansDonnees: (nom) => `“${nom}”: no indicator data, results are not assessed.`,
    aucun: "No points of attention: no project is on alert, over budget or behind on its milestones.",
  },
  sujetExemple: (org) => `Sample monitoring report - ${org}`,
  sujet: (cadence, org, date) =>
    `${cadence === "hebdomadaire" ? "Weekly" : "Monthly"} monitoring report - ${org} · ${date}`,
  votreOrganisation: "your organisation",
  accueil: (nom) => (nom ? `Hello ${nom},` : "Hello,"),
  introVide: (org, date) => `No project is being monitored in ${org} as of ${date}.`,
  intro: (org, date, n, alerte) =>
    `Here is the progress of ${org} as of ${date}: ${n} ${pluriel(n, "project monitored", "projects monitored")}, ${alerte} behind on results.`,
  pourquoiExemple: "This is a sample, sent at your request: it does not change your scheduled reports.",
  pourquoi: (cadence) =>
    `You receive this report ${cadence === "hebdomadaire" ? "every week" : "every month"} because you asked for it in your profile.`,
  projets: (n) => `${n} ${pluriel(n, "project", "projects")}`,
  resultats: "results",
  physique: "physical",
  financier: "financial",
  titreProgrammes: "Programmes",
  titreProjets: "Projects",
  titreAttention: "Points of attention",
  colonnesProgrammes: ["Programme", "Results", "Physical", "Financial"],
  colonnesProjets: ["Project", "Results", "Physical", "Financial"],
  ouvrir: "Open Pilot M&E",
  arreter: "To stop it or change the frequency",
  lienParametres: "your profile settings",
  enTete: "Monitoring report",
};

const TEXTES: Record<LangueRapport, typeof FR> = { fr: FR, en: EN };

export function echapperHtml(valeur: unknown): string {
  return String(valeur ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** « 47,5 % » (« 47.5% » en anglais), ou un tiret quand aucun projet n'a de donnée pour ce taux. */
export function formaterTaux(valeur: number | null | undefined, langue: LangueRapport = "fr"): string {
  if (valeur === null || valeur === undefined || Number.isNaN(Number(valeur))) return "-";
  if (langue === "en") return `${Number(valeur).toLocaleString("en-GB", { maximumFractionDigits: 1 })}%`;
  return `${Number(valeur).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}\u00a0%`;
}

export function formaterDateLongue(date: Date, langue: LangueRapport = "fr"): string {
  return date.toLocaleDateString(langue === "en" ? "en-GB" : "fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const statutDe = (p: ProjetRapport): StatutResultats => p.statut_resultats ?? "none";

/** Les points d'attention : ce que la direction doit voir sans lire tout le tableau. Mêmes règles que le rapport de programme. */
export function pointsAttention(projets: ProjetRapport[], langue: LangueRapport = "fr"): string[] {
  const t = TEXTES[langue].attention;
  const points: string[] = [];
  for (const p of [...projets].sort((a, b) => a.nom.localeCompare(b.nom, langue))) {
    if (p.statut_resultats === "alert") points.push(t.resultats(p.nom));
    if (p.taux_financier !== null && Number(p.taux_financier) > 100) {
      points.push(t.budget(p.nom, formaterTaux(p.taux_financier, langue)));
    }
    if (p.nb_etapes_en_retard > 0) points.push(t.etapes(p.nom, p.nb_etapes_en_retard));
    if (p.nb_kpis === 0 || p.nb_kpis_avec_donnees === 0) points.push(t.sansDonnees(p.nom));
  }
  return points;
}

function sujet(p: ParametresMessage, org: string): string {
  const langue = p.langue ?? "fr";
  // Jamais de saut de ligne dans un objet : un nom d'organisation ne doit pas pouvoir en introduire.
  const nom = org.replace(/[\r\n\t]+/g, " ").trim();
  if (p.cadence === "exemple") return TEXTES[langue].sujetExemple(nom);
  return TEXTES[langue].sujet(p.cadence, nom, formaterDateLongue(p.date, langue));
}

function lien(appUrl: string, chemin: string): string {
  return new URL(chemin, `${appUrl}/`).href;
}

const cellule = (contenu: string, extra = "") =>
  `<td style="padding:10px 12px;border-bottom:1px solid #E6E2D9;font-size:14px;color:#1B2733;${extra}">${contenu}</td>`;

function pastille(statut: StatutResultats, texte: string): string {
  const s = STATUTS[statut];
  return `<span style="display:inline-block;padding:3px 9px;border-radius:999px;background:${s.fond};color:${s.encre};font-size:13px;font-weight:600;white-space:nowrap">${echapperHtml(texte)}</span>`;
}

const enTetes = (colonnes: string[]) =>
  colonnes
    .map(
      (c, i) =>
        `<th align="${i === 0 ? "left" : "right"}" style="padding:8px 12px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#4A5560;border-bottom:2px solid ${MARINE}">${echapperHtml(c)}</th>`,
    )
    .join("");

const titre = (texte: string) =>
  `<h2 style="margin:28px 0 8px;font-size:17px;color:${MARINE}">${echapperHtml(texte).replace(/&#39;/g, "'")}</h2>`;

/** Compose le rapport : sujet, HTML (mise en page en tableaux, styles en ligne) et version texte. */
export function composerRapport(p: ParametresMessage): Message {
  const langue = p.langue ?? "fr";
  const t = TEXTES[langue];
  const taux = (valeur: number | null | undefined) => formaterTaux(valeur, langue);
  const org = p.contenu.organisation?.nom ?? t.votreOrganisation;
  const projets = p.contenu.projets;
  const programmes = p.contenu.programmes;
  const attention = pointsAttention(projets, langue);
  const enAlerte = projets.filter((x) => x.statut_resultats === "alert").length;
  const date = formaterDateLongue(p.date, langue);
  const accueil = t.accueil(p.destinataire?.trim() || null);
  const ouvrir = lien(p.appUrl, "/app");
  const parametres = lien(p.appUrl, "/app/parametres");
  const intro = projets.length === 0 ? t.introVide(org, date) : t.intro(org, date, projets.length, enAlerte);
  const pourquoi = p.cadence === "exemple" ? t.pourquoiExemple : t.pourquoi(p.cadence);
  const dp = t.deuxPoints;

  // --- Texte -------------------------------------------------------------------------------------------------
  const lignes: string[] = [accueil, "", intro, ""];
  if (programmes.length > 0) {
    lignes.push(t.titreProgrammes.toUpperCase());
    for (const g of programmes) {
      lignes.push(
        `- ${g.nom} (${t.projets(g.nb_projets)})${dp}${t.resultats} ${taux(g.taux_resultats)}, ${t.physique} ${taux(g.taux_physique)}, ${t.financier} ${taux(g.taux_financier)}`,
      );
    }
    lignes.push("");
  }
  if (projets.length > 0) {
    lignes.push(t.titreProjets.toUpperCase());
    for (const x of projets) {
      lignes.push(
        `- ${x.nom}${dp}${t.resultats} ${taux(x.taux_resultats)} (${t.statuts[statutDe(x)].toLowerCase()}), ${t.physique} ${taux(x.taux_physique)}, ${t.financier} ${taux(x.taux_financier)}`,
      );
    }
    lignes.push("");
  }
  lignes.push(t.titreAttention.toUpperCase());
  if (attention.length === 0) lignes.push(t.attention.aucun);
  else for (const a of attention) lignes.push(`- ${a}`);
  lignes.push("", `${t.ouvrir}${dp}${ouvrir}`, "", pourquoi, `${t.arreter}${dp}${parametres}`);

  // --- HTML --------------------------------------------------------------------------------------------------
  const blocProgrammes =
    programmes.length === 0
      ? ""
      : `${titre(t.titreProgrammes)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
<tr>${enTetes(t.colonnesProgrammes)}</tr>
${programmes
  .map(
    (g) =>
      `<tr>${cellule(`<strong>${echapperHtml(g.nom)}</strong><br><span style="color:#4A5560;font-size:13px">${t.projets(g.nb_projets)}</span>`)}${cellule(taux(g.taux_resultats), "text-align:right")}${cellule(taux(g.taux_physique), "text-align:right")}${cellule(taux(g.taux_financier), "text-align:right")}</tr>`,
  )
  .join("\n")}
</table>`;

  const blocProjets =
    projets.length === 0
      ? ""
      : `${titre(t.titreProjets)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
<tr>${enTetes(t.colonnesProjets)}</tr>
${projets
  .map((x) => {
    const statut = statutDe(x);
    return `<tr>${cellule(`<strong>${echapperHtml(x.nom)}</strong>`)}${cellule(`${pastille(statut, taux(x.taux_resultats))}<br><span style="color:${STATUTS[statut].encre};font-size:12px">${echapperHtml(t.statuts[statut])}</span>`, "text-align:right")}${cellule(taux(x.taux_physique), "text-align:right")}${cellule(taux(x.taux_financier), "text-align:right")}</tr>`;
  })
  .join("\n")}
</table>`;

  const blocAttention = `${titre(t.titreAttention)}${
    attention.length === 0
      ? `<p style="margin:0;font-size:14px;color:#1B2733">${echapperHtml(t.attention.aucun).replace(/&#39;/g, "'")}</p>`
      : `<ul style="margin:0;padding-left:20px;font-size:14px;color:#1B2733;line-height:1.55">${attention.map((a) => `<li>${echapperHtml(a)}</li>`).join("")}</ul>`
  }`;

  const html = `<!doctype html>
<html lang="${langue}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${echapperHtml(sujet(p, org))}</title></head>
<body style="margin:0;padding:0;background:#F7F5F0;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#1B2733">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F5F0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#FFFFFF;border-radius:16px;overflow:hidden">
<tr><td style="background:${MARINE};padding:20px 24px;color:#FFFFFF;font-size:20px;font-weight:700">Pilot M&amp;E <span style="font-weight:400;font-size:14px;opacity:.8">· ${echapperHtml(t.enTete)}</span></td></tr>
<tr><td style="padding:24px">
<p style="margin:0 0 12px;font-size:16px">${echapperHtml(accueil)}</p>
<p style="margin:0;font-size:15px;line-height:1.55">${echapperHtml(intro)}</p>
${blocProgrammes}
${blocProjets}
${blocAttention}
<p style="margin:28px 0 0"><a href="${echapperHtml(ouvrir)}" style="display:inline-block;background:${MARINE};color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:12px 22px;border-radius:999px">${echapperHtml(t.ouvrir)}</a></p>
</td></tr>
<tr><td style="padding:16px 24px 24px;font-size:12px;line-height:1.6;color:#4A5560;border-top:1px solid #E6E2D9">${echapperHtml(pourquoi)}<br>${echapperHtml(t.arreter).replace(/&#39;/g, "'")}${dp}<a href="${echapperHtml(parametres)}" style="color:#0B6B4D">${echapperHtml(t.lienParametres)}</a>.</td></tr>
</table></td></tr></table>
</body></html>`;

  return { sujet: sujet(p, org), html, texte: lignes.join("\n") };
}
