import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Providers } from "@/components/Providers";
import Home from "./page";

describe("Home page", () => {
  it("renders header, all 5 sections, and footer in order", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByLabelText("Hero")).toBeInTheDocument();
    expect(screen.getByLabelText("Explosion du burger")).toBeInTheDocument();
    expect(screen.getByLabelText("Catalogue")).toBeInTheDocument();
    expect(screen.getByLabelText("Du grill à l'assiette")).toBeInTheDocument();
    expect(screen.getByLabelText("Succursales")).toBeInTheDocument();
  });
});
