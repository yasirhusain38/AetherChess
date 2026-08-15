"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-md mx-auto panel p-8 text-center space-y-3 page-enter">
      <h1 className="text-xl font-semibold">Something broke</h1>
      <p className="text-sm text-[var(--text-muted)]">
        The page hit an unexpected error. Your games on this device are still in local storage.
      </p>
      <p className="text-[11px] font-mono text-[var(--text-dim)]">{error.digest || "local"}</p>
      <div className="flex justify-center gap-2">
        <button type="button" className="btn btn-primary" onClick={() => reset()}>
          Try again
        </button>
        <a href="/journey" className="btn btn-secondary">
          Journey
        </a>
        <a href="/play" className="btn btn-ghost">
          Play
        </a>
      </div>
    </div>
  );
}
