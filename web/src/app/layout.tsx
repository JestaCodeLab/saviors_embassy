import type { Metadata } from "next";
import { Fraunces, Inter, Unbounded } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/footer";
import { Header, MobileNav } from "@/components/nav";
import { PlayerProvider } from "@/components/player";
import { church } from "@/lib/church";
import { shareImage, siteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded" });
const fraunces = Fraunces({ subsets: ["latin"], style: "italic", variable: "--font-fraunces" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${church.name} — ${church.tagline}`, template: `%s — ${church.name}` },
  description: `A house of prayer, praise and the Word in ${church.address}.`,
  applicationName: church.name,
  openGraph: { siteName: church.name, locale: "en_GH", type: "website", images: [shareImage] },
};

// Where the header's Login button goes. The button is hidden if this is empty.
const loginUrl = process.env.LOGIN_URL ?? "";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${unbounded.variable} ${fraunces.variable}`}>
      <body className="pb-20 md:pb-0">
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "Church",
          name: church.name,
          alternateName: church.tagline,
          url: siteUrl,
          logo: `${siteUrl}/images/logo.png`,
          image: `${siteUrl}${shareImage.url}`,
          telephone: church.phones,
          address: { "@type": "PostalAddress", streetAddress: church.area, addressLocality: "Accra", addressCountry: "GH" },
          sameAs: church.socials.map((s) => s.url),
        }} />
        <PlayerProvider>
          <Suspense>
            <Header loginUrl={loginUrl} />
          </Suspense>
          <main>{children}</main>
          <Footer />
          <Suspense>
            <MobileNav />
          </Suspense>
        </PlayerProvider>
      </body>
    </html>
  );
}
