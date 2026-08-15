import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Aether Design System",
  description: "Tokens, type, and components that keep Aether one product — dark, focused, not a toy.",
  path: "/design",
  noIndex: true,
});

export default function DesignPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 page-enter">
      <h1 className="text-3xl font-semibold">Design system</h1>
      <p className="text-sm text-[var(--text-muted)]">
        Dark slate + tournament green. Motion only when it explains a result. Not childish, not a
        SaaS marketing kit.
      </p>
      <section className="space-y-2">
        <div className="section-title">Type</div>
        <p className="text-3xl font-semibold">Geist display</p>
        <p className="font-mono text-sm text-[var(--text-muted)]">Geist Mono for clocks, SAN, ratings</p>
      </section>
      <section className="space-y-2">
        <div className="section-title">Buttons</div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary">Primary</button>
          <button type="button" className="btn btn-secondary">Secondary</button>
          <button type="button" className="btn btn-ghost">Ghost</button>
          <span className="chip chip-active">Chip</span>
        </div>
      </section>
      <section className="space-y-2">
        <div className="section-title">Surfaces</div>
        <div className="panel p-4 text-sm">Panel — one elevation. Avoid stacked glass.</div>
      </section>
    </div>
  );
}
