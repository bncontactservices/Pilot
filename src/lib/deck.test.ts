import { describe, expect, it } from "vitest";
import { destinataire } from "./deck";

describe("destinataire de la présentation", () => {
  it("lit le paramètre « pour », décodé", () => {
    expect(destinataire("?pour=ONG%20Eau%20%26%20Vie")).toBe("ONG Eau & Vie");
    expect(destinataire("?pour=Fondation+Sahel")).toBe("Fondation Sahel");
  });

  it("rend null sans paramètre ou avec un paramètre vide", () => {
    expect(destinataire("")).toBeNull();
    expect(destinataire("?pour=")).toBeNull();
    expect(destinataire("?pour=%20%20")).toBeNull();
  });

  it("retire les caractères de contrôle, resserre les espaces et borne la longueur", () => {
    expect(destinataire("?pour=A%0A%0DB%09%20%20C")).toBe("A B C");
    expect(destinataire(`?pour=${"x".repeat(200)}`)).toHaveLength(80);
  });
});
