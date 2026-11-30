import { fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { cleStockage } from "~/lib/visite";
import { BoutonPresenterPage, BulleVisite, VisiteProvider } from "./VisiteGuidee";

const P = "/app/projets/p1";

function afficher(chemin: string, utilisateurId = "u1") {
  return render(
    <MemoryRouter initialEntries={[chemin]}>
      <VisiteProvider utilisateurId={utilisateurId}>
        <nav>
          <Link to="/app">Aller aux projets</Link>
          <Link to={`${P}/saisie`}>Aller à la saisie</Link>
          <Link to="/app/inconnue">Aller ailleurs</Link>
        </nav>
        <BoutonPresenterPage apparence="menu" />
        <BulleVisite />
      </VisiteProvider>
    </MemoryRouter>,
  );
}

const bulle = () => screen.queryByRole("complementary");

describe("visite guidée", () => {
  beforeEach(() => window.localStorage.clear());

  it("présente la page à sa première ouverture, sans prendre le focus, avec ses points et ses droits", () => {
    afficher("/app");
    expect(screen.getByRole("complementary", { name: "Vos projets" })).toBeInTheDocument();
    expect(screen.getByText(/chargez le projet exemple/)).toBeInTheDocument();
    expect(screen.getByText(/seul un administrateur en supprime/)).toBeInTheDocument();
    expect(document.activeElement).toBe(document.body);
  });

  it("« Compris » la ferme ; revenir sur la page ne la rouvre pas, une nouvelle page s'ouvre", () => {
    afficher("/app");
    fireEvent.click(screen.getByRole("button", { name: "Compris" }));
    expect(bulle()).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Aller à la saisie" }));
    expect(screen.getByRole("complementary", { name: "Saisir une valeur" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fermer la présentation" }));
    fireEvent.click(screen.getByRole("link", { name: "Aller aux projets" }));
    expect(bulle()).toBeNull();
  });

  it("une page déjà présentée ne se rouvre pas au chargement suivant", () => {
    const premier = afficher("/app");
    premier.unmount();
    afficher("/app");
    expect(bulle()).toBeNull();
    const enregistre = JSON.parse(window.localStorage.getItem(cleStockage("u1"))!);
    expect(enregistre).toEqual({ vues: ["projets"], coupee: false });
  });

  it("« Présenter cette page » la rouvre et y met le focus, Échap la ferme et rend le focus", () => {
    afficher("/app");
    fireEvent.click(screen.getByRole("button", { name: "Compris" }));
    const bouton = screen.getByRole("button", { name: "Présenter cette page" });
    bouton.focus();
    fireEvent.click(bouton);
    const titre = screen.getByRole("heading", { name: "Vos projets" });
    expect(document.activeElement).toBe(titre);
    fireEvent.keyDown(titre, { key: "Escape" });
    expect(bulle()).toBeNull();
    expect(document.activeElement).toBe(bouton);
  });

  it("« Ne plus afficher » coupe l'ouverture automatique, mais le bouton marche toujours et peut la réactiver", () => {
    afficher("/app");
    fireEvent.click(screen.getByRole("button", { name: "Ne plus afficher les présentations" }));
    expect(bulle()).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Aller à la saisie" }));
    expect(bulle()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Présenter cette page" }));
    expect(screen.getByRole("complementary", { name: "Saisir une valeur" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Réafficher à chaque nouvelle page" }));
    expect(JSON.parse(window.localStorage.getItem(cleStockage("u1"))!).coupee).toBe(false);
  });

  it("chaque personne a sa propre visite sur un appareil partagé", () => {
    const premier = afficher("/app", "u1");
    fireEvent.click(screen.getByRole("button", { name: "Compris" }));
    premier.unmount();
    afficher("/app", "u2");
    expect(screen.getByRole("complementary", { name: "Vos projets" })).toBeInTheDocument();
  });

  it("sur une adresse sans présentation : ni bulle ni bouton", () => {
    afficher("/app/inconnue");
    expect(bulle()).toBeNull();
    expect(screen.queryByRole("button", { name: "Présenter cette page" })).toBeNull();
  });
});
