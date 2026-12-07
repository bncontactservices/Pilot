// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  appelerBictorys,
  configBictorys,
  ErreurBictorys,
  estUrlBictorys,
  issueDuStatut,
  lireTransaction,
  PRIX_XOF,
  proposeA,
  secretNotifications,
} from "../../supabase/functions/_shared/bictorys";
import { adresseApp, egalesEnTempsConstant } from "../../supabase/functions/_shared/commun";
import { PRIX_ANNUEL_EUR, PRIX_MENSUEL_EUR, TAUX_EUR_XOF } from "./constants";

const env = (valeurs: Record<string, string>) => (nom: string) => valeurs[nom];
const CLE = "sk_bictorys_cle_de_test_0123456789";
const ORG = "a1000000-0000-4000-8000-000000000001";

describe("prix en FCFA", () => {
  it("sont les prix en euros de la section Tarifs, à la parité fixe, arrondis aux 50 FCFA", () => {
    const arrondi = (eur: number) => Math.round((eur * TAUX_EUR_XOF) / 50) * 50;
    for (const plan of ["starter", "pro"] as const) {
      expect(PRIX_XOF[plan].mensuelle, plan).toBe(arrondi(PRIX_MENSUEL_EUR[plan]));
      expect(PRIX_XOF[plan].annuelle, plan).toBe(arrondi(PRIX_ANNUEL_EUR[plan]));
    }
  });
});

describe("configuration", () => {
  it("exige la clé secrète et un mode explicite, qui décide de l'adresse de l'API", () => {
    expect(configBictorys(env({}))).toBeNull();
    expect(configBictorys(env({ BICTORYS_SECRET_KEY: CLE }))).toBeNull();
    expect(configBictorys(env({ BICTORYS_SECRET_KEY: CLE, BICTORYS_MODE: "production" }))).toBeNull();
    expect(configBictorys(env({ BICTORYS_SECRET_KEY: "courte", BICTORYS_MODE: "test" }))).toBeNull();
    expect(
      configBictorys(env({ BICTORYS_SECRET_KEY: "cle avec espaces 0123456789", BICTORYS_MODE: "test" })),
    ).toBeNull();
    expect(configBictorys(env({ BICTORYS_SECRET_KEY: ` ${CLE} `, BICTORYS_MODE: "test" }))).toMatchObject({
      cle: CLE,
      mode: "test",
      hote: "https://api.test.bictorys.com",
    });
    expect(configBictorys(env({ BICTORYS_SECRET_KEY: CLE, BICTORYS_MODE: "live" }))?.hote).toBe(
      "https://api.bictorys.com",
    );
  });

  it("en mode test, ne propose le paiement qu'aux organisations désignées ; en réel, à toutes", () => {
    const test = configBictorys(
      env({
        BICTORYS_SECRET_KEY: CLE,
        BICTORYS_MODE: "test",
        BICTORYS_ORGS_TEST: ` ${ORG.toUpperCase()} , pas-un-uuid,`,
      }),
    )!;
    expect(test.orgsTest).toEqual([ORG]);
    expect(proposeA(test, ORG)).toBe(true);
    expect(proposeA(test, "b2000000-0000-4000-8000-000000000001")).toBe(false);
    const sansListe = configBictorys(env({ BICTORYS_SECRET_KEY: CLE, BICTORYS_MODE: "test" }))!;
    expect(proposeA(sansListe, ORG)).toBe(false);
    const reel = configBictorys(env({ BICTORYS_SECRET_KEY: CLE, BICTORYS_MODE: "live" }))!;
    expect(proposeA(reel, "b2000000-0000-4000-8000-000000000001")).toBe(true);
  });

  it("n'accepte qu'un secret de notification d'au moins 16 caractères", () => {
    expect(secretNotifications(env({}))).toBeNull();
    expect(secretNotifications(env({ BICTORYS_WEBHOOK_SECRET: "court" }))).toBeNull();
    expect(secretNotifications(env({ BICTORYS_WEBHOOK_SECRET: " un-secret-assez-long-123 " }))).toBe(
      "un-secret-assez-long-123",
    );
  });

  it("prend l'adresse de l'application dans APP_URL seulement, en https (http seulement en local)", () => {
    expect(adresseApp(env({ APP_URL: "https://app.exemple.org/" }))).toBe("https://app.exemple.org");
    expect(adresseApp(env({ APP_URL: "https://app.exemple.org/chemin?x=1" }))).toBe("https://app.exemple.org");
    expect(adresseApp(env({ APP_URL: "http://localhost:4173" }))).toBe("http://localhost:4173");
    expect(adresseApp(env({ APP_URL: "http://app.exemple.org" }))).toBeNull();
    expect(adresseApp(env({ APP_URL: "javascript:alert(1)" }))).toBeNull();
    expect(adresseApp(env({ APP_URL: "pas une adresse" }))).toBeNull();
    expect(adresseApp(env({}))).toBeNull();
  });

  it("compare les secrets sans raccourci", () => {
    expect(egalesEnTempsConstant("secret-identique", "secret-identique")).toBe(true);
    expect(egalesEnTempsConstant("secret-identique", "secret-identiquE")).toBe(false);
    expect(egalesEnTempsConstant("secret", "secret-plus-long")).toBe(false);
    expect(egalesEnTempsConstant("", "secret")).toBe(false);
  });
});

describe("API", () => {
  const config = configBictorys(env({ BICTORYS_SECRET_KEY: CLE, BICTORYS_MODE: "test" }))!;

  it("envoie la clé secrète dans X-API-Key et le corps en JSON", async () => {
    let recu: { url: string; init: RequestInit } | null = null;
    const f = (async (url: string, init: RequestInit) => {
      recu = { url, init };
      return new Response(JSON.stringify({ link: "https://checkout.bictorys.com/x" }), { status: 202 });
    }) as unknown as typeof fetch;
    const r = await appelerBictorys(f, config, "POST", "/pay/v1/charges", { amount: 16400 });
    expect(r).toEqual({ link: "https://checkout.bictorys.com/x" });
    expect(recu!.url).toBe("https://api.test.bictorys.com/pay/v1/charges");
    expect((recu!.init.headers as Record<string, string>)["X-API-Key"]).toBe(CLE);
    expect(recu!.init.body).toBe('{"amount":16400}');
  });

  it("transforme une erreur en ErreurBictorys, sans jamais y mettre la clé", async () => {
    const f = (async () =>
      new Response(JSON.stringify({ code: "E401-6", message: `clé ${CLE} refusée` }), {
        status: 401,
      })) as unknown as typeof fetch;
    const erreur = await appelerBictorys(f, config, "GET", "/pay/v1/transactions/x").catch((e: unknown) => e);
    expect(erreur).toBeInstanceOf(ErreurBictorys);
    expect((erreur as ErreurBictorys).statut).toBe(401);
    expect((erreur as ErreurBictorys).code).toBe("E401-6");
    expect(String(erreur)).not.toContain(CLE);
  });

  it("ne redirige que vers une page de Bictorys, en https", () => {
    expect(estUrlBictorys("https://checkout.bictorys.com/pay/abc")).toBe(true);
    expect(estUrlBictorys("https://bictorys.com/pay")).toBe(true);
    expect(estUrlBictorys("http://checkout.bictorys.com/pay")).toBe(false);
    expect(estUrlBictorys("https://bictorys.com.pirate.example/pay")).toBe(false);
    expect(estUrlBictorys("https://pirate-bictorys.com/pay")).toBe(false);
    expect(estUrlBictorys(null)).toBe(false);
  });
});

describe("statuts et transactions", () => {
  it("ne tient pour payé qu'un paiement réussi ; une carte seulement autorisée reste en cours", () => {
    for (const s of ["succeeded", "SUCCEEDED", "successful", "succès", "réussi"])
      expect(issueDuStatut(s), s).toBe("reussi");
    for (const s of ["failed", "cancelled", "reversed", "échoué", "expiré"]) expect(issueDuStatut(s), s).toBe("echoue");
    for (const s of ["authorized", "pending", "processing", "initié", "en attente", "inconnu", 42, null])
      expect(issueDuStatut(s), String(s)).toBe("en_cours");
  });

  it("lit une transaction à plat ou sous `data`, avec notre référence", () => {
    const plat = {
      id: "tr_1",
      status: "succeeded",
      amount: 16400,
      currency: "xof",
      merchantReference: ORG.toUpperCase(),
      paymentReference: "autre",
    };
    expect(lireTransaction(plat)).toEqual({
      id: "tr_1",
      reference: ORG,
      statut: "succeeded",
      montant: 16400,
      devise: "XOF",
    });
    expect(lireTransaction({ event: "charge.successful", data: { ...plat, amount: "16400" } })).toMatchObject({
      montant: 16400,
      reference: ORG,
    });
    // Notre référence peut n'être que dans paymentReference.
    expect(lireTransaction({ id: "tr_2", paymentReference: ORG })?.reference).toBe(ORG);
    expect(lireTransaction({ id: "tr_3", merchantReference: "commande-12" })?.reference).toBeNull();
    expect(lireTransaction({ status: "succeeded" })).toBeNull();
    expect(lireTransaction("texte")).toBeNull();
    expect(lireTransaction({ id: "tr_4", amount: "beaucoup" })?.montant).toBeNull();
  });
});
