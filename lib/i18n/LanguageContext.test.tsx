import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider, useLanguage } from "./LanguageContext";

function Probe() {
  const { locale, t, toggleLocale } = useLanguage();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="cta">{t.hero.cta}</span>
      <button onClick={toggleLocale}>toggle</button>
    </div>
  );
}

describe("LanguageContext", () => {
  it("defaults to fr and toggles to en", () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    expect(screen.getByTestId("locale")).toHaveTextContent("fr");
    expect(screen.getByTestId("cta")).toHaveTextContent("Voir le menu");

    fireEvent.click(screen.getByText("toggle"));

    expect(screen.getByTestId("locale")).toHaveTextContent("en");
    expect(screen.getByTestId("cta")).toHaveTextContent("View the menu");
  });

  it("throws when useLanguage is used outside the provider", () => {
    const Broken = () => {
      useLanguage();
      return null;
    };
    expect(() => render(<Broken />)).toThrow(
      "useLanguage must be used within LanguageProvider"
    );
  });
});
