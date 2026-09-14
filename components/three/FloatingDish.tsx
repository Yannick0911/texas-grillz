"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Group } from "three";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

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

      if (reducedMotion) {
        group.visible = true;
        return;
      }

      group.visible = false;
      const proxy = { progress: 0 };
      const scrollTrigger = ScrollTrigger.create({
        trigger,
        start: scrollStart,
        end: scrollEnd,
        scrub: true,
        onUpdate: (self) => {
          proxy.progress = self.progress;
          group.visible = true;
          group.position.y = basePosition[1] + (proxy.progress - 0.5) * parallaxMultiplier;
        },
        onEnter: () => {
          group.visible = true;
        },
        onEnterBack: () => {
          group.visible = true;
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
