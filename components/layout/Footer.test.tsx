import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders opening hours and social links", () => {
    render(
      <LanguageProvider>
        <Footer />
      </LanguageProvider>
    );

    expect(screen.getByText(/11h00/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /instagram/i })).toHaveAttribute(
      "href",
      "https://www.instagram.com/texasgrillz/"
    );
    expect(screen.getByRole("link", { name: /facebook/i })).toHaveAttribute(
      "href",
      "https://www.facebook.com/p/Texas-GrillZ-100068946285002/"
    );
  });

  it("shows the demo line only in demo mode, and no late-night hours", () => {
    const { rerender } = render(
      <LanguageProvider>
        <Footer demo />
      </LanguageProvider>
    );
    expect(
      screen.getByText("Maquette de démonstration. Contenus et visuels illustratifs.")
    ).toBeInTheDocument();
    expect(screen.queryByText(/02h00/)).not.toBeInTheDocument();

    rerender(
      <LanguageProvider>
        <Footer demo={false} />
      </LanguageProvider>
    );
    expect(screen.queryByText(/Maquette de démonstration/)).not.toBeInTheDocument();
  });
});
