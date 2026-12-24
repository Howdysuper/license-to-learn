// app/layout.tsx: the root layout every page shares: fonts (self-hosted by next/font), skip link,
// header, main landmark and footer. Fonts are downloaded at build time, so visitors make no third-party requests.
import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, JetBrains_Mono, Overpass, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { AskDot } from "@/components/guide/AskDot";
import { Providers } from "@/components/site/Providers";
import { SampleBar } from "@/components/site/SampleBar";
import { SITE } from "@/lib/site";

const overpass = Overpass({ variable: "--font-overpass", subsets: ["latin"], weight: ["600", "700", "800", "900"], display: "swap" });
const sourceSans = Source_Sans_3({ variable: "--font-source-sans", subsets: ["latin"], display: "swap" });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const atkinson = Atkinson_Hyperlegible({ variable: "--font-atkinson", subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: AI driver's ed for high school`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1c1f26" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${overpass.variable} ${sourceSans.variable} ${jetbrains.variable} ${atkinson.variable}`} data-text-scale="1">
      <body>
        <a href="#main" className="skip-link">Skip to main content</a>
        <Providers>
          <Header />
          <SampleBar />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <AskDot />
        </Providers>
      </body>
    </html>
  );
}
