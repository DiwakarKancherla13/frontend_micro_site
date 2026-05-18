const industries = [
  { name: "Banking", desc: "Retail, corporate, and digital banking journeys with AI copilots." },
  { name: "Insurance", desc: "Claims, underwriting, and policy intelligence at scale." },
  { name: "Healthcare", desc: "Member support and care operations with secure automation." },
  { name: "Telecom", desc: "High-volume support orchestration and outage communication." },
  { name: "Retail", desc: "Personalized commerce flows and service resolution assistants." },
  { name: "Manufacturing", desc: "Operational workflows, quality checks, and service diagnostics." },
  { name: "Public Sector", desc: "Citizen-facing services with auditability and governance." },
  { name: "Travel & Hospitality", desc: "Guest support, booking workflows, and incident response." },
];

export function IndustriesSection() {
  return (
    <section className="bg-section-light py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="mb-10 text-3xl font-extrabold text-navy md:text-4xl">Industries We Serve</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((ind) => (
            <div
              key={ind.name}
              className="rounded-xl bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <h3 className="mb-2 text-base font-bold text-foreground">{ind.name}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{ind.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
