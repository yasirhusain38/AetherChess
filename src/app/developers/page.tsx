import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Aether Chess API for Developers",
  description:
    "Public REST API: openings, puzzles, lessons, events, ratings metadata, and analysis handoff. Rate limited. No private user data.",
  path: "/developers",
  keywords: ["chess api", "lichess alternative api", "chess developer"],
});

const ENDPOINTS = [
  { method: "GET", path: "/api/v1", desc: "Service index" },
  { method: "GET", path: "/api/v1/openings", desc: "ECO opening entities + site URLs" },
  { method: "GET", path: "/api/v1/puzzles", desc: "Curated puzzle metadata (no solutions)" },
  { method: "GET", path: "/api/v1/lessons", desc: "Course catalog" },
  { method: "GET", path: "/api/v1/events", desc: "Calendar listings" },
  { method: "GET", path: "/api/v1/ratings", desc: "Rating categories and method (Glicko-2)" },
  { method: "POST", path: "/api/v1/analysis", desc: "Validate PGN, return a Game Review URL. Body: { pgn }" },
  { method: "GET", path: "/api/health/supabase", desc: "Supabase env + auth round-trip (no private data)" },
];

export default function DevelopersPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <header>
        <div className="section-title">Developers</div>
        <h1 className="text-3xl font-semibold mt-1">Aether API v1</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          JSON over HTTPS. ~60 requests / minute / IP. No private games, no passwords, no engine
          dumps. Deep analysis stays in the user&apos;s browser (Stockfish WASM).
        </p>
      </header>
      <div className="panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase text-[var(--text-dim)] border-b border-white/10">
              <th className="p-3">Method</th>
              <th className="p-3">Path</th>
              <th className="p-3">Purpose</th>
            </tr>
          </thead>
          <tbody>
            {ENDPOINTS.map((e) => (
              <tr key={e.path} className="border-t border-white/5">
                <td className="p-3 font-mono text-emerald-300">{e.method}</td>
                <td className="p-3 font-mono text-xs">{e.path}</td>
                <td className="p-3 text-[var(--text-muted)]">{e.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <pre className="panel p-4 text-xs font-mono text-[var(--text-muted)] overflow-x-auto">{`curl -s https://aether-chess.vercel.app/api/v1/openings
curl -s -X POST https://aether-chess.vercel.app/api/v1/analysis \\
  -H "Content-Type: application/json" \\
  -d '{"pgn":"[Event \\"A\\"]\\n1. e4 e5 *"}'`}</pre>
    </div>
  );
}
