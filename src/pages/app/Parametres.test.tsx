import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { creerFausseBase } from "~/test/fausse-base";
import { monterProjet } from "~/test/monter-projet";
import Parametres from "./Parametres";

const base = creerFausseBase();
vi.mock("~/lib/supabase", () => ({ getSupabase: () => base.client }));
vi.mock("~/components/app/LimitePlan", () => ({ useGestionErreur: () => vi.fn() }));

const FACTURATION_MANUELLE = /L’activation se fait avec notre équipe, par virement/;
const EN_LIGNE = /Ce plan est payé en ligne par période/;

const acces = (extra = {}) => ({
  org_id: "o1",
  plan: "pro",
  periodicite: "mensuelle",
  periode_fin: "2099-01-25T10:00:00Z",
  expire: false,
  ...extra,
});

beforeEach(() => base.reinitialiser());

describe("Paramètres : carte Plan", () => {
  it("rappelle la facturation par virement quand aucune période n'a été payée en ligne", async () => {
    monterProjet(<Parametres />, { role: "admin" });
    expect(await screen.findByText(FACTURATION_MANUELLE)).toBeInTheDocument();
    expect(screen.getByText("Votre plan est actif.")).toBeInTheDocument();
    expect(screen.queryByText(EN_LIGNE)).not.toBeInTheDocument();
  });

  it("dit jusqu'à quand le plan est payé et qu'il se prolonge en ligne, sans promettre une activation par l'équipe", async () => {
    base.tables.acces_payes = [acces()];
    monterProjet(<Parametres />, { role: "admin" });
    expect(await screen.findByText(EN_LIGNE)).toBeInTheDocument();
    expect(screen.getByText("Plan payé jusqu’au 25 janvier 2099.")).toBeInTheDocument();
    expect(screen.queryByText(FACTURATION_MANUELLE)).not.toBeInTheDocument();
  });

  it("ignore une période payée d'un autre plan que le plan actuel (changé à la main depuis)", async () => {
    base.tables.acces_payes = [acces({ plan: "starter" })];
    monterProjet(<Parametres />, { role: "admin" });
    await waitFor(() => expect(screen.getByText(FACTURATION_MANUELLE)).toBeInTheDocument());
    expect(screen.queryByText(EN_LIGNE)).not.toBeInTheDocument();
  });

  it("montre la fin de période à un éditeur, mais lui parle de la facturation par virement", async () => {
    base.tables.acces_payes = [acces()];
    monterProjet(<Parametres />, { role: "editeur" });
    expect(await screen.findByText("Plan payé jusqu’au 25 janvier 2099.")).toBeInTheDocument();
    expect(screen.getByText(FACTURATION_MANUELLE)).toBeInTheDocument();
    expect(screen.queryByText(EN_LIGNE)).not.toBeInTheDocument();
  });
});
