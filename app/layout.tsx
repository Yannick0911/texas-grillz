import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DemoNotice } from "@/components/DemoNotice";
import { isDemo } from "@/lib/site-mode";
import "./globals.css";

const spaceGrotesque = Space_Grotesk({
  variable: "--font-space-grotesque-raw",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono-raw",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const title = "Texas GrillZ Abidjan — La Véritable Braise d'Abidjan";
const description =
  "Texas GrillZ, l'excellence du grill gourmet à Abidjan : burgers, grillades et barbecue, à commander via WhatsApp dans 5 succursales.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001"),
  title,
  description,
  openGraph: { title, description, siteName: "Texas GrillZ", locale: "fr_FR", type: "website" },
  ...(isDemo() && { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const demo = isDemo();
  return (
    <html
      lang="fr"
      className={`${spaceGrotesque.variable} ${plexMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=clash-display@200,400,500,600,700&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap"
        />
      </head>
      <body className="min-h-full">
        <Providers>
          <Header />
          {children}
          <Footer demo={demo} />
          {demo && <DemoNotice />}
        </Providers>
      </body>
    </html>
  );
}
