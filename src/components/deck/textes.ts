// Textes de la présentation client (/deck), en français et en anglais. Une présentation est un document éditorial : ses
// phrases vivent ici plutôt que dans fr.json / en.json, à côté de la mise en page qu'elles remplissent (Diapos.tsx).
// Les deux langues ont exactement la même forme (type TextesDeck) : une clé oubliée ne compile pas.

import { type Langue, langueCourante } from "~/lib/langue";

const FR = {
  bientot: "Bientôt",
  donneesDemo: "Données de démonstration",
  titre: {
    etiquette: "Présentation",
    debut: "Pilotez vos projets avec des données ",
    mot: "fiables",
    fin: ", en temps réel.",
    sousTitre:
      "Tout le suivi-évaluation d’un projet, du cadre logique au rapport du bailleur, dans une application simple, pensée pour les équipes d’Afrique de l’Ouest.",
    preparePour: "Préparé pour",
    presentation: "Présentation",
    baseline: "Pilotez vos projets avec des données fiables, en temps réel.",
  },
  constat: {
    etiquette: "Le constat",
    titreLu: "Données dispersées, rapports longs, décisions aveugles",
    titre: "Vos données sont dispersées. Vos rapports prennent des heures. Vos décisions manquent de visibilité.",
    cartes: [
      {
        titre: "Des données dispersées",
        texte: "Excel sur un poste, WhatsApp sur un autre, des e-mails égarés : personne n’a la version à jour.",
      },
      {
        titre: "Des rapports qui prennent des heures",
        texte: "Chaque rapport de bailleur se reconstruit à la main, chiffre par chiffre.",
      },
      {
        titre: "Des décisions à l’aveugle",
        texte: "Sans vue claire de l’avancement, les retards se découvrent trop tard.",
      },
    ],
    sceneEtiquette: "Scène type, à titre d’illustration",
    scene:
      "Lundi, 17 h. Le rapport du bailleur est attendu demain matin. Les chiffres sont dans trois fichiers Excel, un groupe WhatsApp et la boîte mail de l’équipe terrain : il faut tout recompter.",
  },
  cycle: {
    etiquette: "Le cycle complet",
    titreLu: "Tout le cycle du projet, au même endroit",
    titre: "Tout le cycle du projet, au même endroit, pour toute l’équipe.",
    etapes: [
      {
        verbe: "Planifier",
        elements: [
          "Cadre logique : objectifs, résultats, activités",
          "Plan de travail annuel",
          "Phases, étapes et jalons",
          "Composantes en diagramme de Gantt",
          "Zones d’intervention et carte",
        ],
      },
      {
        verbe: "Mettre en œuvre",
        elements: [
          "Saisie des indicateurs, même hors ligne",
          "Import de vos fichiers Excel et CSV",
          "Réalisations avec preuves jointes",
          "Budget et dépenses",
          "Acteurs et bénéficiaires",
        ],
      },
      {
        verbe: "Piloter",
        elements: [
          "Tableau de bord en temps réel",
          "Chaque indicateur face à sa trajectoire",
          "Prochaines étapes créées depuis une alerte",
          "Taux de résultats, physique et financier",
          "Programmes de plusieurs projets",
        ],
      },
      {
        verbe: "Rendre compte",
        elements: [
          "Rapport PDF du projet",
          "Rapport PDF consolidé d’un programme",
          "États d’avancement figés à une date",
          "Documents du projet au même endroit",
        ],
      },
    ],
    rapportEmail: "Rapport de suivi par e-mail",
    note: "Tout ce qui figure ici fonctionne aujourd’hui dans l’application, sauf la mention « Bientôt ».",
  },
  piloter: {
    etiquette: "Piloter",
    titreLu: "Piloter : savoir à tout moment où en est chaque indicateur",
    titre: "Savoir à tout moment où en est chaque indicateur.",
    points: [
      [
        "Un tableau de bord en temps réel",
        "Dès qu’une valeur est enregistrée, l’évolution face à la cible se met à jour sur les écrans de toute l’équipe.",
      ],
      [
        "Chaque indicateur dit où il en est",
        "Valeur, cible, écart à la trajectoire attendue, et un statut : sur la trajectoire, vigilance ou en retard.",
      ],
      [
        "Une alerte devient une action",
        "Sur un indicateur en vigilance ou en retard, une prochaine étape se crée en un clic, avec un responsable et une échéance.",
      ],
    ] as [string, string][],
    fenetre: "Pilot M&E - Tableau de bord",
  },
  planifier: {
    etiquette: "Planifier",
    titreLu: "Planifier : du cadre logique au planning de l’équipe",
    titre: "Du cadre logique au planning de l’équipe.",
    exempleCadre: "Exemple de cadre logique",
    cadre: [
      {
        type: "Objectif global",
        texte: "Améliorer la santé des populations rurales par l’accès à l’eau et à l’hygiène",
      },
      { type: "Objectif spécifique", texte: "Améliorer l’accès durable à l’eau potable des ménages" },
      { type: "Résultat", texte: "Les points d’eau existants sont réhabilités et fonctionnent durablement" },
      { type: "Activité", texte: "Réhabilitation des forages - lot 2", indicateur: "Forages réhabilités" },
    ] as { type: string; texte: string; indicateur?: string }[],
    indicateur: "Indicateur",
    complement:
      "Chaque indicateur se rattache à son niveau du cadre logique. Plan de travail annuel, phases et jalons, zones d’intervention sur carte complètent la planification.",
    gantt: "Composantes et activités, en diagramme de Gantt",
  },
  terrain: {
    etiquette: "Sur le terrain",
    titreLu: "Sur le terrain : saisir, même sans réseau",
    titre: "Sur le terrain : saisir, même sans réseau.",
    points: [
      {
        titre: "Saisie sur téléphone",
        texte: "Un indicateur, une date, une valeur, un commentaire. Une valeur inhabituelle demande confirmation.",
      },
      {
        titre: "Même sans réseau",
        texte: "Les saisies restent sur l’appareil et partent dès que la connexion revient.",
      },
      {
        titre: "Vos fichiers Excel et CSV",
        texte: "Colonnes associées, aperçu, chaque ligne vérifiée avant l’import, rapport des erreurs.",
      },
      {
        titre: "Réalisations et preuves",
        texte: "Quantité, lieu, date, et les pièces qui le prouvent : photos, procès-verbaux, listes de présence.",
      },
      { titre: "Bénéficiaires", texte: "Effectifs par sexe et par tranche d’âge, sans aucune fiche nominative." },
    ],
    telephone: {
      horsLigne: "Vous êtes hors ligne.",
      attente: "2 saisies attendent d’être envoyées.",
      nouvelle: "Nouvelle saisie",
      indicateur: "Indicateur",
      indicateurValeur: "Forages réhabilités",
      date: "Date",
      dateValeur: "02/07/2026",
      valeur: "Valeur",
      commentaire: "Commentaire",
      commentaireValeur: "Forage réceptionné, PV joint",
      enregistrer: "Enregistrer",
    },
  },
  rendreCompte: {
    etiquette: "Rendre compte",
    titreLu: "Rendre compte : le rapport du bailleur en un clic",
    titre: "Le rapport du bailleur, en un clic.",
    points: [
      {
        titre: "Rapport PDF du projet",
        texte: "Logo de l’organisation, période, indicateurs, graphiques et commentaires.",
      },
      {
        titre: "Rapport consolidé d’un programme",
        texte: "Plusieurs projets, leurs taux d’avancement et leurs points d’attention, dans un seul PDF.",
      },
      {
        titre: "États d’avancement figés",
        texte: "Les taux d’une date sont gardés tels quels : d’un rapport à l’autre, on compare sans recalculer.",
      },
      {
        titre: "Budget et dépenses",
        texte: "Par poste et par année, avec le taux financier ; un dépassement est signalé en toutes lettres.",
      },
    ],
    rapportEmail: "Rapport de suivi par e-mail, programmé",
    rapportEmailTexte: "Chaque membre choisit de recevoir le point sur ses projets.",
    projet: "Projet exemple - Eau, hygiène et assainissement",
    avancementAu: "Avancement au 2 juillet 2026",
  },
  demarrer: {
    etiquette: "Démarrer",
    titreLu: "Démarrer en quatre étapes, sans projet informatique",
    titre: "Démarrer en quatre étapes, sans projet informatique.",
    essai: (jours: number) =>
      `Essai gratuit de ${jours} jours, sans carte bancaire. Aucune installation : un navigateur suffit, sur ordinateur comme sur téléphone.`,
    etapes: [
      { titre: "Une démonstration", texte: "30 minutes, sur vos propres indicateurs et votre cadre logique." },
      {
        titre: "Le Démarrage accompagné",
        texte:
          "Une heure avec le fondateur : votre fichier Excel importé, vos indicateurs reliés au cadre logique. Objectif : votre premier rapport PDF à la fin de la séance.",
      },
      {
        titre: "Votre équipe",
        texte: "Formée en 30 minutes, chacun avec son rôle : administrateur, éditeur ou lecteur.",
      },
      {
        titre: "Un plan, quand vous êtes prêts",
        texte: "Facture et virement. Vos données et vos réglages restent en place.",
      },
    ],
    rienPerduEtiquette: "Rien n’est perdu",
    rienPerdu:
      "À la fin de l’essai, vos données restent consultables et exportables en PDF ; la saisie reprend dès l’activation d’un plan.",
  },
  donnees: {
    etiquette: "Vos données",
    titreLu: "Vos données restent les vôtres, et restent protégées",
    titre: "Vos données restent les vôtres, et restent protégées.",
    garanties: [
      ["Rôles", "Administrateur, éditeur, lecteur ; les dépenses sont réservées aux administrateurs."],
      ["Documents privés", "Les pièces jointes sont stockées dans un espace privé et ouvertes par un lien temporaire."],
      ["Aucune fiche nominative", "Les bénéficiaires sont comptés par effectifs, jamais personne par personne."],
      ["Réversibilité", "À la fin de l’essai, vos données restent consultables et exportables en PDF."],
    ] as [string, string][],
    cloisonnementEtiquette: "Cloisonnement",
    cloisonnement: "Chaque organisation ne voit que ses propres données.",
    cloisonnementTexte:
      "La séparation est appliquée par la base de données elle-même, pas seulement par l’application.",
    chiffrementEtiquette: "Chiffrement et hébergement",
    chiffrement: "Échanges chiffrés (HTTPS). Données chiffrées au repos, hébergées dans l’Union européenne (Irlande).",
  },
  offre: {
    etiquette: "L’offre",
    titreLu: "Une offre simple : Starter, Pro et Enterprise",
    titre: "Une offre simple.",
    starter: "Pour démarrer avec un projet.",
    pro: "Pour piloter plusieurs projets en équipe.",
    projets: (n: number) => `${n} projet${n > 1 ? "s" : ""}`,
    kpis: (n: number) => `${n} KPI par projet`,
    utilisateurs: (n: number) => `${n} utilisateur${n > 1 ? "s" : ""}`,
    roles: "Invitations et rôles",
    parMois: "/ mois",
    fcfa: (n: string) => `${n} FCFA`,
    equivalent: (fcfa: string, mensuelAnnuel: string, totalAnnuel: string) =>
      `≈ ${fcfa} par mois (indicatif). En annuel : ${mensuelAnnuel} / mois, soit ${totalAnnuel} par an.`,
    enterprise: "Pour les grandes organisations et les programmes.",
    surDevis: "Sur devis",
    enterpriseInclus: ["Projets, KPI et utilisateurs sur mesure", "Échange direct avec l’équipe"],
    essai: (jours: number) => `Essai de ${jours} jours`,
    essaiSuite: " avec toutes les fonctions Pro, sans carte bancaire, ",
    accompagne: "Démarrage accompagné inclus",
    accompagneSuite:
      " : une heure avec le fondateur pour importer vos données. Facturation par virement, activée par notre équipe.",
    inclus: "Inclus dans tous les plans : export PDF en un clic, import Excel et CSV, tableau de bord en temps réel.",
  },
  fondateur: {
    etiquette: "Le fondateur",
    titreLu: "Le fondateur, un praticien du suivi-évaluation",
    debut: "Construit par un praticien du ",
    mot: "suivi-évaluation",
    fin: ".",
    texte: (produit: string) =>
      `Le fondateur de ${produit} pilote le suivi-évaluation et les données au quotidien, et construit lui-même l’outil.`,
    parcours: [
      {
        quand: "Depuis 2024",
        texte:
          "Responsable suivi-évaluation dans une agence publique sénégalaise : dispositif de suivi-évaluation, indicateurs et tableaux de bord de la direction générale.",
      },
      {
        quand: "2023 - 2024",
        texte:
          "Consultant statisticien et suivi-évaluation dans un cabinet de conseil : évaluations et enquêtes pour des bailleurs comme la GIZ, l’USAID ou Oxfam.",
      },
      { quand: "2020 - 2022", texte: "Risques, conformité et contrôle permanent dans une banque de la zone UMOA." },
      {
        quand: "Formation",
        texte:
          "Master 2 en économétrie appliquée ; certifications en suivi-évaluation (AFD), en MEAL d’urgence (Save the Children) et en Power BI.",
      },
    ],
    mention: (produit: string) =>
      `Organisations citées au titre du parcours du fondateur : ce ne sont pas des clients de ${produit}.`,
  },
  prochaine: {
    etiquette: "Prochaine étape",
    titreLu: "Essayons Pilot M&E sur l’un de vos projets",
    debut: (produit: string) => `Essayons ${produit} sur l’un de `,
    mot: "vos",
    fin: " projets.",
    texte: "Envoyez-nous votre fichier Excel de suivi, tel qu’il est : la démonstration se fait avec lui.",
    demo: {
      titre: "Une démonstration de 30 minutes",
      texte: "Sur vos propres indicateurs, au moment qui vous convient.",
    },
    accompagne: "Le Démarrage accompagné",
    accompagneTexte: (jours: number, lien: string | null) =>
      `Une heure pour repartir avec votre premier rapport PDF, inclus dans l’essai gratuit de ${jours} jours${lien ? ` : ${lien}` : "."}`,
    pilote: {
      titre: "Le programme pilote",
      texte: "Vos retours orientent la suite du produit ; votre témoignage, seulement avec votre accord.",
    },
    whatsapp: "WhatsApp :",
  },
  titres: [
    "Titre",
    "Le constat",
    "Tout le cycle du projet",
    "Piloter",
    "Planifier",
    "Sur le terrain",
    "Rendre compte",
    "Démarrer",
    "Vos données",
    "L’offre",
    "Le fondateur",
    "Prochaine étape",
  ],
  page: {
    titre: "Pilot M&E - Présentation",
    description:
      "Présentation de Pilot M&E : le suivi-évaluation de vos projets, du cadre logique au rapport du bailleur, comment démarrer et l'offre.",
    titreLu: "Pilot M&E - présentation",
    progression: "Progression de la présentation",
    navigation: "Navigation de la présentation",
    precedente: "Diapositive précédente",
    suivante: "Diapositive suivante",
    pleinEcran: "Plein écran",
    annonce: (n: number, total: number, titre: string) => `Diapositive ${n} sur ${total} : ${titre}`,
    diapo: "diapositive",
    diapoLue: (n: number, total: number, titre: string) => `${n} sur ${total} : ${titre}`,
    aValider: "à valider",
  },
};

export type TextesDeck = typeof FR;

const EN: TextesDeck = {
  bientot: "Coming soon",
  donneesDemo: "Demo data",
  titre: {
    etiquette: "Presentation",
    debut: "Steer your projects with ",
    mot: "reliable",
    fin: " data, in real time.",
    sousTitre:
      "A project’s entire monitoring and evaluation, from the logical framework to the donor report, in one simple application, designed for teams in West Africa.",
    preparePour: "Prepared for",
    presentation: "Presentation",
    baseline: "Steer your projects with reliable data, in real time.",
  },
  constat: {
    etiquette: "The problem",
    titreLu: "Scattered data, long reports, blind decisions",
    titre: "Your data is scattered. Your reports take hours. Your decisions lack visibility.",
    cartes: [
      {
        titre: "Scattered data",
        texte: "Excel on one computer, WhatsApp on another, lost e-mails: nobody has the latest version.",
      },
      { titre: "Reports that take hours", texte: "Every donor report is rebuilt by hand, figure by figure." },
      { titre: "Decisions made blind", texte: "Without a clear view of progress, delays are discovered too late." },
    ],
    sceneEtiquette: "Typical scene, for illustration",
    scene:
      "Monday, 5 p.m. The donor report is due tomorrow morning. The figures are in three Excel files, a WhatsApp group and the field team’s mailbox: everything has to be counted again.",
  },
  cycle: {
    etiquette: "The full cycle",
    titreLu: "The whole project cycle, in one place",
    titre: "The whole project cycle, in one place, for the whole team.",
    etapes: [
      {
        verbe: "Plan",
        elements: [
          "Logical framework: objectives, results, activities",
          "Annual work plan",
          "Phases, steps and milestones",
          "Components in a Gantt chart",
          "Areas of intervention and map",
        ],
      },
      {
        verbe: "Implement",
        elements: [
          "Indicator entry, even offline",
          "Import of your Excel and CSV files",
          "Achievements with attached evidence",
          "Budget and spending",
          "Stakeholders and beneficiaries",
        ],
      },
      {
        verbe: "Steer",
        elements: [
          "Real-time dashboard",
          "Each indicator against its trajectory",
          "Next steps created from an alert",
          "Results, physical and financial rates",
          "Programmes of several projects",
        ],
      },
      {
        verbe: "Report",
        elements: [
          "Project PDF report",
          "Consolidated programme PDF report",
          "Progress reports frozen at a date",
          "Project documents in one place",
        ],
      },
    ],
    rapportEmail: "Monitoring report by e-mail",
    note: "Everything shown here works in the application today, except items marked “Coming soon”.",
  },
  piloter: {
    etiquette: "Steer",
    titreLu: "Steer: know at any time where each indicator stands",
    titre: "Know at any time where each indicator stands.",
    points: [
      [
        "A real-time dashboard",
        "As soon as a value is saved, the trend against the target updates on every team member’s screen.",
      ],
      [
        "Each indicator says where it stands",
        "Value, target, gap to the expected trajectory, and a status: on track, watch or late.",
      ],
      [
        "An alert becomes an action",
        "On an indicator to watch or late, a next step is created in one click, with a person responsible and a due date.",
      ],
    ],
    fenetre: "Pilot M&E - Dashboard",
  },
  planifier: {
    etiquette: "Plan",
    titreLu: "Plan: from the logical framework to the team’s schedule",
    titre: "From the logical framework to the team’s schedule.",
    exempleCadre: "Example of a logical framework",
    cadre: [
      {
        type: "Overall objective",
        texte: "Improve the health of rural populations through access to water and hygiene",
      },
      { type: "Specific objective", texte: "Improve households’ sustainable access to drinking water" },
      { type: "Result", texte: "Existing water points are rehabilitated and work sustainably" },
      { type: "Activity", texte: "Borehole rehabilitation - batch 2", indicateur: "Rehabilitated boreholes" },
    ],
    indicateur: "Indicator",
    complement:
      "Each indicator is linked to its level in the logical framework. Annual work plan, phases and milestones, and areas of intervention on a map complete the planning.",
    gantt: "Components and activities, in a Gantt chart",
  },
  terrain: {
    etiquette: "In the field",
    titreLu: "In the field: enter data, even without a network",
    titre: "In the field: enter data, even without a network.",
    points: [
      {
        titre: "Entry on a phone",
        texte: "An indicator, a date, a value, a comment. An unusual value asks for confirmation.",
      },
      {
        titre: "Even without a network",
        texte: "Entries stay on the device and are sent as soon as the connection returns.",
      },
      {
        titre: "Your Excel and CSV files",
        texte: "Matched columns, preview, each row checked before import, error report.",
      },
      {
        titre: "Achievements and evidence",
        texte: "Quantity, place, date, and the documents that prove it: photos, minutes, attendance lists.",
      },
      { titre: "Beneficiaries", texte: "Counts by sex and age group, with no named records at all." },
    ],
    telephone: {
      horsLigne: "You are offline.",
      attente: "2 entries are waiting to be sent.",
      nouvelle: "New entry",
      indicateur: "Indicator",
      indicateurValeur: "Rehabilitated boreholes",
      date: "Date",
      dateValeur: "02/07/2026",
      valeur: "Value",
      commentaire: "Comment",
      commentaireValeur: "Borehole handed over, minutes attached",
      enregistrer: "Save",
    },
  },
  rendreCompte: {
    etiquette: "Report",
    titreLu: "Report: the donor report in one click",
    titre: "The donor report, in one click.",
    points: [
      { titre: "Project PDF report", texte: "Organisation logo, period, indicators, charts and comments." },
      {
        titre: "Consolidated programme report",
        texte: "Several projects, their progress rates and their points of attention, in a single PDF.",
      },
      {
        titre: "Frozen progress reports",
        texte:
          "The rates of a given date are kept as they are: from one report to the next, you compare without recalculating.",
      },
      {
        titre: "Budget and spending",
        texte: "By line and by year, with the financial rate; overspending is flagged in plain words.",
      },
    ],
    rapportEmail: "Scheduled monitoring report by e-mail",
    rapportEmailTexte: "Each member chooses to receive an update on their projects.",
    projet: "Sample project - Water, sanitation and hygiene",
    avancementAu: "Progress as of 2 July 2026",
  },
  demarrer: {
    etiquette: "Get started",
    titreLu: "Get started in four steps, with no IT project",
    titre: "Get started in four steps, with no IT project.",
    essai: (jours: number) =>
      `${jours}-day free trial, no bank card required. Nothing to install: a browser is enough, on a computer or a phone.`,
    etapes: [
      { titre: "A demo", texte: "30 minutes, on your own indicators and your logical framework." },
      {
        titre: "Guided onboarding",
        texte:
          "One hour with the founder: your Excel file imported, your indicators linked to the logical framework. Goal: your first PDF report by the end of the session.",
      },
      { titre: "Your team", texte: "Trained in 30 minutes, each with their role: administrator, editor or viewer." },
      {
        titre: "A plan, when you are ready",
        texte: "Invoice and bank transfer. Your data and settings stay in place.",
      },
    ],
    rienPerduEtiquette: "Nothing is lost",
    rienPerdu:
      "At the end of the trial, your data can still be viewed and exported to PDF; data entry resumes as soon as a plan is activated.",
  },
  donnees: {
    etiquette: "Your data",
    titreLu: "Your data remains yours, and remains protected",
    titre: "Your data remains yours, and remains protected.",
    garanties: [
      ["Roles", "Administrator, editor, viewer; expenses are reserved for administrators."],
      ["Private documents", "Attachments are stored in a private space and opened through a temporary link."],
      ["No named records", "Beneficiaries are counted in numbers, never person by person."],
      ["Reversibility", "At the end of the trial, your data can still be viewed and exported to PDF."],
    ],
    cloisonnementEtiquette: "Isolation",
    cloisonnement: "Each organisation sees only its own data.",
    cloisonnementTexte: "The separation is enforced by the database itself, not just by the application.",
    chiffrementEtiquette: "Encryption and hosting",
    chiffrement: "Encrypted exchanges (HTTPS). Data encrypted at rest, hosted in the European Union (Ireland).",
  },
  offre: {
    etiquette: "The offer",
    titreLu: "A simple offer: Starter, Pro and Enterprise",
    titre: "A simple offer.",
    starter: "To get started with one project.",
    pro: "To steer several projects as a team.",
    projets: (n: number) => `${n} project${n > 1 ? "s" : ""}`,
    kpis: (n: number) => `${n} KPIs per project`,
    utilisateurs: (n: number) => `${n} user${n > 1 ? "s" : ""}`,
    roles: "Invitations and roles",
    parMois: "/ month",
    fcfa: (n: string) => `${n} FCFA`,
    equivalent: (fcfa: string, mensuelAnnuel: string, totalAnnuel: string) =>
      `≈ ${fcfa} per month (indicative). Yearly: ${mensuelAnnuel} / month, i.e. ${totalAnnuel} per year.`,
    enterprise: "For large organisations and programmes.",
    surDevis: "On quotation",
    enterpriseInclus: ["Tailored projects, KPIs and users", "Direct contact with the team"],
    essai: (jours: number) => `${jours}-day trial`,
    essaiSuite: " with all Pro features, no bank card required, ",
    accompagne: "guided onboarding included",
    accompagneSuite:
      ": one hour with the founder to import your data. Billing by bank transfer, activated by our team.",
    inclus: "Included in all plans: one-click PDF export, Excel and CSV import, real-time dashboard.",
  },
  fondateur: {
    etiquette: "The founder",
    titreLu: "The founder, a monitoring and evaluation practitioner",
    debut: "Built by a ",
    mot: "monitoring and evaluation",
    fin: " practitioner.",
    texte: (produit: string) =>
      `The founder of ${produit} runs monitoring, evaluation and data every day, and personally builds the tool.`,
    parcours: [
      {
        quand: "Since 2024",
        texte:
          "Monitoring and evaluation manager at a Senegalese public agency: M&E system, indicators and dashboards for the general management.",
      },
      {
        quand: "2023 - 2024",
        texte:
          "Statistician and M&E consultant at a consulting firm: evaluations and surveys for donors such as GIZ, USAID and Oxfam.",
      },
      { quand: "2020 - 2022", texte: "Risk, compliance and permanent control at a bank in the WAMU zone." },
      {
        quand: "Education",
        texte:
          "Master’s degree in applied econometrics; certifications in monitoring and evaluation (AFD), emergency MEAL (Save the Children) and Power BI.",
      },
    ],
    mention: (produit: string) =>
      `Organisations mentioned as part of the founder’s background: they are not ${produit} customers.`,
  },
  prochaine: {
    etiquette: "Next step",
    titreLu: "Let’s try Pilot M&E on one of your projects",
    debut: (produit: string) => `Let’s try ${produit} on one of `,
    mot: "your",
    fin: " projects.",
    texte: "Send us your monitoring Excel file, as it is: the demo is done with it.",
    demo: { titre: "A 30-minute demo", texte: "On your own indicators, at a time that suits you." },
    accompagne: "Guided onboarding",
    accompagneTexte: (jours: number, lien: string | null) =>
      `One hour to leave with your first PDF report, included in the ${jours}-day free trial${lien ? `: ${lien}` : "."}`,
    pilote: {
      titre: "The pilot programme",
      texte: "Your feedback shapes the product’s next steps; your testimonial, only with your consent.",
    },
    whatsapp: "WhatsApp:",
  },
  titres: [
    "Title",
    "The problem",
    "The whole project cycle",
    "Steer",
    "Plan",
    "In the field",
    "Report",
    "Get started",
    "Your data",
    "The offer",
    "The founder",
    "Next step",
  ],
  page: {
    titre: "Pilot M&E - Presentation",
    description:
      "Presentation of Pilot M&E: monitoring and evaluation of your projects, from the logical framework to the donor report, how to get started and the offer.",
    titreLu: "Pilot M&E - presentation",
    progression: "Presentation progress",
    navigation: "Presentation navigation",
    precedente: "Previous slide",
    suivante: "Next slide",
    pleinEcran: "Full screen",
    annonce: (n: number, total: number, titre: string) => `Slide ${n} of ${total}: ${titre}`,
    diapo: "slide",
    diapoLue: (n: number, total: number, titre: string) => `${n} of ${total}: ${titre}`,
    aValider: "to be confirmed",
  },
};

const TEXTES: Record<Langue, TextesDeck> = { fr: FR, en: EN };

/** Textes de la présentation dans la langue affichée. */
export function textesDeck(langue: Langue = langueCourante()): TextesDeck {
  return TEXTES[langue];
}
