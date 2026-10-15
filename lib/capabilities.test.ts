import { describe, expect, it, vi } from "vitest";
import { canRunRichMotion, canRunExperience, estRenduLogiciel } from "./capabilities";

const desktop = { reducedMotion: false, finePointer: true, width: 1440 };

describe("canRunRichMotion", () => {
  it("autorise le mouvement riche sur un bureau à pointeur fin", () => {
    expect(canRunRichMotion(desktop)).toBe(true);
  });

  it("le refuse sur mobile, au pointeur tactile ou sous reduced-motion", () => {
    expect(canRunRichMotion({ ...desktop, width: 390 })).toBe(false);
    expect(canRunRichMotion({ ...desktop, finePointer: false })).toBe(false);
    expect(canRunRichMotion({ ...desktop, reducedMotion: true })).toBe(false);
  });
});

describe("canRunExperience (3D)", () => {
  it("exige en plus un WebGL matériel", () => {
    expect(canRunExperience(desktop, () => true)).toBe(true);
    expect(canRunExperience(desktop, () => false)).toBe(false);
  });

  it("ne sonde jamais WebGL à 390 px (aucun contexte créé sur mobile)", () => {
    const probe = vi.fn(() => true);
    expect(canRunExperience({ ...desktop, width: 390 }, probe)).toBe(false);
    expect(probe).not.toHaveBeenCalled();
  });
});

describe("estRenduLogiciel", () => {
  it("reconnaît les moteurs WebGL logiciels", () => {
    expect(estRenduLogiciel("Google SwiftShader")).toBe(true);
    expect(estRenduLogiciel("llvmpipe (LLVM 15.0.7, 256 bits)")).toBe(true);
    expect(estRenduLogiciel("ANGLE (NVIDIA GeForce RTX 3060)")).toBe(false);
  });
});
