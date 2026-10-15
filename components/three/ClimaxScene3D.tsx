"use client";

import { Suspense, useCallback, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, MathUtils, type Group } from "three";
import gsap from "gsap";
import { BEST_SELLERS } from "@/lib/data/best-sellers";
import { COURBE, DUREE } from "@/lib/motion-tokens";

// Chargé uniquement via next/dynamic depuis ClimaxBurger3D quand useExperienceEnabled() est vrai :
// aucun octet de three/R3F ni aucun GLB sur mobile, sous reduced-motion ou sans GPU.

interface SwitcherModelInstanceProps {
  modelPath: string;
  scale: number;
}

function SwitcherModelInstance({
  modelPath,
  scale,
}: SwitcherModelInstanceProps) {
  const { scene } = useGLTF(modelPath);

  useEffect(() => {
    if (typeof scene.traverse === "function") {
      scene.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.transparent = true;
          child.material.roughness = 0.38;
        }
      });
    }
  }, [scene]);

  return <primitive object={scene} scale={scale} dispose={null} />;
}

interface SwitcherCanvasSceneProps {
  activeIndex: number;
  mouseRef: React.RefObject<{ x: number; y: number }>;
  hasEnteredPinRef: React.RefObject<boolean>;
  hasDroppedRef: React.RefObject<boolean>;
  switchTriggerRef: React.MutableRefObject<((targetIdx: number, prevIdx: number) => void) | null>;
}

function SwitcherCanvasScene({
  activeIndex,
  mouseRef,
  hasEnteredPinRef,
  hasDroppedRef,
  switchTriggerRef,
}: SwitcherCanvasSceneProps) {
  const model0Ref = useRef<Group>(null);
  const model1Ref = useRef<Group>(null);
  const model2Ref = useRef<Group>(null);

  const prevActiveIndexRef = useRef(activeIndex);

  const triggerSwitch = useCallback((targetIdx: number, prevIdx: number) => {
    if (targetIdx === prevIdx) return;

    const refs = [model0Ref, model1Ref, model2Ref];
    const gPrev = refs[prevIdx]?.current;
    const gTarget = refs[targetIdx]?.current;
    const direction = targetIdx > prevIdx ? 1 : -1;

    if (gPrev) {
      // Éjection nerveuse : duration: DUREE.moyen, ease: COURBE.ejection
      gsap.to(gPrev.position, {
        x: direction > 0 ? -25 : 25,
        duration: DUREE.moyen,
        ease: COURBE.ejection,
        overwrite: "auto",
      });
    }

    if (gTarget) {
      // Positionne le modèle entrant hors-champ via gsap.set
      gsap.set(gTarget.position, {
        x: direction > 0 ? 25 : -25,
        y: -2.0,
      });

      // Entrée lourde au centre : duration: DUREE.appuye, ease: COURBE.impact
      gsap.to(gTarget.position, {
        x: 0,
        duration: DUREE.appuye,
        ease: COURBE.impact,
        overwrite: "auto",
      });
    }

    // Parquer les modèles inactifs hors champ
    refs.forEach((ref, idx) => {
      if (idx !== targetIdx && idx !== prevIdx) {
        const g = ref.current;
        if (g) {
          gsap.set(g.position, {
            x: idx < targetIdx ? -25 : 25,
            y: -2.0,
          });
        }
      }
    });
  }, []);

  // Expose la transition 3D synchrone au composant parent
  useEffect(() => {
    switchTriggerRef.current = triggerSwitch;
    return () => {
      switchTriggerRef.current = null;
    };
  }, [triggerSwitch, switchTriggerRef]);

  // Synchronisation avec les changements de state React
  useEffect(() => {
    if (prevActiveIndexRef.current !== activeIndex) {
      const prev = prevActiveIndexRef.current;
      prevActiveIndexRef.current = activeIndex;
      triggerSwitch(activeIndex, prev);
    }
  }, [activeIndex, triggerSwitch]);

  useFrame((_, delta) => {
    const mx = mouseRef.current?.x ?? 0;
    const my = mouseRef.current?.y ?? 0;

    // Déclenchement automatique de la chute lourde du burger à l'entrée dans le pin
    const g0 = model0Ref.current;
    if (g0 && hasEnteredPinRef.current && !hasDroppedRef.current) {
      hasDroppedRef.current = true;
      gsap.fromTo(
        g0.position,
        { y: 6 },
        {
          y: -2.0,
          duration: DUREE.long,
          ease: COURBE.chute,
          overwrite: "auto",
        }
      );
    }

    // Interactive mouse tracking tilt + rotation continue sur le modèle visible
    const refs = [model0Ref, model1Ref, model2Ref];
    refs.forEach((ref) => {
      const g = ref.current;
      if (!g) return;

      const isVisible = Math.abs(g.position.x) < 8;
      if (isVisible && g.rotation) {
        g.rotation.y = MathUtils.lerp(
          g.rotation.y,
          g.rotation.y + mx * 0.12 + delta * 0.08,
          0.06
        );
        g.rotation.x = MathUtils.lerp(g.rotation.x, -my * 0.25, 0.06);
      }
    });
  });

  return (
    <>
      <ambientLight intensity={1.4} color="#fff4e0" />
      <directionalLight position={[5, 8, 5]} intensity={3.5} color="#ffedd5" />
      <directionalLight position={[-5, -2, -3]} intensity={2.0} color="#ff4500" />
      <directionalLight position={[0, -5, 2]} intensity={1.5} color="#ff8c00" />

      {BEST_SELLERS.map((item, index) => {
        const targetRef = index === 0 ? model0Ref : index === 1 ? model1Ref : model2Ref;
        return (
          <group
            key={item.id}
            position={[index === 0 ? 0 : 25, index === 0 ? 6 : item.initialY, 0]}
            ref={targetRef}
          >
            <SwitcherModelInstance
              modelPath={item.modelPath}
              scale={item.scale}
            />
          </group>
        );
      })}
    </>
  );
}

export interface ClimaxScene3DProps extends SwitcherCanvasSceneProps {
  /** Faux hors écran : la boucle de rendu s'arrête (frameloop "never"). */
  active: boolean;
}

export default function ClimaxScene3D({ active, ...sceneProps }: ClimaxScene3DProps) {
  useEffect(() => {
    BEST_SELLERS.forEach((item) => useGLTF.preload(item.modelPath));
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 8.2], fov: 45 }}
      frameloop={active ? "always" : "never"}
    >
      <Suspense fallback={null}>
        <SwitcherCanvasScene {...sceneProps} />
      </Suspense>
    </Canvas>
  );
}
