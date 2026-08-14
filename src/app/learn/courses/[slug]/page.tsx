"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Chess } from "chess.js";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { getCourse } from "@/lib/learn/courses";
import { useSettings } from "@/lib/hooks/useSettings";
import { matchPuzzleSan } from "@/lib/puzzles";
import { playSound } from "@/lib/chess/sound";

export default function CourseRunnerPage() {
  const params = useParams<{ slug: string }>();
  const course = getCourse(String(params.slug || ""));
  const { settings } = useSettings();
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);

  const current = course?.steps[step];
  const fen = useMemo(() => current?.fen || new Chess().fen(), [current]);

  if (!course || !current) {
    return (
      <div className="max-w-lg mx-auto panel p-8 text-center space-y-3">
        <h1 className="text-xl font-semibold">Course not found</h1>
        <Link href="/learn/courses" className="btn btn-primary">
          All courses
        </Link>
      </div>
    );
  }

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    const c = new Chess(fen);
    let played;
    try {
      played = c.move({ from: m.from, to: m.to, promotion: m.promotion || "q" });
    } catch {
      return false;
    }
    if (!played) return false;
    if (!matchPuzzleSan(played.san, current.expectSan)) {
      playSound("error", settings.sound);
      setMsg("Not that — reread the prompt.");
      return false;
    }
    playSound("success", settings.sound);
    setMsg(current.explain);
    if (step + 1 >= course.steps.length) {
      setDone(true);
      try {
        const raw = JSON.parse(localStorage.getItem("aether.courses.done") || "[]") as string[];
        localStorage.setItem(
          "aether.courses.done",
          JSON.stringify([...new Set([...raw, course.slug])]),
        );
      } catch {
        /* */
      }
    } else {
      window.setTimeout(() => {
        setStep((s) => s + 1);
        setMsg("");
      }, 900);
    }
    return true;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 page-enter">
      <Link href="/learn/courses" className="text-xs text-amber-400 hover:underline">
        ← Courses
      </Link>
      <div>
        <div className="text-[10px] uppercase text-[var(--text-dim)]">
          {course.level} · {step + 1}/{course.steps.length}
        </div>
        <h1 className="text-2xl font-semibold">{course.title}</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">{current.prompt}</p>
      </div>
      <div className="max-w-[min(100%,520px)]">
        <ChessBoard
          fen={fen}
          interactive={!done}
          onMove={onMove}
          boardThemeId={settings.boardTheme}
          showLegalMoves={settings.showLegalMoves}
          showCoordinates={settings.coord}
        />
      </div>
      {msg && <p className="text-sm text-emerald-300">{msg}</p>}
      {done && (
        <div className="panel p-4 space-y-2">
          <p className="font-semibold">Pathway complete</p>
          <div className="flex gap-2">
            <Link href="/learn/courses" className="btn btn-secondary !text-sm">
              More courses
            </Link>
            <Link href="/puzzles" className="btn btn-primary !text-sm">
              Practice puzzles
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
