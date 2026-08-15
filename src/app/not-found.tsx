import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto panel p-8 text-center space-y-3 page-enter">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-sm text-[var(--text-muted)]">
        That route does not exist. Try Review, Play, or Scout.
      </p>
      <div className="flex justify-center gap-2">
        <Link href="/review" className="btn btn-primary">
          Game Review
        </Link>
        <Link href="/journey" className="btn btn-secondary">
          Journey
        </Link>
        <Link href="/play" className="btn btn-ghost">
          Play
        </Link>
      </div>
    </div>
  );
}
