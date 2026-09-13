import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Providers } from "./Providers";

describe("Providers", () => {
  it("renders its children", () => {
    render(
      <Providers>
        <span>contenu</span>
      </Providers>
    );
    expect(screen.getByText("contenu")).toBeInTheDocument();
  });
});
