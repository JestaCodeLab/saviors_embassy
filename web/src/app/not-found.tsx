import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[70vh] flex-col items-center justify-center gap-6 py-16 text-center">
      <Image src="/images/logo.png" alt="" width={120} height={120} />
      <p className="eyebrow">Error 404</p>
      <h1 className="h-page">Page not found</h1>
      <p className="max-w-md text-lg leading-relaxed text-sand">
        The page you are looking for has moved or no longer exists. There is still room for you here.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-gold"><Icon name="home" />Go home</Link>
        <Link href="/sermons" className="btn-ghost"><Icon name="headphones" />Listen to sermons</Link>
        <Link href="/events" className="btn-ghost"><Icon name="calendar" />See events</Link>
      </div>
    </div>
  );
}
