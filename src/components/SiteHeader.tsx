import Link from "next/link";

const links = [
  { href: "/#home", label: "Home" },
  { href: "/demo", label: "Live Demo" },
  { href: "/#pipeline", label: "Pipeline" },
  { href: "/#models", label: "Models" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="font-display text-xl font-semibold tracking-tight text-ink"
        >
          GRAMER
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-ink-soft md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-teal"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/demo"
          className="rounded-md bg-teal px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-deep"
        >
          Open demo
        </Link>
      </div>
    </header>
  );
}
