import { render, screen, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Loader } from "./Loader";

vi.mock("@react-three/drei", () => ({
  useProgress: vi.fn(() => ({ active: false, progress: 100, total: 1 })),
}));

vi.mock("gsap", () => {
  const tl = {
    kill: vi.fn(),
    to: vi.fn().mockImplementation((target, vars) => {
      if (typeof vars === "object" && vars !== null) {
        if ("cut" in target) target.cut = 100;
      }
      return tl;
    }),
    from: vi.fn().mockReturnThis(),
  };
  return {
    default: {
      to: vi.fn().mockImplementation((target, vars) => {
        if (vars && vars.onUpdate) vars.onUpdate();
        if (vars && vars.onComplete) vars.onComplete();
        return tl;
      }),
      timeline: vi.fn((vars) => {
        // execute onComplete if provided
        if (vars && vars.onComplete) {
          setTimeout(() => vars.onComplete(), 10);
        }
        return tl;
      }),
    },
    gsap: {
      to: vi.fn().mockImplementation((target, vars) => {
        if (vars && vars.onUpdate) vars.onUpdate();
        if (vars && vars.onComplete) vars.onComplete();
        return tl;
      }),
      timeline: vi.fn((vars) => {
        if (vars && vars.onComplete) {
          setTimeout(() => vars.onComplete(), 10);
        }
        return tl;
      }),
    },
  };
});

describe("Loader component", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders the loader with title and pure slogan without dots", () => {
    const handleReady = vi.fn();
    render(<Loader framesReady={true} onReady={handleReady} />);

    expect(screen.getByTestId("seamless-loader")).toBeInTheDocument();
    expect(screen.getByText("TEXAS GRILLZ")).toBeInTheDocument();
    expect(screen.getByText("Quand la viande rencontre le vrai goût !")).toBeInTheDocument();

    // Verify NO animate-pulse dot exists in the loader
    const container = screen.getByTestId("seamless-loader");
    const pulsingDots = container.querySelectorAll(".animate-pulse");
    expect(pulsingDots.length).toBe(0);
  });

  it("calls onReady on completion after progress freeze and exit timeline", async () => {
    const handleReady = vi.fn();
    render(<Loader framesReady={true} onReady={handleReady} />);

    // Step 1: Advance timer for forceReady fallback
    act(() => {
      vi.advanceTimersByTime(2600);
    });

    // Step 2: Advance timer for 500ms freeze
    act(() => {
      vi.advanceTimersByTime(600);
    });

    // Step 3: Advance timer for timeline onComplete
    act(() => {
      vi.advanceTimersByTime(50);
    });

    expect(handleReady).toHaveBeenCalled();
  });
});
