import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import gsap from "gsap";
import { menuItems } from "@/lib/data/menu";

interface LoaderProps {
  framesReady: boolean;
  onReady: () => void;
}

export function Loader({ framesReady, onReady }: LoaderProps) {
  const { progress } = useProgress();
  const [imagesReady, setImagesReady] = useState(false);
  const [visible, setVisible] = useState(true);

  // Preload menu images
  useEffect(() => {
    let cancelled = false;
    const imagesToLoad = menuItems
      .filter((item) => item.image)
      .map((item) => item.image as string);

    if (imagesToLoad.length === 0) {
      setImagesReady(true);
      return;
    }

    let loadedCount = 0;
    imagesToLoad.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === imagesToLoad.length && !cancelled) {
          setImagesReady(true);
        }
      };
      img.onerror = () => {
        // Fallback in case an image fails to load
        loadedCount++;
        if (loadedCount === imagesToLoad.length && !cancelled) {
          setImagesReady(true);
        }
      };
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    // Model progress reaches 100 when useGLTF preloads finish
    const isModelReady = progress === 100;

    if (framesReady && imagesReady && isModelReady) {
      // Small delay to ensure everything is parsed
      const timer = setTimeout(() => {
        gsap.to(".loader-container", {
          opacity: 0,
          duration: 0.8,
          ease: "power2.inOut",
          onComplete: () => {
            setVisible(false);
            onReady();
          },
        });
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [framesReady, imagesReady, progress, onReady]);

  // Lock body scroll while loader is visible
  useEffect(() => {
    if (visible) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="loader-container fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0a09] text-[#f4f4f0]"
    >
      <h1 className="font-clash text-4xl sm:text-6xl md:text-8xl font-semibold uppercase tracking-tighter">
        TEXAS GRILLZ
      </h1>
      <div className="mt-8 h-1 w-48 overflow-hidden rounded-full bg-[#1a1a19]">
        <div
          className="h-full bg-[#f4f4f0] transition-all duration-300 ease-out"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
    </div>
  );
}
