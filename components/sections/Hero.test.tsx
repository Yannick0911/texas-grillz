import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("renders the braise title, tagline, and menu CTA", () => {
    render(
      <LanguageProvider>
        <Hero />
      </LanguageProvider>
    );

    expect(screen.getByRole("heading", { name: "LA BRAISE D'ABIDJAN" })).toBeInTheDocument();
    expect(screen.getByText(/excellence du grill gourmet/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /voir le menu/i })).toHaveAttribute("href", "#catalogue");
  });
});
