import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./Logo";

describe("Logo", () => {
  it("renders the Texas Grillz wordmark", () => {
    render(<Logo />);
    expect(screen.getByText(/TEXAS/)).toBeInTheDocument();
    expect(screen.getByText(/GRILLZ/)).toBeInTheDocument();
  });
});
