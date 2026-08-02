"use client";

/** Mustached frog coach mascot (Chessigma-style Froggy) */
export function FrogCoach({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-label="Froggy the coach"
      role="img"
    >
      <defs>
        <linearGradient id="suit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a2f3a" />
          <stop offset="100%" stopColor="#151922" />
        </linearGradient>
        <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7dcf6a" />
          <stop offset="100%" stopColor="#4fa83c" />
        </linearGradient>
      </defs>
      {/* body / suit */}
      <ellipse cx="60" cy="88" rx="34" ry="22" fill="url(#suit)" />
      <rect x="40" y="62" width="40" height="36" rx="8" fill="url(#suit)" />
      {/* shirt */}
      <path d="M52 66 L60 88 L68 66 Z" fill="#f4f6fa" />
      <rect x="57" y="70" width="6" height="14" rx="1" fill="#c9a227" />
      {/* head */}
      <ellipse cx="60" cy="48" rx="32" ry="28" fill="url(#skin)" />
      {/* eye bumps */}
      <circle cx="42" cy="30" r="12" fill="url(#skin)" />
      <circle cx="78" cy="30" r="12" fill="url(#skin)" />
      <circle cx="42" cy="30" r="7" fill="#fff" />
      <circle cx="78" cy="30" r="7" fill="#fff" />
      <circle cx="44" cy="31" r="3.5" fill="#1a1a1a" />
      <circle cx="80" cy="31" r="3.5" fill="#1a1a1a" />
      <circle cx="45" cy="30" r="1.2" fill="#fff" />
      <circle cx="81" cy="30" r="1.2" fill="#fff" />
      {/* mustache */}
      <path
        d="M40 52 Q50 62 60 54 Q70 62 80 52 Q70 58 60 56 Q50 58 40 52"
        fill="#2c1810"
      />
      {/* smile */}
      <path
        d="M48 60 Q60 68 72 60"
        fill="none"
        stroke="#2a6b2a"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* hat brim optional small */}
      <ellipse cx="60" cy="18" rx="18" ry="4" fill="#1a1f28" />
      <rect x="48" y="6" width="24" height="14" rx="3" fill="#1a1f28" />
    </svg>
  );
}

export function GradeGlyph({
  grade,
  size = 28,
}: {
  grade: string;
  size?: number;
}) {
  const g = grade.toLowerCase();
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 32 32",
    className: "inline-block shrink-0",
  };
  if (g === "sigma") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="15" fill="#2dd4bf" />
        <text
          x="16"
          y="21"
          textAnchor="middle"
          fontSize="16"
          fontWeight="800"
          fill="#042f2e"
        >
          Σ
        </text>
      </svg>
    );
  }
  if (g === "awesome") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="15" fill="#38bdf8" />
        <text x="16" y="21" textAnchor="middle" fontSize="14" fill="#0c4a6e">
          ★
        </text>
      </svg>
    );
  }
  if (g === "best" || g === "excellent" || g === "good") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="15" fill="#81b64c" />
        <path
          d="M9 16.5 L14 21.5 L23 11"
          stroke="#14300a"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  // Opening theory (was "book") — compass / known line, not a book icon
  if (g === "book") {
    return (
      <svg {...common} aria-label="Theory">
        <circle cx="16" cy="16" r="15" fill="#94a3b8" />
        {/* compass-style mark: known opening path */}
        <circle cx="16" cy="16" r="5.5" fill="none" stroke="#0f172a" strokeWidth="2" />
        <path
          d="M16 7 L16 11 M16 21 L16 25 M7 16 L11 16 M21 16 L25 16"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="1.8" fill="#0f172a" />
      </svg>
    );
  }
  if (g === "strange" || g === "inaccuracy") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="15" fill="#fbbf24" />
        <text
          x="16"
          y="22"
          textAnchor="middle"
          fontSize="18"
          fontWeight="800"
          fill="#422006"
        >
          ?
        </text>
      </svg>
    );
  }
  if (g === "bad" || g === "mistake") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="15" fill="#fb923c" />
        <text
          x="16"
          y="22"
          textAnchor="middle"
          fontSize="16"
          fontWeight="800"
          fill="#431407"
        >
          ?!
        </text>
      </svg>
    );
  }
  if (g === "miss") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="15" fill="#f43f5e" />
        <text
          x="16"
          y="21"
          textAnchor="middle"
          fontSize="14"
          fontWeight="800"
          fill="#fff"
        >
          ×
        </text>
      </svg>
    );
  }
  // clown
  return (
    <svg {...common}>
      <circle cx="16" cy="16" r="15" fill="#e11d48" />
      <circle cx="11" cy="13" r="2" fill="#fff" />
      <circle cx="21" cy="13" r="2" fill="#fff" />
      <path
        d="M10 21 Q16 16 22 21"
        stroke="#fff"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}
