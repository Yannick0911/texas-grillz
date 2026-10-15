"use client";

import { useEffect, useRef } from "react";
import { useRichMotion } from "@/lib/capabilities";

interface EmberParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  fadeSpeed: number;
  hue: number;
  lightness: number;
  swayOffset: number;
  swaySpeed: number;
}

export function EmbersBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Mobile et reduced-motion : un seul tracé statique, aucune boucle rAF permanente.
  const staticEmbers = !useRichMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", onResize, { passive: true });

    // Ember particles pool — limited to 25 for extreme GPU/CPU efficiency
    const PARTICLE_COUNT = 25;
    const particles: EmberParticle[] = [];

    const createParticle = (initialRandomY = false): EmberParticle => {
      // Warm ember palette: hues between 12 (deep red-orange) and 38 (bright golden amber)
      const hue = Math.random() * 26 + 12;
      const lightness = Math.random() * 30 + 50; // 50% - 80%

      return {
        x: Math.random() * width,
        y: initialRandomY ? Math.random() * height : height + Math.random() * 20,
        radius: Math.random() * 2 + 1, // 1px to 3px
        speedY: Math.random() * 0.6 + 0.25, // slow upward drift (0.25 - 0.85 px/frame)
        speedX: (Math.random() - 0.5) * 0.3, // slight thermal sway
        opacity: Math.random() * 0.6 + 0.2, // 0.2 to 0.8
        fadeSpeed: (Math.random() * 0.005 + 0.002) * (Math.random() > 0.5 ? 1 : -1),
        hue,
        lightness,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.02 + 0.01,
      };
    };

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle(true));
    }

    if (staticEmbers) {
      // Static single draw for reduced motion preference
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        const px = Math.floor(p.x);
        const py = Math.floor(p.y);
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, ${p.lightness}%, ${p.opacity * 0.7})`;
        ctx.fill();
      }
      return () => {
        window.removeEventListener("resize", onResize);
      };
    }

    let time = 0;
    const render = () => {
      if (!document.hidden) {
        time++;
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Thermal upward drift + horizontal sinusoidal sway
          p.y -= p.speedY;
          p.x += Math.sin(time * p.swaySpeed + p.swayOffset) * 0.4 + p.speedX;

          // Subtle glowing pulsing
          p.opacity += p.fadeSpeed;
          if (p.opacity > 0.85) {
            p.opacity = 0.85;
            p.fadeSpeed = -Math.abs(p.fadeSpeed);
          } else if (p.opacity < 0.15) {
            p.opacity = 0.15;
            p.fadeSpeed = Math.abs(p.fadeSpeed);
          }

          // Recycle particle once it floats off the top or sides
          if (p.y < -10 || p.x < -10 || p.x > width + 10) {
            particles[i] = createParticle(false);
            continue;
          }

          // Integer coordinates to eliminate canvas sub-pixel rasterization / anti-aliasing cost
          const px = Math.floor(p.x);
          const py = Math.floor(p.y);

          // Lightweight GPU-friendly draw: 2 fast concentric arcs without expensive shadowBlur
          // 1. Soft outer corona
          ctx.beginPath();
          ctx.arc(px, py, p.radius * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 100%, 55%, ${p.opacity * 0.25})`;
          ctx.fill();

          // 2. Bright core
          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 100%, ${p.lightness}%, ${p.opacity})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(animId);
    };
  }, [staticEmbers]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="embers-background"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ opacity: 0.85 }}
    />
  );
}
