import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Modèle : koffi-diabate-architectes/src/experience/capabilities.ts (règle 40 : pas de three sur mobile).
export type ExperienceEnvironment = {
  reducedMotion: boolean;
  finePointer: boolean;
  width: number;
};

/** En dessous : poster 2D, aucune séquence d'images, aucune vidéo, aucun WebGL. */
export const MIN_EXPERIENCE_WIDTH = 900;

/** Mouvement riche (séquence de 45 images, vidéo braise, braises animées). */
export function canRunRichMotion(env: ExperienceEnvironment): boolean {
  return !env.reducedMotion && env.finePointer && env.width >= MIN_EXPERIENCE_WIDTH;
}

/** 3D : mouvement riche + WebGL matériel. La sonde WebGL n'est appelée que sur bureau. */
export function canRunExperience(env: ExperienceEnvironment, hasWebGL: () => boolean): boolean {
  return canRunRichMotion(env) && hasWebGL();
}

/** Vrai pour un moteur WebGL logiciel (GPU absent ou sur liste noire). */
export function estRenduLogiciel(renderer: string): boolean {
  return /swiftshader|llvmpipe|softpipe/i.test(renderer);
}

function hasWebGL(): boolean {
  try {
    const gl = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !estRenduLogiciel(renderer);
  } catch {
    return false;
  }
}

function readEnvironment(): ExperienceEnvironment {
  return {
    reducedMotion: prefersReducedMotion(),
    finePointer: window.matchMedia("(pointer: fine)").matches,
    width: window.innerWidth,
  };
}

// Décidé une fois par chargement : basculer en plein défilement serait pire que garder le premier choix.
let richMotion: boolean | undefined;
let experience: boolean | undefined;
const noSubscribe = () => () => {};
const readRichMotion = () => (richMotion ??= canRunRichMotion(readEnvironment()));
const readExperience = () => (experience ??= canRunExperience(readEnvironment(), hasWebGL));

export function useRichMotion(): boolean {
  return useSyncExternalStore(noSubscribe, readRichMotion, () => false);
}

export function useExperienceEnabled(): boolean {
  return useSyncExternalStore(noSubscribe, readExperience, () => false);
}
