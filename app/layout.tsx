import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TalentDash | Salary Intelligence",
    template: "%s | TalentDash"
  },
  description: "Explore verified and modeled salary compensation data across companies, levels, roles, and locations.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "TalentDash | Salary Intelligence",
    description: "Salary intelligence for modern engineering and technology roles.",
    url: siteUrl,
    siteName: "TalentDash",
    type: "website"
  }
};

const navItems = [
  ["Home", "/"],
  ["Companies", "/companies"],
  ["Salaries", "/salaries"],
  ["Compare", "/compare"],
  ["Workplace Index", "/workplace-index"],
  ["Search", "/salaries"]
] as const;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "TalentDash",
    url: siteUrl,
    description: "Salary intelligence for modern engineering and technology roles."
  };
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "TalentDash",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/salaries?company={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
        <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 backdrop-blur">
          <nav className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <Link href="/" className="text-lg font-semibold tracking-[0] text-neutral-950">
              TalentDash
            </Link>
            <div className="flex flex-wrap items-center gap-1 text-sm font-medium text-neutral-600">
              {navItems.map(([label, href]) => (
                <Link key={label} className="rounded px-3 py-2 hover:bg-neutral-100 hover:text-neutral-950" href={href}>
                  {label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
