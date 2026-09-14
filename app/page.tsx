"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, type Group } from "three";

// ---------------------------------------------------------------------------
// Preload the burger GLB so it's ready the instant the Canvas mounts
// ---------------------------------------------------------------------------
useGLTF.preload("/models/texas-monster-burger.glb");

// ---------------------------------------------------------------------------
// HeroBurger3D — renders the loaded burger model with a slow idle rotation
// ---------------------------------------------------------------------------
function HeroBurger3D() {
  const { scene } = useGLTF("/models/texas-monster-burger.glb");
  const groupRef = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    group.scale?.setScalar(2.5);
    group.position?.set(0, -0.3, 0);

    // The .glb models ship without baked lighting — set up transparency on
    // every standard material so we can layer above the title cleanly.
    if (typeof group.traverse === "function") {
      group.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.transparent = true;
        }
      });
    }

    invalidate();
  }, [invalidate]);

  useFrame((_, delta) => {
    if (!groupRef.current?.rotation) return;
    groupRef.current.rotation.y += delta * 0.1;
    invalidate();
  });

  return <primitive ref={groupRef} object={scene} />;
}

// ---------------------------------------------------------------------------
// Home — Act 1: massive title + 3D burger, nothing else
// ---------------------------------------------------------------------------
export default function Home() {
  return (
    <main
      className="relative flex h-screen w-full items-center justify-center overflow-hidden"
      style={{ background: "#0a0a09" }}
    >
      {/* ── Typographic layer (z-0) ────────────────────────────────── */}
      <h1
        className="font-clash pointer-events-none select-none whitespace-nowrap font-semibold uppercase tracking-tighter"
        style={{
          fontSize: "clamp(3rem, 14vw, 18rem)",
          lineHeight: 0.85,
          color: "#f4f4f0",
          zIndex: 0,
        }}
      >
        TEXAS GRILLZ
      </h1>

      {/* ── 3D layer (z-10, pointer-events-none) ──────────────────── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ zIndex: 10 }}
      >
        <Canvas
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0, 7], fov: 45 }}
          frameloop="demand"
        >
          <ambientLight intensity={0.85} color="#fff4e0" />
          <directionalLight position={[-3, 2, 5]} intensity={1.8} color="#ff4500" />
          <directionalLight position={[2, 0, 4]} intensity={2.4} color="#fff4e0" />
          <Suspense fallback={null}>
            <HeroBurger3D />
          </Suspense>
        </Canvas>
      </div>
    </main>
  );
}
