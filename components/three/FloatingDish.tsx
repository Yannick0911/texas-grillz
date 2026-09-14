"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mesh, MeshStandardMaterial, type Group } from "three";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

// Fraction of the scroll range spent fading in/out at each end instead of
// popping instantly — an abrupt visibility flip lands right as the next
// section's own opaque background scrolls in behind it, reading as the dish
// vanishing behind an invisible wall rather than a deliberate handoff.
const FADE_FRACTION = 0.15;

function fadeFactorFromProgress(progress: number): number {
  if (progress < FADE_FRACTION) return progress / FADE_FRACTION;
  if (progress > 1 - FADE_FRACTION) return (1 - progress) / FADE_FRACTION;
  return 1;
}

export interface FloatingDishProps {
  /** Path to the .glb model, served from public/ (e.g. "/models/texas-monster-burger.glb"). */
  modelPath: string;
  /** Resting position in the shared scene, in Three.js world units. */
  basePosition: [number, number, number];
  /** How far (world units) the dish drifts from basePosition across its scroll range. */
  parallaxMultiplier: number;
  /** CSS selector for the DOM section that drives this dish's scroll-linked visibility and drift. */
  sectionSelector: string;
  /** ScrollTrigger `start`/`end` position strings — narrower ranges read as a brief transition accent, full "top bottom"/"bottom top" as a presence for the whole section. */
  scrollStart?: string;
  scrollEnd?: string;
  /** Idle rotation speed (radians/sec), independent of scroll. */
  idleRotationSpeed?: number;
}

export function FloatingDish({
  modelPath,
  basePosition,
  parallaxMultiplier,
  sectionSelector,
  scrollStart = "top bottom",
  scrollEnd = "bottom top",
  idleRotationSpeed = 0.15,
}: FloatingDishProps) {
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef<Group>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const group = groupRef.current;
      const trigger = document.querySelector(sectionSelector);
      if (!group || !trigger) return;

      group.position.set(...basePosition);

      const materials: MeshStandardMaterial[] = [];
      group.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.transparent = true;
          materials.push(child.material);
        }
      });
      const setOpacity = (value: number) => {
        for (const material of materials) material.opacity = value;
      };

      if (reducedMotion) {
        group.visible = true;
        setOpacity(1);
        return;
      }

      group.visible = false;
      const scrollTrigger = ScrollTrigger.create({
        trigger,
        start: scrollStart,
        end: scrollEnd,
        scrub: true,
        onUpdate: (self) => {
          const fade = fadeFactorFromProgress(self.progress);
          group.visible = fade > 0;
          setOpacity(fade);
          group.position.y = basePosition[1] + (self.progress - 0.5) * parallaxMultiplier;
        },
        onLeave: () => {
          group.visible = false;
        },
        onLeaveBack: () => {
          group.visible = false;
        },
      });

      return () => scrollTrigger.kill();
    },
    { dependencies: [reducedMotion, modelPath, sectionSelector], scope: groupRef }
  );

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current || !groupRef.current.visible) return;
    groupRef.current.rotation.y += delta * idleRotationSpeed;
  });

  return <primitive ref={groupRef} object={scene} />;
}
