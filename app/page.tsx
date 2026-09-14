import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { BurgerExplosion } from "@/components/sections/BurgerExplosion";
import { Catalogue } from "@/components/sections/Catalogue";
import { GrillToPlate } from "@/components/sections/GrillToPlate";
import { Succursales } from "@/components/sections/Succursales";
import { FloatingDishesLayer } from "@/components/three/FloatingDishesLayer";

export default function Home() {
  return (
    <>
      <FloatingDishesLayer />
      <Header />
      <main>
        <Hero />
        <BurgerExplosion />
        <Catalogue />
        <GrillToPlate />
        <Succursales />
      </main>
      <Footer />
    </>
  );
}
