// @vitest-environment node
import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import {
  type AccesPaye,
  type Base,
  type Confirmation,
  type Deps,
  type NouveauPaiement,
  traiterPaiement,
  traiterWebhook,
} from "../../supabase/functions/_shared/paiement";

const ORG = "a1000000-0000-4000-8000-000000000001";
const PAIEMENT = "d4000000-0000-4000-8000-000000000001";
const CLE = "sk_bictorys_cle_de_test_0123456789";
const SECRET = "secret-des-notifications-0123";
const MAINTENANT = 1_800_000_000_000;

const ENV_REEL: Record<string, string> = {
  BICTORYS_SECRET_KEY: CLE,
  BICTORYS_MODE: "live",
  BICTORYS_WEBHOOK_SECRET: SECRET,
  APP_URL: "https://app.exemple.org",
};
const ENV_TEST: Record<string, string> = { ...ENV_REEL, BICTORYS_MODE: "test", BICTORYS_ORGS_TEST: ORG };

type Appel = { methode: string; url: string; corps: Record<string, unknown> | null; cle: string };

/** Fausse API Bictorys : répond d'après `reponses` (clé « METHODE /chemin ») et enregistre chaque appel. */
function creerBictorys(reponses: Record<string, unknown | (() => Response)> = {}) {
  const appels: Appel[] = [];
  const f = vi.fn(async (url: string, init: RequestInit & { headers: Record<string, string> }) => {
    const methode = init.method ?? "GET";
    appels.push({
      methode,
      url,
      corps: typeof init.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : null,
      cle: init.headers["X-API-Key"]!,
    });
    const chemin = new URL(url).pathname;
    const r = reponses[`${methode} ${chemin}`];
    if (typeof r === "function") return (r as () => Response)();
    if (r === undefined) return new Response(JSON.stringify({ code: "E404" }), { status: 404 });
    return new Response(JSON.stringify(r), { status: 202 });
  });
  return { f: f as unknown as typeof fetch, appels };
}

const CHARGE = {
  "POST /pay/v1/charges": { link: "https://checkout.bictorys.com/pay/ch_1", chargeId: "ch_1", opToken: "op" },
};

function creerBase(surcharge: Partial<Base> = {}) {
  const crees: NouveauPaiement[] = [];
  const lies: [string, string][] = [];
  const appliques: Confirmation[] = [];
  const base: Base = {
    utilisateur: async (jwt) => (jwt === "jeton-valide" ? { id: "u1", email: "admin@exemple.test" } : null),
    membre: async () => ({ orgId: ORG, role: "admin", orgNom: "ONG Eau & Vie", plan: "essai" }),
    acces: async () => null,
    creerPaiement: async (p) => {
      crees.push(p);
      return PAIEMENT;
    },
    lierCharge: async (id, charge) => {
      lies.push([id, charge]);
    },
    appliquer: async (c) => {
      appliques.push(c);
      return "applique";
    },
    ...surcharge,
  };
  return Object.assign(base, { crees, lies, appliques });
}

let journal: Mock<(...elements: unknown[]) => void>;
beforeEach(() => {
  journal = vi.fn<(...elements: unknown[]) => void>();
});

function deps(base: Base, bictorys: { f: typeof fetch }, env: Record<string, string> = ENV_REEL): Deps {
  return { env: (nom) => env[nom], fetch: bictorys.f, base, maintenant: () => MAINTENANT, journal };
}

const requete = (
  corps: unknown,
  entetes: Record<string, string> = { Authorization: "Bearer jeton-valide" },
  methode = "POST",
) =>
  new Request("https://exemple.supabase.co/functions/v1/x", {
    method: methode,
    headers: { "Content-Type": "application/json", ...entetes },
    body: methode === "GET" || methode === "OPTIONS" ? undefined : JSON.stringify(corps),
  });
const json = async (r: Response) => (await r.json()) as Record<string, unknown>;
const journalTexte = () => JSON.stringify(journal.mock.calls);

describe("bictorys-paiement : droits", () => {
  it("répond à la requête préalable CORS, n'admet que l'origine de l'application et refuse les autres méthodes", async () => {
    const d = deps(creerBase(), creerBictorys());
    const options = await traiterPaiement(requete(null, { Origin: "https://app.exemple.org" }, "OPTIONS"), d);
    expect(options.status).toBe(200);
    expect(options.headers.get("Access-Control-Allow-Origin")).toBe("https://app.exemple.org");
    const pirate = await traiterPaiement(requete(null, { Origin: "https://pirate.example" }, "OPTIONS"), d);
    expect(pirate.headers.get("Access-Control-Allow-Origin")).not.toBe("*");
    expect(pirate.headers.get("Access-Control-Allow-Origin")).not.toBe("https://pirate.example");
    expect((await traiterPaiement(requete(null, {}, "GET"), d)).status).toBe(405);
  });

  it("refuse sans jeton, avec un jeton invalide, et à tout autre rôle que l'administrateur", async () => {
    const bictorys = creerBictorys(CHARGE);
    expect((await traiterPaiement(requete({ action: "etat" }, {}), deps(creerBase(), bictorys))).status).toBe(401);
    const faux = requete({ action: "etat" }, { Authorization: "Bearer faux" });
    expect((await traiterPaiement(faux, deps(creerBase(), bictorys))).status).toBe(401);
    for (const role of ["editeur", "lecteur"]) {
      const base = creerBase({ membre: async () => ({ orgId: ORG, role, orgNom: "ONG", plan: "essai" }) });
      const r = await traiterPaiement(
        requete({ action: "payer", plan: "pro", periodicite: "mensuelle" }),
        deps(base, bictorys),
      );
      expect(r.status, role).toBe(403);
      expect(await json(r)).toEqual({ erreur: "ACCES_REFUSE" });
    }
    const sansOrg = creerBase({ membre: async () => null });
    expect((await traiterPaiement(requete({ action: "etat" }), deps(sansOrg, bictorys))).status).toBe(403);
    expect(bictorys.appels).toHaveLength(0);
  });

  it("répond 500, et non 403, quand la base est en panne", async () => {
    const base = creerBase({
      membre: async () => {
        throw new Error("connexion refusée");
      },
    });
    const r = await traiterPaiement(requete({ action: "etat" }), deps(base, creerBictorys()));
    expect(r.status).toBe(500);
    expect(await json(r)).toEqual({ erreur: "PAIEMENT_INDISPONIBLE" });
  });

  it("refuse un corps illisible ou une action inconnue", async () => {
    const d = deps(creerBase(), creerBictorys());
    expect((await traiterPaiement(requete({ action: "souscrire" }), d)).status).toBe(400);
    const illisible = new Request("https://x", {
      method: "POST",
      headers: { Authorization: "Bearer jeton-valide" },
      body: "pas du json",
    });
    expect((await traiterPaiement(illisible, d)).status).toBe(400);
  });
});

describe("bictorys-paiement : état", () => {
  it("n'est pas disponible tant que la clé, le mode ou l'adresse de l'application manquent", async () => {
    for (const manque of ["BICTORYS_SECRET_KEY", "BICTORYS_MODE", "APP_URL"]) {
      const env = { ...ENV_REEL, [manque]: "" };
      const r = await traiterPaiement(requete({ action: "etat" }), deps(creerBase(), creerBictorys(), env));
      expect(await json(r), manque).toEqual({ disponible: false });
    }
  });

  it("en réel, propose les quatre prix en FCFA, sans appeler Bictorys", async () => {
    const bictorys = creerBictorys();
    const r = await traiterPaiement(requete({ action: "etat" }), deps(creerBase(), bictorys));
    expect(await json(r)).toEqual({
      disponible: true,
      mode: "live",
      plans: [
        { plan: "starter", periodicite: "mensuelle", montant: 16400, devise: "XOF" },
        { plan: "starter", periodicite: "annuelle", montant: 157450, devise: "XOF" },
        { plan: "pro", periodicite: "mensuelle", montant: 32800, devise: "XOF" },
        { plan: "pro", periodicite: "annuelle", montant: 354200, devise: "XOF" },
      ],
    });
    expect(bictorys.appels).toHaveLength(0);
  });

  it("en mode test, n'est disponible que pour les organisations désignées : aucun inscrit ne paie avec une carte de test", async () => {
    const designee = await traiterPaiement(requete({ action: "etat" }), deps(creerBase(), creerBictorys(), ENV_TEST));
    expect(await json(designee)).toMatchObject({ disponible: true, mode: "test" });
    const autre = creerBase({
      membre: async () => ({
        orgId: "b2000000-0000-4000-8000-000000000001",
        role: "admin",
        orgNom: "PME",
        plan: "essai",
      }),
    });
    const r = await traiterPaiement(requete({ action: "etat" }), deps(autre, creerBictorys(), ENV_TEST));
    expect(await json(r)).toEqual({ disponible: false });
    const payer = await traiterPaiement(
      requete({ action: "payer", plan: "starter", periodicite: "mensuelle" }),
      deps(autre, creerBictorys(CHARGE), ENV_TEST),
    );
    expect(payer.status).toBe(503);
    expect(autre.crees).toHaveLength(0);
  });
});

describe("bictorys-paiement : payer", () => {
  it("enregistre le paiement au prix du serveur, puis renvoie la page de paiement de Bictorys", async () => {
    const base = creerBase();
    const bictorys = creerBictorys(CHARGE);
    const r = await traiterPaiement(
      requete({ action: "payer", plan: "pro", periodicite: "annuelle", montant: 1 }),
      deps(base, bictorys),
    );
    expect(r.status).toBe(200);
    expect(await json(r)).toEqual({ url: "https://checkout.bictorys.com/pay/ch_1" });
    expect(base.crees).toEqual([
      { orgId: ORG, plan: "pro", periodicite: "annuelle", montant: 354200, devise: "XOF", mode: "live", userId: "u1" },
    ]);
    expect(bictorys.appels).toEqual([
      {
        methode: "POST",
        url: "https://api.bictorys.com/pay/v1/charges",
        cle: CLE,
        corps: {
          amount: 354200,
          currency: "XOF",
          merchantReference: PAIEMENT,
          paymentReference: PAIEMENT,
          successRedirectUrl: "https://app.exemple.org/app/parametres?paiement=succes",
          errorRedirectUrl: "https://app.exemple.org/app/parametres?paiement=echec",
        },
      },
    ]);
    expect(base.lies).toEqual([[PAIEMENT, "ch_1"]]);
  });

  it("utilise l'API de test en mode test", async () => {
    const bictorys = creerBictorys(CHARGE);
    await traiterPaiement(
      requete({ action: "payer", plan: "starter", periodicite: "mensuelle" }),
      deps(creerBase(), bictorys, ENV_TEST),
    );
    expect(bictorys.appels[0]!.url).toBe("https://api.test.bictorys.com/pay/v1/charges");
  });

  it("refuse un plan ou une périodicité inconnus, et un paiement non configuré", async () => {
    const base = creerBase();
    for (const corps of [
      { action: "payer", plan: "enterprise", periodicite: "mensuelle" },
      { action: "payer", plan: "pro", periodicite: "trimestrielle" },
    ]) {
      expect((await traiterPaiement(requete(corps), deps(base, creerBictorys(CHARGE)))).status).toBe(400);
    }
    const r = await traiterPaiement(
      requete({ action: "payer", plan: "pro", periodicite: "mensuelle" }),
      deps(base, creerBictorys(CHARGE), { APP_URL: "https://app.exemple.org" }),
    );
    expect(r.status).toBe(503);
    expect(await json(r)).toEqual({ erreur: "PAIEMENT_NON_CONFIGURE" });
    expect(base.crees).toHaveLength(0);
  });

  it("refuse le paiement en ligne à une organisation enterprise", async () => {
    const base = creerBase({ membre: async () => ({ orgId: ORG, role: "admin", orgNom: "ONG", plan: "enterprise" }) });
    const r = await traiterPaiement(
      requete({ action: "payer", plan: "pro", periodicite: "mensuelle" }),
      deps(base, creerBictorys(CHARGE)),
    );
    expect(r.status).toBe(409);
    expect(await json(r)).toEqual({ erreur: "PLAN_ENTERPRISE" });
  });

  it("pendant une période payée, prolonge le même plan mais renvoie un changement de plan vers l'équipe", async () => {
    const acces: AccesPaye = {
      plan: "starter",
      periodicite: "mensuelle",
      periodeFin: new Date(MAINTENANT + 86_400_000).toISOString(),
      expire: false,
    };
    const base = creerBase({ acces: async () => acces });
    const changement = await traiterPaiement(
      requete({ action: "payer", plan: "pro", periodicite: "mensuelle" }),
      deps(base, creerBictorys(CHARGE)),
    );
    expect(changement.status).toBe(409);
    expect(await json(changement)).toEqual({ erreur: "CHANGEMENT_PLAN" });
    const prolongation = await traiterPaiement(
      requete({ action: "payer", plan: "starter", periodicite: "annuelle" }),
      deps(base, creerBictorys(CHARGE)),
    );
    expect(prolongation.status).toBe(200);
    // Une période échue ne bloque rien.
    const echue = creerBase({ acces: async () => ({ ...acces, expire: true }) });
    const r = await traiterPaiement(
      requete({ action: "payer", plan: "pro", periodicite: "mensuelle" }),
      deps(echue, creerBictorys(CHARGE)),
    );
    expect(r.status).toBe(200);
  });

  it("ne redirige jamais ailleurs que chez Bictorys", async () => {
    const bictorys = creerBictorys({
      "POST /pay/v1/charges": { link: "https://pirate.example/pay", chargeId: "ch_1" },
    });
    const r = await traiterPaiement(
      requete({ action: "payer", plan: "pro", periodicite: "mensuelle" }),
      deps(creerBase(), bictorys),
    );
    expect(r.status).toBe(502);
    expect(await json(r)).toEqual({ erreur: "PAIEMENT_INDISPONIBLE" });
  });

  it("répond 502 quand Bictorys refuse, sans jamais écrire la clé dans le journal", async () => {
    const bictorys = creerBictorys({
      "POST /pay/v1/charges": () => new Response(JSON.stringify({ code: "E401-6" }), { status: 401 }),
    });
    const r = await traiterPaiement(
      requete({ action: "payer", plan: "pro", periodicite: "mensuelle" }),
      deps(creerBase(), bictorys),
    );
    expect(r.status).toBe(502);
    expect(journalTexte()).toContain("401 E401-6");
    expect(journalTexte()).not.toContain(CLE);
  });
});

describe("bictorys-webhook", () => {
  const notification = (surcharge: Record<string, unknown> = {}) => ({
    id: "tr_1",
    status: "succeeded",
    amount: 32800,
    currency: "XOF",
    merchantReference: PAIEMENT,
    paymentReference: PAIEMENT,
    customerObject: { name: "Awa Diop", phone: "+221770000000" },
    ...surcharge,
  });
  const recevoir = (corps: unknown, secret: string | null = SECRET) =>
    new Request("https://exemple.supabase.co/functions/v1/bictorys-webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(secret === null ? {} : { "X-Secret-Key": secret }) },
      body: typeof corps === "string" ? corps : JSON.stringify(corps),
    });
  const verification = (transaction: unknown = notification()) => ({ "GET /pay/v1/transactions/tr_1": transaction });

  it("répond « non configuré » sans le secret des notifications ou sans la clé", async () => {
    for (const manque of ["BICTORYS_WEBHOOK_SECRET", "BICTORYS_SECRET_KEY"]) {
      const r = await traiterWebhook(
        recevoir(notification()),
        deps(creerBase(), creerBictorys(), { ...ENV_REEL, [manque]: "" }),
      );
      expect(r.status, manque).toBe(503);
    }
  });

  it("refuse une notification sans le bon secret, ou par une autre méthode", async () => {
    const base = creerBase();
    for (const secret of [null, "", "mauvais-secret-0123456789"]) {
      expect((await traiterWebhook(recevoir(notification(), secret), deps(base, creerBictorys()))).status).toBe(401);
    }
    expect((await traiterWebhook(requete(null, {}, "GET"), deps(base, creerBictorys()))).status).toBe(405);
    expect(base.appliques).toHaveLength(0);
  });

  it("vérifie la transaction auprès de Bictorys, puis applique le paiement", async () => {
    const base = creerBase();
    const bictorys = creerBictorys(verification());
    const r = await traiterWebhook(recevoir(notification()), deps(base, bictorys));
    expect(r.status).toBe(200);
    expect(await json(r)).toEqual({ recu: true, traite: true, resultat: "applique" });
    expect(bictorys.appels).toEqual([
      { methode: "GET", url: "https://api.bictorys.com/pay/v1/transactions/tr_1", cle: CLE, corps: null },
    ]);
    expect(base.appliques).toEqual([
      { paiementId: PAIEMENT, transactionId: "tr_1", reussi: true, montant: 32800, devise: "XOF" },
    ]);
    // Le journal ne garde ni nom ni numéro de téléphone.
    expect(journalTexte()).not.toMatch(/Awa|221/);
  });

  it("lit aussi une notification enveloppée dans `data`", async () => {
    const base = creerBase();
    const r = await traiterWebhook(
      recevoir({ event: "charge.successful", data: notification() }),
      deps(base, creerBictorys(verification())),
    );
    expect(await json(r)).toMatchObject({ traite: true });
    expect(base.appliques).toHaveLength(1);
  });

  it("c'est la réponse de Bictorys qui fait foi, pas la notification", async () => {
    // La notification dit « réussi », Bictorys dit « échoué » : le paiement est enregistré comme échoué.
    const base = creerBase();
    await traiterWebhook(
      recevoir(notification()),
      deps(base, creerBictorys(verification(notification({ status: "failed" })))),
    );
    expect(base.appliques[0]).toMatchObject({ reussi: false });
    // Le montant vérifié l'emporte sur celui de la notification.
    const autre = creerBase();
    await traiterWebhook(
      recevoir(notification({ amount: 32800 })),
      deps(autre, creerBictorys(verification(notification({ amount: 100 })))),
    );
    expect(autre.appliques[0]).toMatchObject({ montant: 100 });
    // Une transaction encore en cours chez Bictorys n'est pas appliquée.
    const enCours = creerBase();
    const r = await traiterWebhook(
      recevoir(notification()),
      deps(enCours, creerBictorys(verification(notification({ status: "processing" })))),
    );
    expect(await json(r)).toEqual({ recu: true, traite: false, raison: "en_cours" });
    expect(enCours.appliques).toHaveLength(0);
  });

  it("ignore une transaction vérifiée qui porte une autre référence ou un autre identifiant", async () => {
    const base = creerBase();
    const autreRef = await traiterWebhook(
      recevoir(notification()),
      deps(
        base,
        creerBictorys(
          verification(
            notification({ merchantReference: "d4000000-0000-4000-8000-000000000999", paymentReference: null }),
          ),
        ),
      ),
    );
    expect(await json(autreRef)).toMatchObject({ traite: false, raison: "reference_differente" });
    const autreId = await traiterWebhook(
      recevoir(notification()),
      deps(base, creerBictorys(verification(notification({ id: "tr_9" })))),
    );
    expect(await json(autreId)).toMatchObject({ traite: false, raison: "transaction_differente" });
    expect(base.appliques).toHaveLength(0);
  });

  it("répond 502 si Bictorys ne confirme pas la transaction : elle renverra la notification", async () => {
    const base = creerBase();
    const r = await traiterWebhook(recevoir(notification()), deps(base, creerBictorys()));
    expect(r.status).toBe(502);
    expect(await json(r)).toEqual({ erreur: "VERIFICATION_IMPOSSIBLE" });
    expect(base.appliques).toHaveLength(0);
  });

  it("acquitte sans rien faire une notification en cours, sans notre référence ou illisible", async () => {
    const bictorys = creerBictorys(verification());
    const base = creerBase();
    const cas: [unknown, string][] = [
      [notification({ status: "pending" }), "en_cours"],
      [notification({ status: "authorized" }), "en_cours"],
      [notification({ merchantReference: "commande-12", paymentReference: "12" }), "reference_absente"],
      [{ status: "succeeded" }, "notification_illisible"],
    ];
    for (const [corps, raison] of cas) {
      const r = await traiterWebhook(recevoir(corps), deps(base, bictorys));
      expect(r.status, raison).toBe(200);
      expect(await json(r), raison).toEqual({ recu: true, traite: false, raison });
    }
    expect((await traiterWebhook(recevoir("pas du json"), deps(base, bictorys))).status).toBe(400);
    expect(bictorys.appels).toHaveLength(0);
    expect(base.appliques).toHaveLength(0);
  });

  it("transmet un montant non entier comme absent : la base refuse alors le paiement", async () => {
    const base = creerBase();
    await traiterWebhook(
      recevoir(notification()),
      deps(base, creerBictorys(verification(notification({ amount: 32800.5 })))),
    );
    expect(base.appliques[0]).toMatchObject({ montant: null });
  });

  it("répond 500 quand la base est en panne, pour que Bictorys renvoie la notification", async () => {
    const base = creerBase({
      appliquer: async () => {
        throw new Error("connexion refusée");
      },
    });
    const r = await traiterWebhook(recevoir(notification()), deps(base, creerBictorys(verification())));
    expect(r.status).toBe(500);
    expect(await json(r)).toEqual({ erreur: "TRAITEMENT_IMPOSSIBLE" });
  });
});
