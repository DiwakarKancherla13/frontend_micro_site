import { ReactNode } from "react";
import { Link } from "react-router-dom";

export function DemoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-[100] flex items-center justify-between bg-gradient-to-r from-hero-from to-hero-to px-6 py-3 shadow-md md:px-12">
        <Link
          to="/"
          className="text-base font-extrabold uppercase tracking-[0.12em] text-primary-foreground md:text-lg lg:text-xl"
        >
          Firstsource Lyzr Demo Hub
        </Link>
        <Link
          to="/"
          className="rounded-full bg-cta px-4 py-1.5 text-xs font-semibold text-cta-foreground shadow transition-all hover:scale-105 hover:shadow-lg active:scale-100 md:text-sm"
        >
          View Demos
        </Link>
      </header>
      <main className="flex-1 min-h-0">{children}</main>
    </div>
  );
}
