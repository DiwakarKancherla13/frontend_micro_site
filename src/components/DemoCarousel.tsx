import { useState, useMemo, useRef } from "react";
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

export function DemoCarousel() {
  const categories = useMemo(() => {
    const cats = Array.from(new Set(demos.map((d) => d.category)));
    return ["All", ...cats.sort()];
  }, []);

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    let result = activeCategory === "All" ? demos : demos.filter((d) => d.category === activeCategory);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((d) => d.title.toLowerCase().includes(q));
    }
    return result;
  }, [activeCategory, search]);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = 400;
    scrollRef.current.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  return (
    <section id="demos" className="scroll-mt-8 bg-background py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search demos by name..."
            className="w-full max-w-md rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-badge focus:outline-none focus:ring-1 focus:ring-badge"
          />
        </div>

        {/* Category filters */}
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

        {/* Carousel */}
        <div className="relative">
          <button
            onClick={() => scroll("left")}
            className="absolute -left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-navy text-navy-foreground shadow-md transition-colors hover:bg-navy/80 md:-left-5"
            aria-label="Scroll left"
          >
            ‹
          </button>

          <div
            ref={scrollRef}
            className="scrollbar-hide flex gap-6 overflow-x-auto scroll-smooth px-1 py-2"
          >
            {filtered.map((demo) => (
              <DemoCard key={demo.id} demo={demo} />
            ))}
          </div>

          <button
            onClick={() => scroll("right")}
            className="absolute -right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-navy text-navy-foreground shadow-md transition-colors hover:bg-navy/80 md:-right-5"
            aria-label="Scroll right"
          >
            ›
          </button>
        </div>

        {/* Scroll indicator */}
        <div className="mt-6 flex justify-center">
          <div className="h-1.5 w-24 rounded-full bg-border">
            <div className="h-full w-1/3 rounded-full bg-badge transition-all" />
          </div>
        </div>
      </div>
    </section>
  );
}

function DemoCard({ demo }: { demo: Demo }) {
  return (
    <div className="flex min-w-[320px] max-w-[380px] shrink-0 flex-col rounded-xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md md:min-w-[360px]">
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
              <li key={i} className="leading-relaxed">{step}</li>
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
