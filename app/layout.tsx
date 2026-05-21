import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.nmj-group.qa"),
  title: "NMJ Group | Diversified Business Group in Doha, Qatar",
  description:
    "NMJ Group is a diversified business group in Doha, Qatar, operating across Hospitality, Real Estate, Construction, Events, Services, Technology, and AI.",
};

const themeInit = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(!t&&window.matchMedia&&matchMedia('(prefers-color-scheme:dark)').matches);if(d){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          // Static dev-authored bootstrap to set .dark before paint; XSS-safe.
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: themeInit }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
