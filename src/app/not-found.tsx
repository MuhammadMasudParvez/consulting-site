import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-[70vh] flex-col justify-center py-24">
      <p className="font-display text-7xl text-accent">404</p>
      <h1 className="t-h1 mt-4">This page could not be found</h1>
      <p className="t-lead mt-4 max-w-xl">The link may be old, or the page may have been moved or unpublished.</p>
      <div className="mt-10 flex gap-4"><Link href="/" className="btn btn-primary">Go to the home page</Link><Link href="/contact" className="btn btn-ghost text-primary">Contact</Link></div>
    </main>
  );
}
