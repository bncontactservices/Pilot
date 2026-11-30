import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { marquerRecuperation, recuperationEnCours } from "~/lib/recuperation";
import Reinitialiser from "./Reinitialiser";

// La page ne propose un nouveau mot de passe qu'après un lien de récupération (CWE-620, DECISIONS.md section 44).

const etat = vi.hoisted(() => ({ statut: "connecte" as "chargement" | "anonyme" | "connecte" }));
vi.mock("~/lib/auth", () => ({ useAuth: () => ({ statut: etat.statut }) }));
const updateUser = vi.fn();
vi.mock("~/lib/supabase", () => ({ getSupabase: () => ({ auth: { updateUser } }) }));

function afficher(chemin = "/reinitialiser-mot-de-passe") {
  return render(
    <MemoryRouter initialEntries={[chemin]}>
      <Reinitialiser />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.sessionStorage.clear();
  etat.statut = "connecte";
  updateUser.mockReset();
  updateUser.mockResolvedValue({ data: {}, error: null });
});

describe("Réinitialisation du mot de passe", () => {
  it("refuse le formulaire à une session ordinaire, sans lien de récupération", () => {
    afficher();
    expect(screen.getByRole("heading", { name: "Lien invalide ou expiré" })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Nouveau mot de passe/)).not.toBeInTheDocument();
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("propose le formulaire après un lien de récupération, change le mot de passe et retire la marque", async () => {
    marquerRecuperation();
    afficher();
    fireEvent.change(screen.getByLabelText(/Nouveau mot de passe/), { target: { value: "nouveau1234" } });
    fireEvent.change(screen.getByLabelText("Confirmez le mot de passe"), { target: { value: "nouveau1234" } });
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer le mot de passe" }));
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ password: "nouveau1234" }));
    await waitFor(() => expect(recuperationEnCours()).toBe(false));
  });

  it("attend l'échange du lien tant que son code est dans l'adresse, sans dire le lien invalide", () => {
    afficher("/reinitialiser-mot-de-passe?code=abc");
    expect(screen.queryByRole("heading", { name: "Lien invalide ou expiré" })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Nouveau mot de passe/)).not.toBeInTheDocument();
  });

  it("dit le lien invalide à une personne non connectée, même avec une marque", () => {
    marquerRecuperation();
    etat.statut = "anonyme";
    afficher();
    expect(screen.getByRole("heading", { name: "Lien invalide ou expiré" })).toBeInTheDocument();
  });
});
