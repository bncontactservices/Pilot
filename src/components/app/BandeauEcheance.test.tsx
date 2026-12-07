import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContexteOrgProvider } from "~/hooks/useContexteOrg";
import { creerFausseBase } from "~/test/fausse-base";
import { creerContexteOrg } from "~/test/monter-projet";
import { BandeauEcheance } from "./BandeauEcheance";

const base = creerFausseBase();
const invoke = vi.fn();
vi.mock("~/lib/supabase", () => ({ getSupabase: () => ({ ...base.client, functions: { invoke } }) }));

const JOUR = 86_400_000;
const acces = (dansJours: number, extra = {}) => ({
  org_id: "o1",
  plan: "pro",
  periodicite: "mensuelle",
  periode_fin: new Date(Date.now() + dansJours * JOUR + 3_600_000).toISOString(),
  expire: false,
  ...extra,
});

function monter(role: "admin" | "editeur" = "admin") {
  // Organisation au plan Pro (creerContexteOrg sans essai fini).
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ContexteOrgProvider valeur={creerContexteOrg(role)}>
        <MemoryRouter>
          <BandeauEcheance />
        </MemoryRouter>
      </ContexteOrgProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  base.reinitialiser();
  invoke.mockReset();
  invoke.mockResolvedValue({ data: { disponible: true, mode: "live", plans: [] }, error: null });
});

describe("Bandeau d'échéance d'une période payée", () => {
  it("prévient à J-7 et propose à un administrateur de prolonger", async () => {
    base.tables.acces_payes = [acces(5)];
    monter("admin");
    expect(await screen.findByText(/Votre plan Pro se termine dans 5 jours/)).toBeInTheDocument();
    expect(
      screen.getByText(/l’organisation passera en lecture seule ; vos données restent conservées/),
    ).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Prolonger" })).toHaveAttribute(
      "href",
      "/app/parametres#abonnement",
    );
  });

  it("prévient aussi un éditeur, sans lien, en lui disant qui peut prolonger", async () => {
    base.tables.acces_payes = [acces(1)];
    monter("editeur");
    expect(await screen.findByText(/Votre plan Pro se termine demain/)).toBeInTheDocument();
    expect(screen.getByText(/Un administrateur peut prolonger le plan/)).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(invoke).not.toHaveBeenCalled();
  });

  it("ne dit rien plus de 7 jours avant, ni pour une période échue, ni pour un autre plan que le plan actuel", async () => {
    for (const ligne of [acces(10), acces(3, { expire: true }), acces(3, { plan: "starter" })]) {
      base.tables.acces_payes = [ligne];
      const { container, unmount } = monter("admin");
      await new Promise((r) => setTimeout(r, 50));
      expect(container, JSON.stringify(ligne)).toBeEmptyDOMElement();
      unmount();
    }
  });

  it("ne propose pas de prolonger en ligne quand le paiement en ligne n'est pas disponible", async () => {
    base.tables.acces_payes = [acces(2)];
    invoke.mockResolvedValue({ data: { disponible: false }, error: null });
    monter("admin");
    expect(await screen.findByText(/Votre plan Pro se termine dans 2 jours/)).toBeInTheDocument();
    await waitFor(() => expect(invoke).toHaveBeenCalled());
    expect(screen.queryByRole("link", { name: "Prolonger" })).not.toBeInTheDocument();
  });
});
