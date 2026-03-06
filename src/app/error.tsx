"use client";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="text-center">
        <span className="text-5xl mb-6 block">🧸</span>
        <h2 className="text-lg font-semibold text-warm-brown">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-warm-brown-light">
          {error.message || "Failed to load products. Please try again."}
        </p>
        <button
          onClick={reset}
          className="mt-6 rounded-full bg-warm-brown px-6 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-warm-brown-light"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
