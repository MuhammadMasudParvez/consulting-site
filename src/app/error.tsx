"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="container-x flex min-h-[60vh] flex-col justify-center py-24">
      <h1 className="t-h1">Something went wrong</h1>
      <p className="t-lead mt-4 max-w-xl">The page could not be loaded. Please try again. If this keeps happening, the database may not be set up yet: see the Troubleshooting guide.</p>
      <div className="mt-8"><button onClick={reset} className="btn btn-primary">Try again</button></div>
    </main>
  );
}
