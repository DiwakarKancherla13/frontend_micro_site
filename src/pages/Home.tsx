import { HeroSection } from "@/components/HeroSection";
import { DemoCarousel } from "@/components/DemoCarousel";
import { AboutLyzr } from "@/components/AboutLyzr";
import { IndustriesSection } from "@/components/IndustriesSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <DemoCarousel />
      <AboutLyzr />
      <IndustriesSection />
      <Footer />
    </div>
  );
}