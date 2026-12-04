import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import i18n from "~/i18n";
import { SEUIL_AMBRE, SEUIL_VERT } from "~/lib/constants";
import { CHEMINS_PUBLICS, GUIDES, type Guide } from "~/lib/pages-publiques";
import GuideCadreLogique from "./GuideCadreLogique";
import GuideIndicateurs from "./GuideIndicateurs";
import GuideRapport from "./GuideRapport";
import Guides from "./Guides";

const PAGES: Record<Guide, () => React.JSX.Element> = {
  guideCadreLogique: GuideCadreLogique,
  guideIndicateurs: GuideIndicateurs,
  guideRapport: GuideRapport,
};

async function afficher(Page: () => React.JSX.Element, langue: "fr" | "en") {
  await i18n.changeLanguage(langue);
  return render(
    <MemoryRouter>
      <Page />
    </MemoryRouter>,
  );
}

afterEach(async () => {
  await i18n.changeLanguage("fr");
});

describe("Guides de suivi-évaluation", () => {
  it("le sommaire mène à chaque guide, dans la langue affichée", async () => {
    for (const langue of ["fr", "en"] as const) {
      const { unmount } = await afficher(Guides, langue);
      const liens = screen
        .getAllByRole("heading", { level: 2 })
        .map((titre) => within(titre).getByRole("link").getAttribute("href"));
      expect(liens).toEqual(GUIDES.map((guide) => CHEMINS_PUBLICS[guide][langue]));
      unmount();
    }
  });

  for (const guide of GUIDES) {
    it(`${guide} : même plan en français et en anglais, fil d'Ariane, autres guides et essai`, async () => {
      const plans: Record<string, number> = {};
      for (const langue of ["fr", "en"] as const) {
        const { unmount } = await afficher(PAGES[guide], langue);
        expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
        // Fil d'Ariane : accueil, sommaire des guides, page courante.
        const fil = screen.getByRole("navigation", { name: i18n.t("guides.fil") });
        expect(
          within(fil)
            .getAllByRole("link")
            .map((a) => a.getAttribute("href")),
        ).toEqual([CHEMINS_PUBLICS.accueil[langue], CHEMINS_PUBLICS.guides[langue]]);
        // Une rubrique sur ce que fait l'application, puis les deux autres guides et l'essai.
        expect(screen.getByRole("heading", { level: 2, name: i18n.t("guides.dans_pilot") })).toBeInTheDocument();
        const autres = screen.getByRole("navigation", { name: i18n.t("guides.autres") });
        expect(
          within(autres)
            .getAllByRole("link")
            .map((a) => a.getAttribute("href")),
        ).toEqual(GUIDES.filter((g) => g !== guide).map((g) => CHEMINS_PUBLICS[g][langue]));
        expect(screen.getByRole("link", { name: i18n.t("guides.cta.essai") })).toHaveAttribute("href", "/inscription");
        // Les liens internes restent dans la langue de la page (sauf le sélecteur de langue et l'inscription).
        for (const lien of screen.getAllByRole("link")) {
          const href = lien.getAttribute("href")!;
          if (href === "/inscription" || lien.hasAttribute("hreflang")) continue;
          expect(href.startsWith("/en"), href).toBe(langue === "en");
        }
        plans[langue] = screen.getAllByRole("heading", { level: 2 }).length;
        unmount();
      }
      expect(plans.en).toBe(plans.fr);
    });
  }

  it("annonce les seuils de statut réellement appliqués par l'application", async () => {
    await afficher(GuideIndicateurs, "fr");
    expect(
      screen.getByText(new RegExp(`à partir de ${SEUIL_VERT}\\s%.*à partir de ${SEUIL_AMBRE}\\s%`)),
    ).toBeInTheDocument();
  });

  it("présente les chiffres des exemples comme fictifs", async () => {
    for (const guide of GUIDES) {
      const { unmount } = await afficher(PAGES[guide], "fr");
      for (const tableau of screen.getAllByRole("table")) expect(tableau).toHaveTextContent("Exemple fictif");
      unmount();
    }
  });
});
