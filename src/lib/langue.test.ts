import { afterEach, describe, expect, it } from "vitest";
import i18n from "~/i18n";
import {
  formaterDate,
  formaterEcartPourcentage,
  formaterMontant,
  formaterPourcentage,
  formaterTaille,
  formaterValeur,
} from "./format";
import {
  appliquerLangueInitiale,
  changerLangue,
  langueInitiale,
  langueMemorisee,
  langueNavigateur,
  retenirLangueInitiale,
} from "./langue";
import { formaterEuros } from "./tarifs";

afterEach(async () => {
  window.localStorage.clear();
  await i18n.changeLanguage("fr");
});

describe("langue du navigateur", () => {
  it("prend la première langue connue, le français par défaut", () => {
    expect(langueNavigateur(["en-US", "fr-FR"])).toBe("en");
    expect(langueNavigateur(["fr-SN", "en"])).toBe("fr");
    expect(langueNavigateur(["wo-SN", "en-GB"])).toBe("en");
    expect(langueNavigateur(["de-DE"])).toBe("fr");
    expect(langueNavigateur([])).toBe("fr");
  });

  it("cède devant le choix mémorisé sur l'appareil", async () => {
    await changerLangue("en");
    expect(langueMemorisee()).toBe("en");
    expect(langueInitiale()).toBe("en");
    expect(i18n.language).toBe("en");
  });

  it("n'est pas mémorisée quand elle est seulement appliquée", async () => {
    await changerLangue("en", { memoriser: false });
    expect(langueMemorisee()).toBeNull();
  });
});

describe("langue initiale après l'hydratation", () => {
  it("attend que les parties hydratées plus tard le soient, puis applique la langue choisie sans la mémoriser", async () => {
    window.localStorage.setItem("pilot.langue", "en");
    let finir = () => {};
    retenirLangueInitiale(new Promise<void>((resoudre) => (finir = resoudre)));
    const application = appliquerLangueInitiale();
    await new Promise((resoudre) => setTimeout(resoudre, 20));
    expect(i18n.language).toBe("fr");
    finir();
    await application;
    expect(i18n.language).toBe("en");
    expect(window.localStorage.getItem("pilot.langue")).toBe("en");
  });

  it("ne fait rien quand la langue voulue est déjà affichée", async () => {
    window.localStorage.setItem("pilot.langue", "fr");
    await appliquerLangueInitiale();
    expect(i18n.language).toBe("fr");
  });
});

describe("formats selon la langue", () => {
  it("écrit dates, nombres, pourcentages et tailles à l'anglaise", async () => {
    await changerLangue("en");
    expect(i18n.t("kpi.statuts.ok")).toBe("On track");
    expect(formaterDate("2026-12-04", "d MMMM yyyy")).toBe("4 December 2026");
    expect(formaterValeur(1250.5, "boreholes")).toBe("1,250.5 boreholes");
    expect(formaterValeur(74, "%")).toBe("74%");
    expect(formaterPourcentage(74.4)).toBe("74%");
    expect(formaterEcartPourcentage(12.4)).toBe("+12%");
    expect(formaterTaille(12.4 * 1024)).toBe("12.4 KB");
    expect(formaterEuros(25)).toBe("€25");
    expect(formaterMontant(1500000, "XOF")).toContain("1,500,000");
  });

  it("garde les formats français par défaut", () => {
    expect(formaterDate("2026-12-04", "d MMMM yyyy")).toBe("4 décembre 2026");
    expect(formaterValeur(74, "%")).toBe("74 %");
    expect(formaterEcartPourcentage(-3)).toBe("−3 %");
    expect(formaterTaille(12.4 * 1024)).toBe("12,4 Ko");
    expect(formaterEuros(25)).toBe("25 €");
  });
});
