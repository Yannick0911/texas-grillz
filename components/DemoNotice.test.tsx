import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DemoNotice } from "./DemoNotice";

describe("DemoNotice", () => {
  it("affiche le badge de maquette de démonstration", () => {
    render(<DemoNotice />);
    expect(screen.getByRole("note")).toHaveTextContent("Maquette de démonstration");
  });
});
