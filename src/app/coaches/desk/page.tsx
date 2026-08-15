"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSettings } from "@/lib/hooks/useSettings";
import { lsGet, lsSet } from "@/lib/storage/scope";

type Student = { name: string; note: string; href: string };

const KEY = "aether.coach.students.v1";

export default function CoachDeskPage() {
  const { settings } = useSettings();
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    try {
      setStudents(JSON.parse(lsGet(KEY) || "[]"));
    } catch {
      /* */
    }
  }, []);

  const add = () => {
    if (!name.trim()) return;
    const next = [
      { name: name.trim(), note: note.trim(), href: "/supercoach" },
      ...students,
    ].slice(0, 40);
    setStudents(next);
    lsSet(KEY, JSON.stringify(next));
    setName("");
    setNote("");
  };

  return (
    <div className="max-w-xl mx-auto space-y-5 page-enter">
      <h1 className="text-3xl font-semibold">Coach desk</h1>
      <p className="text-sm text-[var(--text-muted)]">
        Local roster for {settings.displayName || "you"}. Assign Supercoach, retry, or a study
        link. Not a billing system.
      </p>
      <div className="panel p-4 space-y-2">
        <input className="input" placeholder="Student name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input" placeholder="Assignment note" value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="button" className="btn btn-primary !text-sm" onClick={add}>
          Add student
        </button>
      </div>
      <ul className="space-y-2">
        {students.map((s) => (
          <li key={s.name} className="panel p-3 flex justify-between gap-2 text-sm">
            <div>
              <div className="font-medium">{s.name}</div>
              <p className="text-xs text-[var(--text-muted)]">{s.note || "No note"}</p>
            </div>
            <Link href={s.href} className="text-xs text-amber-400">
              Open tools
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
