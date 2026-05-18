import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import demosData from "@/data/demos.json";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Footer } from "@/components/Footer";

interface HowItWorks {
  summary: string;
  steps: string[];
}

interface Demo {
  id: string;
  title: string;
  category: string;
  description: string;
  demoUrl: string;
  readmeUrl: string;
  howItWorks?: HowItWorks;
}

const demos: Demo[] = demosData as Demo[];

export default function Demos() {
  const categories = useMemo(() => {
    const cats = Array.from(new Set(demos.map((d) => d.category)));
    return ["All", ...cats.sort()];
  }, []);

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let result = activeCategory === "All" ? demos : demos.filter((d) => d.category === activeCategory);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((d) => d.title.toLowerCase().includes(q));
    }
    return result;
  }, [activeCategory, search]);

  return (
    <div className="min-h-screen flex flex-col">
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
          ← Back to Home
        </Link>
      </header>

      <section className="flex-1 bg-background py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-6">
          <h1 className="mb-2 text-3xl font-bold text-foreground md:text-4xl">All Demos</h1>
          <p className="mb-8 text-muted-foreground">
            Browse and toggle between all available Lyzr-powered demos.
          </p>

          <div className="mb-6">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search demos by name..."
              className="w-full max-w-md rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-badge focus:outline-none focus:ring-1 focus:ring-badge"
            />
          </div>

          <div className="mb-10 flex flex-wrap gap-3">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? "border-badge bg-badge text-badge-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="text-muted-foreground">No demos match your filters.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((demo) => (
                <DemoCard key={demo.id} demo={demo} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function DemoCard({ demo }: { demo: Demo }) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
      <span className="mb-3 w-fit rounded-md border border-badge/30 px-3 py-1 text-xs font-semibold text-badge">
        {demo.category}
      </span>
      <h3 className="mb-2 text-lg font-bold text-foreground">{demo.title}</h3>
      <p className="mb-6 flex-1 text-sm leading-relaxed text-muted-foreground">{demo.description}</p>
      <div className="flex flex-wrap gap-3">
        {demo.demoUrl.startsWith("/") ? (
          <Link
            to={demo.demoUrl}
            className="rounded-md border border-badge bg-badge px-4 py-2 text-sm font-semibold text-badge-foreground transition-colors hover:bg-badge/90"
          >
            View Demo
          </Link>
        ) : (
          <a
            href={demo.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-badge bg-badge px-4 py-2 text-sm font-semibold text-badge-foreground transition-colors hover:bg-badge/90"
          >
            View Demo
          </a>
        )}

        {demo.howItWorks ? (
          <HowItWorksDialog demo={demo} />
        ) : (
          <a
            href={demo.readmeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            View README
          </a>
        )}
      </div>
    </div>
  );
}

function HowItWorksDialog({ demo }: { demo: Demo }) {
  const hw = demo.howItWorks!;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
        >
          How it Works
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{demo.title}</DialogTitle>
          <DialogDescription>{hw.summary}</DialogDescription>
        </DialogHeader>
        <div className="mt-2">
          <h4 className="mb-2 text-sm font-semibold text-foreground">How it works</h4>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            {hw.steps.map((step, i) => (
              <li key={i} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-4 flex justify-end">
          <DialogClose asChild>
            <button
              type="button"
              className="rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
            >
              Close
            </button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
