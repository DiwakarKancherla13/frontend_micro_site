export function Footer() {
  return (
    <footer className="bg-footer px-6 py-12 text-footer-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
        <div>
          <h3 className="mb-3 text-lg font-extrabold tracking-wide">LYZR</h3>
          <p className="text-sm leading-relaxed text-footer-muted">
            Build, evaluate, and launch enterprise-grade AI assistants faster.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">Quick Links</h4>
          <ul className="space-y-2 text-sm text-footer-muted">
            <li><a href="#demos" className="transition-colors hover:text-footer-foreground">Unified Demo Carousel</a></li>
            <li><a href="#" className="transition-colors hover:text-footer-foreground">Admin</a></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">Resources</h4>
          <ul className="space-y-2 text-sm text-footer-muted">
            <li><a href="#" className="transition-colors hover:text-footer-foreground">Lyzr Studio</a></li>
            <li><a href="#" className="transition-colors hover:text-footer-foreground">Website</a></li>
            <li><a href="#" className="transition-colors hover:text-footer-foreground">Contact</a></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-between border-t border-footer-muted/20 pt-6 text-xs text-footer-muted">
        <span>© 2026 LYZR. All rights reserved.</span>
        <div className="flex gap-4">
          <a href="#" className="transition-colors hover:text-footer-foreground">Privacy</a>
          <a href="#" className="transition-colors hover:text-footer-foreground">Terms</a>
        </div>
      </div>
    </footer>
  );
}
