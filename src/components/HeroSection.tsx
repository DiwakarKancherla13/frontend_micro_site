import { Link } from "react-router-dom";

export function HeroSection() {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between bg-gradient-to-r from-hero-from to-hero-to px-6 py-4 shadow-md md:px-12">
      <Link
        to="/"
        className="text-lg font-extrabold uppercase tracking-[0.12em] text-primary-foreground md:text-xl lg:text-2xl"
      >
        Firstsource Lyzr Demo Hub
      </Link>
      <Link
        to="/"
        className="rounded-full bg-cta px-6 py-2 text-sm font-semibold text-cta-foreground shadow transition-all hover:scale-105 hover:shadow-lg active:scale-100 md:text-base"
      >
        View Demos
      </Link>
    </header>
  );
}
