import type { Metadata } from "next";
import { Fraunces, Inter, Unbounded } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/footer";
import { Header, MobileNav } from "@/components/nav";
import { PlayerProvider } from "@/components/player";
import { church } from "@/lib/church";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded" });
const fraunces = Fraunces({ subsets: ["latin"], style: "italic", variable: "--font-fraunces" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: `${church.name} — ${church.tagline}`, template: `%s — ${church.name}` },
  description: `A house of prayer, praise and the Word in ${church.address}.`,
  openGraph: { images: ["/images/worship.jpg"] },
};

// Where the header's Login button goes. The button is hidden if this is empty.
const loginUrl = process.env.LOGIN_URL ?? "";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${unbounded.variable} ${fraunces.variable}`}>
      <body className="pb-20 md:pb-0">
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
