import type { Metadata } from "next";
import { Carlito, Caladea } from "next/font/google";
import "./globals.css";

// SILA's actual brand fonts (Cambria/Calibri) are Microsoft-proprietary
// and can't be licensed as web fonts. Carlito and Caladea are Google's
// open-source, metric-compatible substitutes for Calibri and Cambria
// respectively (the same pairing LibreOffice uses) — closest legally
// clean match to the real SILA typography. See ARCHITECTURE.md.
const carlito = Carlito({
  variable: "--font-carlito",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const caladea = Caladea({
  variable: "--font-caladea",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "SILA Intelligence — Egypt Business & Political Intelligence",
    template: "%s | SILA Intelligence",
  },
  description:
    "Free, enterprise-grade AI business, economic and political intelligence focused on Egypt, from SILA for Strategic Communication & Public Affairs. Know what happened, understand why it matters, see what's coming next.",
  keywords: [
    "Egypt business intelligence",
    "Egypt economy",
    "Egypt investment",
    "Egypt markets",
    "Egypt political risk",
    "SILA",
  ],
  openGraph: {
    type: "website",
    siteName: "SILA Intelligence",
    title: "SILA Intelligence — Egypt Business & Political Intelligence",
    description:
      "Free, enterprise-grade AI business, economic and political intelligence focused on Egypt, from SILA for Strategic Communication & Public Affairs.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${carlito.variable} ${caladea.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-text-primary">
        {children}
      </body>
    </html>
  );
}
