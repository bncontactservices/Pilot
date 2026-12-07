import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContexteOrgProvider } from "~/hooks/useContexteOrg";
import { creerFausseBase } from "~/test/fausse-base";
import { creerContexteOrg } from "~/test/monter-projet";
import { CarteAbonnement } from "./CarteAbonnement";

const base = creerFausseBase();
const invoke = vi.fn();
vi.mock("~/lib/supabase", () => ({ getSupabase: () => ({ ...base.client, functions: { invoke } }) }));
const gererErreur = vi.fn();
vi.mock("~/components/app/LimitePlan", () => ({ useGestionErreur: () => gererErreur }));

const PLANS = [
  { plan: "starter", periodicite: "mensuelle", montant: 16400, devise: "XOF" },
  { plan: "starter", periodicite: "annuelle", montant: 157450, devise: "XOF" },
  { plan: "pro", periodicite: "mensuelle", montant: 32800, devise: "XOF" },
  { plan: "pro", periodicite: "annuelle", montant: 354200, devise: "XOF" },
];
const DISPONIBLE = { data: { disponible: true, mode: "test", plans: PLANS }, error: null };
const NON_DISPONIBLE = { data: { disponible: false }, error: null };

/** Répond à bictorys-paiement/« etat » avec `etat`, et à « payer » avec `payer`. */
function repondre(
  etat: unknown,
  payer: (corps: Record<string, unknown>) => unknown = () => ({
    data: { url: "https://checkout.bictorys.com/pay/x" },
    error: null,
  }),
) {
  invoke.mockImplementation(async (_nom: string, options: { body: Record<string, unknown> }) =>
    options.body.action === "etat" ? etat : payer(options.body),
  );
}

function monter(role: "admin" | "editeur" = "admin", { essaiFini = false, recherche = "" } = {}) {
  const contexte = creerContexteOrg(role, essaiFini);
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ContexteOrgProvider valeur={contexte}>
        <MemoryRouter initialEntries={[`/app/parametres${recherche}`]}>
          <CarteAbonnement />
        </MemoryRouter>
      </ContexteOrgProvider>
    </QueryClientProvider>,
  );
}

const acces = (extra = {}) => ({
  org_id: "o1",
  plan: "pro",
  periodicite: "mensuelle",
  periode_fin: "2099-01-25T10:00:00Z",
  expire: false,
  ...extra,
});
const paiement = (extra = {}) => ({
  id: "p1",
  plan: "pro",
  periodicite: "mensuelle",
  montant: 32800,
  devise: "XOF",
  mode: "live",
  periode_debut: "2098-12-25T10:00:00Z",
  periode_fin: "2099-01-25T10:00:00Z",
  paye_le: "2098-12-25T10:00:00Z",
  ...extra,
});
const sansEspaces = (texte: string | null) => (texte ?? "").replace(/\s/g, " ");

const assign = vi.fn();
beforeEach(() => {
  base.reinitialiser();
  invoke.mockReset();
  gererErreur.mockReset();
  assign.mockReset();
  vi.stubGlobal("location", { ...window.location, assign });
});
afterEach(() => vi.unstubAllGlobals());

describe("Paiement en ligne : ce qui s'affiche", () => {
  it("n'affiche rien à un éditeur, sans même interroger le serveur", async () => {
    repondre(DISPONIBLE);
    const { container } = monter("editeur");
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
    expect(invoke).not.toHaveBeenCalled();
  });

  it("n'affiche rien tant que le paiement en ligne n'est pas configuré et qu'il n'y a jamais eu de paiement", async () => {
    repondre(NON_DISPONIBLE);
    const { container } = monter();
    await waitFor(() => expect(invoke).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
  });

  it("n'affiche rien non plus quand la fonction n'est pas déployée ou répond en erreur", async () => {
    invoke.mockResolvedValue({ data: null, error: new Error("Failed to send a request") });
    const { container } = monter();
    await waitFor(() => expect(invoke).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
  });

  it("propose les deux plans en FCFA, avec leurs limites, et dit qu'on est en mode test", async () => {
    repondre(DISPONIBLE);
    monter();
    expect(await screen.findByRole("heading", { name: /Paiement en ligne/ })).toBeInTheDocument();
    expect(
      screen.getByText(/Mobile Money ou par carte bancaire, sur la page sécurisée de Bictorys/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Mode test : aucun paiement réel/)).toBeInTheDocument();
    const starter = screen.getByRole("heading", { name: "Starter" }).closest("li")!;
    expect(sansEspaces(within(starter).getByText(/par mois/).textContent)).toBe("16 400 F CFA par mois");
    expect(within(starter).getByText("1 projet, 5 indicateurs par projet, 1 utilisateur")).toBeInTheDocument();
    expect(within(starter).getByRole("button", { name: "Payer Starter" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Payer Pro" })).toBeInTheDocument();
  });

  it("bascule sur un an avec le prix de l'année et son équivalent mensuel", async () => {
    repondre(DISPONIBLE);
    monter();
    fireEvent.click(await screen.findByRole("radio", { name: "1 an" }));
    const pro = screen.getByRole("heading", { name: "Pro" }).closest("li")!;
    expect(sansEspaces(within(pro).getByText(/par an/).textContent)).toBe("354 200 F CFA par an");
    expect(sansEspaces(within(pro).getByText(/soit environ/).textContent)).toBe("soit environ 29 500 F CFA par mois");
  });

  it("n'annonce pas le mode test en réel", async () => {
    repondre({ data: { disponible: true, mode: "live", plans: PLANS }, error: null });
    monter();
    await screen.findByRole("button", { name: "Payer Pro" });
    expect(screen.queryByText(/Mode test/)).not.toBeInTheDocument();
    expect(screen.queryByText("Test")).not.toBeInTheDocument();
  });
});

describe("Paiement en ligne : payer", () => {
  it("envoie le plan et la durée choisis au serveur, puis redirige vers la page de Bictorys", async () => {
    repondre(DISPONIBLE);
    monter();
    fireEvent.click(await screen.findByRole("button", { name: "Payer Pro" }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith("https://checkout.bictorys.com/pay/x"));
    expect(invoke).toHaveBeenCalledWith("bictorys-paiement", {
      body: { action: "payer", plan: "pro", periodicite: "mensuelle" },
    });
  });

  it("paie un an quand c'est la durée choisie", async () => {
    repondre(DISPONIBLE);
    monter();
    fireEvent.click(await screen.findByRole("radio", { name: "1 an" }));
    fireEvent.click(screen.getByRole("button", { name: "Payer Starter" }));
    await waitFor(() => expect(assign).toHaveBeenCalled());
    expect(invoke).toHaveBeenCalledWith("bictorys-paiement", {
      body: { action: "payer", plan: "starter", periodicite: "annuelle" },
    });
  });

  it("transmet l'erreur du serveur à la gestion d'erreurs, sans rediriger", async () => {
    repondre(DISPONIBLE, () => ({
      data: null,
      error: new FunctionsHttpError(new Response(JSON.stringify({ erreur: "CHANGEMENT_PLAN" }), { status: 409 })),
    }));
    monter();
    fireEvent.click(await screen.findByRole("button", { name: "Payer Pro" }));
    await waitFor(() => expect(gererErreur).toHaveBeenCalled());
    expect((gererErreur.mock.calls[0]![0] as Error).message).toBe("CHANGEMENT_PLAN");
    expect(assign).not.toHaveBeenCalled();
  });
});

describe("Paiement en ligne : période payée", () => {
  it("montre la fin de la période, ne propose que de la prolonger, et liste les paiements", async () => {
    base.tables.acces_payes = [acces()];
    base.tables.paiements = [paiement()];
    repondre(DISPONIBLE);
    monter();
    expect(await screen.findByText("Pro payé jusqu’au 25 janvier 2099.")).toBeInTheDocument();
    expect(screen.getByText(/Pas de prélèvement automatique/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Prolonger Pro" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Starter/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Pour changer de plan pendant une période payée/)).toBeInTheDocument();
    const historique = screen.getByRole("region", { name: "Derniers paiements" });
    expect(sansEspaces(within(historique).getByText(/25 déc\. 2098 · Pro, 1 mois/).textContent)).toBe(
      "25 déc. 2098 · Pro, 1 mois · 32 800 F CFA",
    );
    expect(within(historique).getByText("Du 25 déc. 2098 au 25 janv. 2099")).toBeInTheDocument();
  });

  it("après l'échéance, dit que la période est terminée et propose de nouveau les deux plans", async () => {
    base.tables.acces_payes = [acces({ periode_fin: "2026-01-25T10:00:00Z", expire: true })];
    repondre(DISPONIBLE);
    monter("admin", { essaiFini: true });
    expect(
      await screen.findByText("Votre dernière période payée (Pro) s’est terminée le 25 janvier 2026."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Payer Starter" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Payer Pro" })).toBeInTheDocument();
  });

  it("reste lisible, sans bouton qui ne marcherait pas, quand le paiement en ligne n'est plus configuré", async () => {
    base.tables.acces_payes = [acces()];
    base.tables.paiements = [paiement()];
    repondre(NON_DISPONIBLE);
    monter();
    expect(await screen.findByText("Pro payé jusqu’au 25 janvier 2099.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Paiement en ligne : retour de la page de paiement", () => {
  it("dit que le paiement n'a pas abouti", async () => {
    repondre(DISPONIBLE);
    monter("admin", { recherche: "?paiement=echec" });
    expect(await screen.findByText(/Le paiement n’a pas abouti ou a été annulé/)).toBeInTheDocument();
  });

  it("attend la confirmation de Bictorys, puis dit qu'elle est plus lente que prévu", async () => {
    repondre(DISPONIBLE);
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      monter("admin", { essaiFini: true, recherche: "?paiement=succes" });
      expect(await screen.findByText("Paiement reçu. Confirmation par Bictorys en cours…")).toBeInTheDocument();
      expect(screen.queryByText(/plus de temps/)).not.toBeInTheDocument();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(43_000);
      });
      expect(await screen.findByText(/La confirmation prend plus de temps que prévu/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("n'attend rien quand le paiement vient d'être confirmé", async () => {
    base.tables.acces_payes = [acces()];
    base.tables.paiements = [paiement({ paye_le: new Date().toISOString() })];
    repondre(DISPONIBLE);
    monter("admin", { recherche: "?paiement=succes" });
    await screen.findByText("Pro payé jusqu’au 25 janvier 2099.");
    expect(screen.queryByText(/Confirmation par Bictorys en cours/)).not.toBeInTheDocument();
  });
});
