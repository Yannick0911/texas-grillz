import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { LanguageToggle } from "./LanguageToggle";

describe("LanguageToggle", () => {
  it("shows the other locale's label and toggles on click", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const button = screen.getByRole("button", { name: /changer de langue/i });
    expect(button).toHaveTextContent("EN");

    fireEvent.click(button);
    expect(button).toHaveTextContent("FR");
  });
});
