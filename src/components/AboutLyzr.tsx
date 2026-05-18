export function AboutLyzr() {
  return (
    <section className="grid min-h-[60vh] grid-cols-1 md:grid-cols-2">
      {/* Left — gradient panel */}
      <div className="flex items-center justify-center bg-gradient-to-br from-hero-from to-hero-to p-12 md:p-20">
        <span className="text-5xl font-black tracking-tight text-primary-foreground md:text-7xl">
          rel<span className="text-[oklch(0.7_0.12_220)]">AI</span>
          <sup className="text-lg">™</sup>
        </span>
      </div>

      {/* Right — text */}
      <div className="flex flex-col justify-center bg-section-light px-8 py-16 md:px-16">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-navy">What is Lyzr</p>
        <h2 className="mb-6 text-3xl font-extrabold leading-tight text-navy md:text-4xl">
          Enterprise AI products, built and shipped faster.
        </h2>
        <p className="mb-4 leading-relaxed text-muted-foreground">
          Lyzr is an enterprise AI platform for designing, orchestrating, and launching
          production-ready assistants and workflows. It helps teams move from idea to business
          impact with governance, automation, and reusable building blocks.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          In this showcase, Firstsource solutions demonstrate how Lyzr powers real business
          outcomes across customer support, operations, lending, compliance, and intelligent
          decisioning.
        </p>
      </div>
    </section>
  );
}
