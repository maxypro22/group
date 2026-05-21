import Link from "next/link";
import { Container } from "@/components/ui/container";

const showCareer = false;
const showNews = false;

const quickLinks: Array<{ href: string; label: string; show?: boolean }> = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/divisions/", label: "Divisions" },
  { href: "/career/", label: "Career", show: showCareer },
  { href: "/news-insights/", label: "News & Insights", show: showNews },
  { href: "/contact/", label: "Contact" },
];

const sectors = [
  "Hospitality",
  "Real Estate",
  "Construction",
  "Events",
  "Services",
  "Technology",
  "AI",
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-[var(--color-primary)] text-slate-300 dark:bg-[#1e293b]">
      <Container className="py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-bold text-white">NMJ Group</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              NMJ Group is a diversified business group based in Doha, Qatar.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-white">
              Quick Links
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks
                .filter((l) => l.show !== false)
                .map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-white">
              Core Sectors
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              {sectors.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-white">
              Contact
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="text-slate-400">Doha, Qatar</li>
              <li>
                <a
                  href="tel:+97444440085"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  +974 44440085
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@nmj-group.qa"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  info@nmj-group.qa
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/nmj-qatar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      <div className="bg-[var(--color-cta-bg-bottom)]">
        <Container className="py-5">
          <p className="text-center text-xs text-slate-500 md:text-left">
            © {year} NMJ Group. All Rights Reserved.
          </p>
        </Container>
      </div>
    </footer>
  );
}
