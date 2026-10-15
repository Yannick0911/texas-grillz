import { describe, expect, it } from "vitest";
import { mailtoHref, telHref, waHref } from "./contact";

describe("waHref", () => {
  it("construit un lien wa.me à partir d'un numéro valide", () => {
    expect(waHref("+225 07 08 09 10 11")).toBe("https://wa.me/2250708091011");
  });

  it("retire points, tirets et parenthèses", () => {
    expect(waHref("(225) 07.08-09.10.11")).toBe("https://wa.me/2250708091011");
  });

  it("encode le texte du message", () => {
    expect(waHref("2250708091011", "Bonjour & à bientôt ?")).toBe(
      `https://wa.me/2250708091011?text=${encodeURIComponent("Bonjour & à bientôt ?")}`
    );
  });

  it("renvoie null pour une cible vide", () => {
    expect(waHref("")).toBeNull();
    expect(waHref(null)).toBeNull();
    expect(waHref(undefined)).toBeNull();
  });

  it("renvoie null pour une cible mal formée", () => {
    expect(waHref("PHONE_PLACEHOLDER")).toBeNull();
    expect(waHref("1234567")).toBeNull();
    expect(waHref("1234567890123456")).toBeNull();
  });
});

describe("telHref", () => {
  it("construit un lien tel: international", () => {
    expect(telHref("+225 07 08 09 10 11")).toBe("tel:+2250708091011");
  });

  it("renvoie null pour une cible vide ou mal formée", () => {
    expect(telHref("")).toBeNull();
    expect(telHref("abc")).toBeNull();
  });
});

describe("mailtoHref", () => {
  it("construit un lien mailto avec sujet et corps encodés", () => {
    expect(mailtoHref("contact@exemple.ci", "Commande n°1", "Bonjour & merci")).toBe(
      `mailto:contact@exemple.ci?subject=${encodeURIComponent("Commande n°1")}&body=${encodeURIComponent("Bonjour & merci")}`
    );
  });

  it("construit un lien mailto sans paramètres", () => {
    expect(mailtoHref("contact@exemple.ci")).toBe("mailto:contact@exemple.ci");
  });

  it("renvoie null pour une cible vide ou mal formée", () => {
    expect(mailtoHref("")).toBeNull();
    expect(mailtoHref(null)).toBeNull();
    expect(mailtoHref("pas-un-email")).toBeNull();
  });
});
