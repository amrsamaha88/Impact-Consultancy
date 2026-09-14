import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Impact Intelligence — Egypt Business & Political Intelligence",
    template: "%s | Impact Intelligence",
  },
  description:
    "AI-powered business, economic and political intelligence focused on Egypt. Know what happened, understand why it matters, see what's coming next.",
  keywords: [
    "Egypt business intelligence",
    "Egypt economy",
    "Egypt investment",
    "Egypt markets",
    "Egypt political risk",
  ],
  openGraph: {
    type: "website",
    siteName: "Impact Intelligence",
    title: "Impact Intelligence — Egypt Business & Political Intelligence",
    description:
      "AI-powered business, economic and political intelligence focused on Egypt.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-text-primary">
        {children}
      </body>
    </html>
  );
}
