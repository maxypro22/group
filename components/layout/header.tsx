import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/divisions/", label: "Divisions" },
  { href: "/contact/", label: "Contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-white/90 shadow-[0_1px_8px_rgba(0,0,0,0.05)] backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:bg-[#0f172a]/85 dark:shadow-[0_1px_0_rgba(255,255,255,0.06)] dark:supports-[backdrop-filter]:bg-[#0f172a]/70">
      <Container>
        <div className="relative flex h-[85px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2" aria-label="NMJ Group home">
            <span className="text-xl font-bold tracking-tight text-[var(--color-primary)] dark:text-white">
              NMJ Group
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 md:flex"
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-slate-700 transition-colors hover:text-[var(--color-accent)] dark:text-slate-200 dark:hover:text-[var(--color-accent)]"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            <ButtonLink href="/contact/" variant="primary">
              Contact Us
            </ButtonLink>
          </div>

          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}
