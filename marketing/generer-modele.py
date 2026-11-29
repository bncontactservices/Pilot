# Usage : python3 marketing/generer-modele.py marketing/Modele-cadre-logique-Pilot-ME.xlsx (demande le paquet openpyxl).
"""Génère le modèle Excel gratuit « cadre logique et suivi des indicateurs » de Pilot M&E.

Les calculs de la feuille Indicateurs reprennent ceux de l'application (src/lib/kpi.ts) :
valeur actuelle par mode de calcul, atteinte bornée à [0 ; 150 %], valeur attendue linéaire,
statut = atteinte ÷ part de la durée écoulée (seuils 90 % et 60 %), saisie en retard à 1,5 période.
La feuille Saisies a l'en-tête en ligne 1 (Indicateur, Date, Valeur, Commentaire) : l'import de
Pilot M&E reconnaît ces colonnes tout seul.
"""

import sys
from datetime import date

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

SORTIE = sys.argv[1]

NAVY = "0B2545"
EMERAUDE = "0B7A57"
GRIS_CALC = "F0EFEC"
BLEU_SAISIE = "1F4E99"
LIGNE = "D9D6CF"
POLICE = "Arial"

f_base = Font(name=POLICE, size=10)
f_saisie = Font(name=POLICE, size=10, color=BLEU_SAISIE)
f_calc = Font(name=POLICE, size=10, color="000000")
f_entete = Font(name=POLICE, size=10, bold=True, color="FFFFFF")
f_titre = Font(name=POLICE, size=16, bold=True, color=NAVY)
f_sous_titre = Font(name=POLICE, size=10, italic=True, color="5F6B7A")
f_rubrique = Font(name=POLICE, size=11, bold=True, color=NAVY)
f_label = Font(name=POLICE, size=10, bold=True, color=NAVY)
fond_entete = PatternFill("solid", fgColor=NAVY)
fond_calc = PatternFill("solid", fgColor=GRIS_CALC)
fond_saisie = PatternFill("solid", fgColor="FFFFFF")
trait = Side(style="thin", color=LIGNE)
bordure = Border(left=trait, right=trait, top=trait, bottom=trait)
haut_gauche = Alignment(vertical="top", wrap_text=True)
centre = Alignment(horizontal="center", vertical="center", wrap_text=True)

FORMAT_DATE = "dd/mm/yyyy"
FORMAT_NOMBRE = "#,##0.0"
FORMAT_ENTIER = "#,##0"
FORMAT_PCT = "0%"

wb = Workbook()

# ---------------------------------------------------------------------------------------------
# Données d'exemple (fictives) : le projet exemple de Pilot M&E
# ---------------------------------------------------------------------------------------------

CADRE = [
    ("Objectif global", "OG",
     "Contribuer à l'amélioration de la santé des populations rurales par l'accès durable à l'eau potable, à l'hygiène et à l'assainissement.",
     "Statistiques sanitaires des districts ; enquête de population en fin de projet.",
     "Les politiques nationales de l'eau et de l'assainissement restent stables."),
    ("Objectif spécifique", "OS1",
     "Améliorer l'accès durable à l'eau potable des ménages de la zone d'intervention.",
     "Enquêtes trimestrielles auprès des ménages ; contrôles mensuels des points d'eau.",
     "Les nappes phréatiques restent exploitables pendant la durée du projet."),
    ("Résultat", "R1.1",
     "Les points d'eau existants sont réhabilités et fonctionnent durablement.",
     "Procès-verbaux de réception ; fiches de contrôle mensuel.",
     "Les pièces de rechange sont disponibles localement."),
    ("Activité", "A1.1.1", "Réhabiliter les forages en panne.",
     "Bons de commande et procès-verbaux de réception.", ""),
    ("Activité", "A1.1.2", "Former et équiper les artisans réparateurs.",
     "Listes de présence ; inventaire des kits d'outils.", ""),
    ("Résultat", "R1.2",
     "Les comités de gestion assurent l'entretien et la gestion financière des points d'eau.",
     "Comptes rendus de réunion ; carnets de recettes et de dépenses des comités.",
     "Les usagers acceptent de payer l'eau."),
    ("Activité", "A1.2.1", "Mettre en place et former les comités de gestion.",
     "Procès-verbaux de constitution ; listes de présence.", ""),
    ("Objectif spécifique", "OS2",
     "Renforcer les pratiques d'hygiène et l'accès à l'assainissement des ménages.",
     "Rapports des postes de santé ; registres des séances de sensibilisation.",
     "Les ménages acceptent de participer aux séances et de cofinancer leurs latrines."),
    ("Résultat", "R2.1",
     "Les ménages adoptent des pratiques d'hygiène adaptées (lavage des mains, conservation de l'eau).",
     "Registres des séances ; enquêtes de pratiques.",
     "Les relais communautaires restent mobilisés."),
    ("Activité", "A2.1.1", "Animer des séances de sensibilisation avec les relais communautaires.",
     "Registres des séances.", ""),
    ("Résultat", "R2.2", "Les ménages disposent de latrines améliorées.",
     "Procès-verbaux de réception des latrines.",
     "Les fournisseurs livrent les matériaux dans les délais."),
    ("Activité", "A2.2.1", "Accompagner la construction de latrines familiales.",
     "Fiches de suivi de chantier.", ""),
]

# code, nom, niveau, unité, base, cible, fréquence, sens, mode, source, responsable
INDICATEURS = [
    ("I1", "Forages réhabilités", "R1.1", "forages", 0, 40, "Mensuelle", "Croissant", "Cumul",
     "Procès-verbaux de réception", "Ingénieur hydraulicien"),
    ("I2", "Ménages avec accès à l'eau potable", "OS1", "%", 35, 80, "Trimestrielle", "Croissant", "Dernière valeur",
     "Enquête trimestrielle auprès des ménages", "Responsable S&E"),
    ("I3", "Points d'eau fonctionnels", "R1.1", "%", 60, 90, "Mensuelle", "Croissant", "Dernière valeur",
     "Fiches de contrôle mensuel", "Animateur social"),
    ("I4", "Personnes sensibilisées à l'hygiène", "R2.1", "personnes", 0, 12000, "Mensuelle", "Croissant", "Cumul",
     "Registres des séances", "Responsable communication"),
    ("I5", "Latrines familiales construites", "R2.2", "latrines", 0, 1500, "Mensuelle", "Croissant", "Cumul",
     "Procès-verbaux de réception des latrines", "Chargé d'infrastructures"),
    ("I6", "Comités de gestion fonctionnels", "R1.2", "comités", 0, 24, "Trimestrielle", "Croissant", "Dernière valeur",
     "Comptes rendus de réunion des comités", "Animateur social"),
    ("I7", "Cas de diarrhée déclarés par mois", "OS2", "cas", 120, 60, "Mensuelle", "Décroissant", "Dernière valeur",
     "Registres des postes de santé", "Responsable S&E"),
    ("I8", "Temps moyen de collecte de l'eau", "OS1", "minutes", 45, 20, "Mensuelle", "Décroissant", "Moyenne",
     "Enquête auprès des ménages", "Responsable S&E"),
]

FINS_DE_MOIS = [date(2026, m, j) for m, j in [(1, 31), (2, 28), (3, 31), (4, 30), (5, 31), (6, 30), (7, 31), (8, 31), (9, 30), (10, 31)]]
TRIMESTRES = [date(2026, 3, 31), date(2026, 6, 30), date(2026, 9, 30)]

SAISIES_PAR_NOM = {
    "Forages réhabilités": list(zip(FINS_DE_MOIS, [3, 4, 5, 6, 5, 4, 3, 2, 1, 1])),
    "Ménages avec accès à l'eau potable": list(zip(TRIMESTRES, [41, 52, 58])),
    "Points d'eau fonctionnels": list(zip(FINS_DE_MOIS, [62, 65, 68, 70, 74, 77, 80, 82, 84, 86])),
    "Personnes sensibilisées à l'hygiène": list(zip(FINS_DE_MOIS, [700, 800, 900, 900, 1000, 1000, 600, 500, 400, 300])),
    "Latrines familiales construites": list(zip(FINS_DE_MOIS, [40, 60, 70, 80, 70, 60, 50, 40, 30, 20])),
    "Comités de gestion fonctionnels": list(zip(TRIMESTRES, [6, 11, 15])),
    "Cas de diarrhée déclarés par mois": list(zip(FINS_DE_MOIS[:6], [118, 115, 110, 108, 104, 100])),
    "Temps moyen de collecte de l'eau": list(zip(FINS_DE_MOIS, [42, 38, 35, 32, 30, 28, 26, 25, 24, 23])),
}
COMMENTAIRES = {
    ("Forages réhabilités", date(2026, 4, 30)): "PV de réception joints pour les 6 forages",
    ("Ménages avec accès à l'eau potable", date(2026, 9, 30)): "Enquête sur 320 ménages",
    ("Latrines familiales construites", date(2026, 10, 31)): "Retard de livraison des dalles",
    ("Cas de diarrhée déclarés par mois", date(2026, 6, 30)): "Registres de juillet à septembre non transmis",
}

DEBUT_PROJET = date(2026, 1, 1)
FIN_PROJET = date(2026, 12, 31)
DATE_SUIVI = date(2026, 10, 31)

# ---------------------------------------------------------------------------------------------
# Outils de mise en forme
# ---------------------------------------------------------------------------------------------


def entete(ws, ligne, titres, largeurs):
    for i, (titre, largeur) in enumerate(zip(titres, largeurs), start=1):
        c = ws.cell(row=ligne, column=i, value=titre)
        c.font, c.fill, c.alignment, c.border = f_entete, fond_entete, centre, bordure
        ws.column_dimensions[c.column_letter].width = largeur
    ws.row_dimensions[ligne].height = 30


def case(ws, ligne, col, valeur=None, calcul=False, fmt=None):
    c = ws.cell(row=ligne, column=col)
    if valeur is not None:
        c.value = valeur
    c.font = f_calc if calcul else f_saisie
    c.fill = fond_calc if calcul else fond_saisie
    c.border = bordure
    c.alignment = haut_gauche
    if fmt:
        c.number_format = fmt
    return c


def ajuster_hauteur(ws, ligne):
    """Excel n'ajuste pas seul la hauteur d'une ligne à texte renvoyé écrite par openpyxl : on l'estime."""
    import math
    lignes = 1
    for c in ws[ligne]:
        if isinstance(c.value, str) and not c.value.startswith("="):
            largeur = ws.column_dimensions[c.column_letter].width or 10
            lignes = max(lignes, math.ceil(len(c.value) * 1.1 / largeur))
    if lignes > 1:
        ws.row_dimensions[ligne].height = 13 * lignes + 3


def mise_en_page(ws, paysage=True):
    ws.page_setup.orientation = "landscape" if paysage else "portrait"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.sheet_view.showGridLines = False


# ---------------------------------------------------------------------------------------------
# Lisez-moi
# ---------------------------------------------------------------------------------------------

lm = wb.active
lm.title = "Lisez-moi"
lm.column_dimensions["A"].width = 3
lm.column_dimensions["B"].width = 110
mise_en_page(lm, paysage=False)

lignes_lm = [
    ("titre", "Modèle de cadre logique et de suivi des indicateurs"),
    ("sous", "Offert par Pilot M&E, gratuit, à utiliser et à partager librement."),
    ("vide", ""),
    ("rubrique", "À quoi il sert"),
    ("texte", "Poser le cadre logique d'un projet, rattacher chaque indicateur à son niveau, saisir les mesures au fil de l'eau, "
              "et voir à tout moment la valeur actuelle, le pourcentage d'atteinte, la valeur attendue à date et le statut de chaque indicateur."),
    ("vide", ""),
    ("rubrique", "Comment l'utiliser"),
    ("texte", "1. Feuille « Cadre logique » : remplacez l'exemple par votre projet, un niveau par ligne (objectif global, objectifs spécifiques, résultats, activités), chacun avec un code (OG, OS1, R1.1, A1.1.1…)."),
    ("texte", "2. Feuille « Indicateurs », en haut : le nom du projet, ses dates de début et de fin, et la date du suivi (la fin de la période de votre rapport, ou =AUJOURDHUI())."),
    ("texte", "3. Feuille « Indicateurs », tableau : une ligne par indicateur, rattachée à un code du cadre logique, avec unité, valeur de base, cible, fréquence, sens et mode de calcul (listes déroulantes)."),
    ("texte", "4. Feuille « Saisies » : une ligne par mesure (indicateur choisi dans la liste, date, valeur, commentaire). Les colonnes grises de la feuille « Indicateurs » se mettent à jour seules."),
    ("vide", ""),
    ("rubrique", "Légende"),
    ("saisie", "Texte bleu sur fond blanc : à remplir ou à modifier."),
    ("calcul", "Fond gris : calculé automatiquement, à ne pas modifier."),
    ("texte", "Les lignes déjà remplies sont un exemple fictif (projet eau, hygiène et assainissement) : remplacez-les par vos données."),
    ("vide", ""),
    ("rubrique", "Comment les calculs sont faits (les mêmes que dans Pilot M&E)"),
    ("texte", "Valeur actuelle : « Cumul » = valeur de base + somme des saisies depuis le début du projet ; « Dernière valeur » = la saisie la plus récente ; « Moyenne » = moyenne des saisies depuis le début du projet. Seules les saisies jusqu'à la date du suivi comptent."),
    ("texte", "Atteinte : chemin parcouru de la valeur de base vers la cible (0 % = base, 100 % = cible), borné entre 0 et 150 %. Pour un indicateur décroissant, baisser est un progrès."),
    ("texte", "Valeur attendue à date : base + (cible - base) × part de la durée du projet écoulée, comme si la progression était régulière."),
    ("texte", "Statut : atteinte ÷ part de la durée écoulée. 90 % ou plus : « Sur la trajectoire » ; 60 % ou plus : « Vigilance » ; en dessous : « En retard ». Les deux seuils se changent en haut de la feuille « Indicateurs »."),
    ("texte", "Saisie en retard : la dernière saisie date de plus d'une fois et demie la fréquence (7, 30, 91 ou 365 jours)."),
    ("vide", ""),
    ("rubrique", "Importer vos saisies dans Pilot M&E"),
    ("texte", "1. Dans Pilot M&E, créez le projet et ses indicateurs avec exactement les mêmes noms que dans la feuille « Indicateurs »."),
    ("texte", "2. Ouvrez le projet, rubrique Import, déposez ce fichier, puis choisissez la feuille « Saisies » : les colonnes Indicateur, Date, Valeur et Commentaire sont reconnues seules."),
    ("texte", "3. Vérifiez l'aperçu : chaque ligne est contrôlée avant l'import, et les lignes en erreur sont listées avec leur raison. Une date future n'est pas acceptée."),
    ("vide", ""),
    ("rubrique", "Aller plus loin"),
    ("texte", "Pilot M&E reprend ce suivi en ligne pour toute l'équipe : tableau de bord en temps réel, saisie sur téléphone même sans réseau, rapport PDF en un clic. "
              "Démarrage accompagné : une heure avec le fondateur pour importer ce fichier et sortir votre premier rapport. pilot-beige-omega.vercel.app"),
]
for i, (genre, texte) in enumerate(lignes_lm, start=2):
    c = lm.cell(row=i, column=2, value=texte)
    c.alignment = Alignment(vertical="top", wrap_text=True)
    c.font = {"titre": f_titre, "sous": f_sous_titre, "rubrique": f_rubrique}.get(genre, f_base)
    if genre == "saisie":
        c.font, c.fill, c.border = f_saisie, fond_saisie, bordure
    if genre == "calcul":
        c.font, c.fill, c.border = f_calc, fond_calc, bordure
    if genre == "titre":
        lm.row_dimensions[i].height = 26
    elif genre == "texte" and len(texte) > 120:
        lm.row_dimensions[i].height = 14 * (len(texte) // 110 + 1)

# ---------------------------------------------------------------------------------------------
# Cadre logique
# ---------------------------------------------------------------------------------------------

cl = wb.create_sheet("Cadre logique")
mise_en_page(cl)
cl["A1"] = "Cadre logique"
cl["A1"].font = f_titre
cl["A2"] = "Un niveau par ligne. Le code sert à rattacher les indicateurs (feuille « Indicateurs », colonne C)."
cl["A2"].font = f_sous_titre
LIGNE_EN_TETE_CL = 4
PREMIERE_CL, DERNIERE_CL = 5, 60
entete(cl, LIGNE_EN_TETE_CL,
       ["Niveau", "Code", "Intitulé", "Sources de vérification", "Hypothèses", "Indicateurs rattachés (nombre)"],
       [20, 10, 60, 42, 42, 16])
for r in range(PREMIERE_CL, DERNIERE_CL + 1):
    donnee = CADRE[r - PREMIERE_CL] if r - PREMIERE_CL < len(CADRE) else (None,) * 5
    for col, valeur in enumerate(donnee, start=1):
        case(cl, r, col, valeur)
    case(cl, r, 6, f'=IF(B{r}="","",COUNTIF(Indicateurs!$C$12:$C$61,B{r}))', calcul=True, fmt=FORMAT_ENTIER)
    cl.cell(row=r, column=6).alignment = Alignment(horizontal="center", vertical="top")
    ajuster_hauteur(cl, r)
cl.freeze_panes = f"A{PREMIERE_CL}"
dv_niveau = DataValidation(type="list", formula1='"Objectif global,Objectif spécifique,Résultat,Activité"', allow_blank=True,
                           errorTitle="Niveau", error="Choisissez un niveau dans la liste.")
cl.add_data_validation(dv_niveau)
dv_niveau.add(f"A{PREMIERE_CL}:A{DERNIERE_CL}")
plage_cl = f"A{PREMIERE_CL}:E{DERNIERE_CL}"
cl.conditional_formatting.add(plage_cl, FormulaRule(formula=[f'$A{PREMIERE_CL}="Objectif global"'],
                              font=Font(name=POLICE, bold=True, color="FFFFFF"), fill=PatternFill("solid", fgColor="1D3A5F")))
cl.conditional_formatting.add(plage_cl, FormulaRule(formula=[f'$A{PREMIERE_CL}="Objectif spécifique"'],
                              font=Font(name=POLICE, bold=True, color=NAVY), fill=PatternFill("solid", fgColor="E7F1FB")))
cl.conditional_formatting.add(plage_cl, FormulaRule(formula=[f'$A{PREMIERE_CL}="Résultat"'],
                              font=Font(name=POLICE, bold=True, color=NAVY)))
cl.conditional_formatting.add(f"F{PREMIERE_CL}:F{DERNIERE_CL}",
                              FormulaRule(formula=[f'AND($B{PREMIERE_CL}<>"",OR($A{PREMIERE_CL}="Objectif spécifique",$A{PREMIERE_CL}="Résultat"),F{PREMIERE_CL}=0)'],
                                          font=Font(name=POLICE, bold=True, color="A32121"), fill=PatternFill("solid", fgColor="FBEBEB")))
cl["F4"].comment = Comment("Calculé. En rouge : un objectif spécifique ou un résultat sans aucun indicateur rattaché.", "Pilot M&E")

# ---------------------------------------------------------------------------------------------
# Indicateurs
# ---------------------------------------------------------------------------------------------

ind = wb.create_sheet("Indicateurs")
mise_en_page(ind)
ind["A1"] = "Indicateurs et suivi"
ind["A1"].font = f_titre
ind["A2"] = "Les colonnes A à K se remplissent ; les colonnes grises L à R se calculent à partir de la feuille « Saisies »."
ind["A2"].font = f_sous_titre

parametres = [
    (3, "Projet", "Projet exemple - Eau, hygiène et assainissement", None, False),
    (4, "Date de début du projet", DEBUT_PROJET, FORMAT_DATE, False),
    (5, "Date de fin du projet", FIN_PROJET, FORMAT_DATE, False),
    (6, "Date du suivi (fin de la période du rapport)", DATE_SUIVI, FORMAT_DATE, False),
    (7, "Part de la durée du projet écoulée", '=IF(OR(C4="",C5="",C6="",C5<=C4),"",MIN(1,MAX(0,(C6-C4)/(C5-C4))))', FORMAT_PCT, True),
    (8, "Seuil « Sur la trajectoire »", 0.9, FORMAT_PCT, False),
    (9, "Seuil « Vigilance »", 0.6, FORMAT_PCT, False),
]
for ligne, label, valeur, fmt, calcul in parametres:
    ind.cell(row=ligne, column=2, value=label).font = f_label
    case(ind, ligne, 3, valeur, calcul=calcul, fmt=fmt)
ind["C6"].comment = Comment("La fin de la période de votre rapport. Pour suivre au jour le jour, écrivez =AUJOURDHUI().", "Pilot M&E")
ind["C8"].comment = Comment("Seuils par défaut de Pilot M&E : 90 % et 60 % de la trajectoire.", "Pilot M&E")

ind["E3"] = "Statuts à la date du suivi"
ind["E3"].font = f_label
STATUTS = ["Sur la trajectoire", "Vigilance", "En retard", "Aucune donnée"]
for i, statut in enumerate(STATUTS, start=4):
    ind.cell(row=i, column=5, value=statut).font = f_base
    case(ind, i, 6, f'=COUNTIF($Q$12:$Q$61,E{i})', calcul=True, fmt=FORMAT_ENTIER)
ind["E8"] = "Saisies en retard"
ind["E8"].font = f_base
case(ind, 8, 6, '=COUNTIF($R$12:$R$61,"Oui")', calcul=True, fmt=FORMAT_ENTIER)

L_ENT, P1, PN = 11, 12, 61
entete(ind, L_ENT,
       ["Code", "Indicateur (nom exact)", "Niveau du cadre logique (code)", "Unité", "Valeur de base", "Cible",
        "Fréquence de saisie", "Sens", "Mode de calcul", "Source de vérification", "Responsable",
        "Nombre de saisies", "Dernière saisie", "Valeur actuelle", "Atteinte", "Valeur attendue à date", "Statut",
        "Saisie en retard"],
       [7, 34, 13, 11, 10, 10, 13, 12, 14, 30, 22, 10, 12, 11, 10, 12, 17, 10])

SA = "Saisies!$A$2:$A$2000"
SB = "Saisies!$B$2:$B$2000"
SC = "Saisies!$C$2:$C$2000"
for r in range(P1, PN + 1):
    donnee = INDICATEURS[r - P1] if r - P1 < len(INDICATEURS) else (None,) * 11
    for col, valeur in enumerate(donnee, start=1):
        fmt = FORMAT_ENTIER if col in (5, 6) and isinstance(valeur, (int, float)) else None
        case(ind, r, col, valeur, fmt=fmt)
    ind.cell(row=r, column=5).number_format = "General"
    ind.cell(row=r, column=6).number_format = "General"
    formules = {
        12: (f'=IF($B{r}="","",COUNTIFS({SA},$B{r},{SB},"<="&$C$6))', FORMAT_ENTIER),
        13: (f'=IF(OR($B{r}="",N(L{r})=0),"",SUMPRODUCT(MAX(({SA}=$B{r})*({SB}<=$C$6)*{SB})))', FORMAT_DATE),
        14: (f'=IF(OR($B{r}="",N(L{r})=0),"",IF($I{r}="Cumul",$E{r}+SUMIFS({SC},{SA},$B{r},{SB},">="&$C$4,{SB},"<="&$C$6),'
             f'IF($I{r}="Moyenne",IFERROR(AVERAGEIFS({SC},{SA},$B{r},{SB},">="&$C$4,{SB},"<="&$C$6),""),'
             f'SUMIFS({SC},{SA},$B{r},{SB},$M{r}))))', FORMAT_NOMBRE),
        15: (f'=IF(OR(N{r}="",$F{r}=$E{r}),"",MAX(0,MIN(1.5,IF($H{r}="Décroissant",($E{r}-N{r})/($E{r}-$F{r}),(N{r}-$E{r})/($F{r}-$E{r})))))', FORMAT_PCT),
        16: (f'=IF(OR($B{r}="",$C$7=""),"",$E{r}+($F{r}-$E{r})*$C$7)', FORMAT_NOMBRE),
        17: (f'=IF($B{r}="","",IF(O{r}="","Aucune donnée",IF(IF(N($C$7)>0,O{r}/$C$7,O{r})>=$C$8,"Sur la trajectoire",'
             f'IF(IF(N($C$7)>0,O{r}/$C$7,O{r})>=$C$9,"Vigilance","En retard"))))', None),
        18: (f'=IF(OR($B{r}="",M{r}=""),"",IF($C$6-M{r}>1.5*IF($G{r}="Hebdomadaire",7,IF($G{r}="Mensuelle",30,'
             f'IF($G{r}="Trimestrielle",91,365))),"Oui","Non"))', None),
    }
    for col, (formule, fmt) in formules.items():
        case(ind, r, col, formule, calcul=True, fmt=fmt)
    ajuster_hauteur(ind, r)
ind.freeze_panes = f"C{P1}"

for formule_liste, colonne, titre in [
    ('"Hebdomadaire,Mensuelle,Trimestrielle,Annuelle"', "G", "Fréquence"),
    ('"Croissant,Décroissant"', "H", "Sens"),
    ('"Cumul,Dernière valeur,Moyenne"', "I", "Mode de calcul"),
    (f"='Cadre logique'!$B${PREMIERE_CL}:$B${DERNIERE_CL}", "C", "Niveau"),
]:
    dv = DataValidation(type="list", formula1=formule_liste, allow_blank=True, errorTitle=titre,
                        error="Choisissez une valeur dans la liste.")
    ind.add_data_validation(dv)
    dv.add(f"{colonne}{P1}:{colonne}{PN}")
dv_nombre = DataValidation(type="decimal", operator="between", formula1="-1000000000000", formula2="1000000000000",
                           allow_blank=True, errorTitle="Nombre", error="Saisissez un nombre.")
ind.add_data_validation(dv_nombre)
dv_nombre.add(f"E{P1}:F{PN}")

for statut, fond, texte in [("Sur la trajectoire", "E5F4E4", "1E6B34"), ("Vigilance", "F9EEDA", "8A5300"),
                            ("En retard", "FBEBEB", "A32121")]:
    ind.conditional_formatting.add(f"Q{P1}:Q{PN}", CellIsRule(operator="equal", formula=[f'"{statut}"'],
                                   fill=PatternFill("solid", fgColor=fond), font=Font(name=POLICE, bold=True, color=texte)))
ind.conditional_formatting.add(f"R{P1}:R{PN}", CellIsRule(operator="equal", formula=['"Oui"'],
                               font=Font(name=POLICE, bold=True, color="A32121")))
ind["B11"].comment = Comment("Écrivez ici le nom exact que vous donnerez à l'indicateur dans Pilot M&E : l'import des saisies s'appuie sur ce nom.", "Pilot M&E")
ind["I11"].comment = Comment("Cumul : base + somme des saisies. Dernière valeur : la plus récente. Moyenne : moyenne des saisies.", "Pilot M&E")

# ---------------------------------------------------------------------------------------------
# Saisies (feuille importable : en-tête en ligne 1)
# ---------------------------------------------------------------------------------------------

sa = wb.create_sheet("Saisies")
mise_en_page(sa, paysage=False)
entete(sa, 1, ["Indicateur", "Date", "Valeur", "Commentaire"], [40, 13, 12, 55])
lignes_saisies = [(nom, d, v, COMMENTAIRES.get((nom, d), "")) for nom, serie in SAISIES_PAR_NOM.items() for d, v in serie]
for r in range(2, 1001):
    nom, d, v, commentaire = lignes_saisies[r - 2] if r - 2 < len(lignes_saisies) else (None, None, None, None)
    case(sa, r, 1, nom)
    case(sa, r, 2, d, fmt=FORMAT_DATE)
    case(sa, r, 3, v, fmt="General")
    case(sa, r, 4, commentaire or None)
    if r - 2 < len(lignes_saisies):
        ajuster_hauteur(sa, r)
sa.freeze_panes = "A2"
dv_ind = DataValidation(type="list", formula1=f"=Indicateurs!$B${P1}:$B${PN}", allow_blank=True,
                        errorTitle="Indicateur", error="Choisissez un indicateur de la feuille « Indicateurs ».")
dv_date = DataValidation(type="date", operator="between", formula1="DATE(2000,1,1)", formula2="DATE(2100,12,31)",
                         allow_blank=True, errorTitle="Date", error="Saisissez une date (jj/mm/aaaa).")
dv_val = DataValidation(type="decimal", operator="between", formula1="-1000000000000", formula2="1000000000000",
                        allow_blank=True, errorTitle="Valeur", error="Saisissez un nombre.")
for dv, plage in [(dv_ind, "A2:A2000"), (dv_date, "B2:B2000"), (dv_val, "C2:C2000")]:
    sa.add_data_validation(dv)
    dv.add(plage)
sa["A1"].comment = Comment("Choisissez l'indicateur dans la liste : son nom doit être exactement celui de l'indicateur dans Pilot M&E.", "Pilot M&E")

wb.properties.title = "Modèle de cadre logique et de suivi des indicateurs"
wb.properties.creator = "Pilot M&E"
wb.save(SORTIE)
print("écrit :", SORTIE, "-", len(lignes_saisies), "saisies d'exemple")
