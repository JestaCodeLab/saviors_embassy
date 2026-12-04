import Link from "next/link";

export default function NotFound() {
  return (
    <div className="section space-y-5 text-center">
      <h1 className="h2">Page not found</h1>
      <Link href="/" className="btn-gold">Go home</Link>
    </div>
  );
}
