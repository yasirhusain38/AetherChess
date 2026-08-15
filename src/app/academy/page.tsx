"use client";

import { useEffect, useState } from "react";
import { lsGet, lsSet } from "@/lib/storage/scope";

type Klass = { id: string; name: string; students: string[] };
const KEY = "aether.academy.classes.v1";

export default function AcademyPage() {
  const [classes, setClasses] = useState<Klass[]>([]);
  const [name, setName] = useState("");

  useEffect(() => {
    try {
      setClasses(JSON.parse(lsGet(KEY) || "[]"));
    } catch {
      /* */
    }
  }, []);

  const save = (next: Klass[]) => {
    setClasses(next);
    lsSet(KEY, JSON.stringify(next));
  };

  return (
    <div className="max-w-xl mx-auto space-y-5 page-enter">
      <h1 className="text-3xl font-semibold">Academy</h1>
      <p className="text-sm text-[var(--text-muted)]">
        Classes and rosters on this device until organization accounts exist. Tournaments use
        /arena and /tournaments.
      </p>
      <div className="flex gap-2">
        <input
          className="input flex-1"
          placeholder="Class name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-primary !text-sm"
          onClick={() => {
            if (!name.trim()) return;
            save([{ id: String(Date.now()), name: name.trim(), students: [] }, ...classes]);
            setName("");
          }}
        >
          Add class
        </button>
      </div>
      <ul className="space-y-2">
        {classes.map((c) => (
          <li key={c.id} className="panel p-3 text-sm">
            <div className="font-medium">{c.name}</div>
            <p className="text-xs text-[var(--text-dim)]">{c.students.length} students</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
