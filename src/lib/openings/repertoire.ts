import { lsGet, lsSet } from "@/lib/storage/scope";

const KEY = "aether.repertoire.v1";

export interface RepertoireLine {
  id: string;
  name: string;
  color: "white" | "black";
  sans: string[];
  eco?: string;
  lastDue: number;
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
}

export interface RepertoireBook {
  id: string;
  name: string;
  lines: RepertoireLine[];
  updatedAt: number;
}

function read(): RepertoireBook[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(lsGet(KEY) || "[]") as RepertoireBook[];
  } catch {
    return [];
  }
}

function write(books: RepertoireBook[]) {
  lsSet(KEY, JSON.stringify(books.slice(0, 12)));
}

export function listRepertoires(): RepertoireBook[] {
  return read();
}

export function upsertBook(name: string): RepertoireBook {
  const books = read();
  const existing = books.find((b) => b.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing;
  const book: RepertoireBook = {
    id: `rep_${Date.now().toString(36)}`,
    name: name.slice(0, 48) || "My repertoire",
    lines: [],
    updatedAt: Date.now(),
  };
  write([book, ...books]);
  return book;
}

export function addLine(
  bookId: string,
  line: Omit<RepertoireLine, "id" | "lastDue" | "intervalDays" | "ease" | "reps" | "lapses">,
) {
  const books = read();
  const book = books.find((b) => b.id === bookId);
  if (!book) return null;
  const row: RepertoireLine = {
    ...line,
    id: `ln_${Date.now().toString(36)}`,
    lastDue: Date.now(),
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
  };
  book.lines = [row, ...book.lines].slice(0, 80);
  book.updatedAt = Date.now();
  write(books);
  return row;
}

export function reviewLine(bookId: string, lineId: string, ok: boolean) {
  const books = read();
  const book = books.find((b) => b.id === bookId);
  const line = book?.lines.find((l) => l.id === lineId);
  if (!book || !line) return;
  if (!ok) {
    line.lapses += 1;
    line.reps = 0;
    line.intervalDays = 0;
    line.lastDue = Date.now() + 30 * 60_000;
    line.ease = Math.max(1.3, line.ease - 0.15);
  } else {
    line.reps += 1;
    line.intervalDays =
      line.reps === 1 ? 1 : line.reps === 2 ? 3 : Math.round(line.intervalDays * line.ease);
    line.lastDue = Date.now() + line.intervalDays * 86_400_000;
  }
  book.updatedAt = Date.now();
  write(books);
}

export function dueLines(bookId?: string): { book: RepertoireBook; line: RepertoireLine }[] {
  const now = Date.now();
  const books = bookId ? read().filter((b) => b.id === bookId) : read();
  const out: { book: RepertoireBook; line: RepertoireLine }[] = [];
  for (const book of books) {
    for (const line of book.lines) {
      if (line.lastDue <= now) out.push({ book, line });
    }
  }
  return out.sort((a, b) => a.line.lastDue - b.line.lastDue);
}

export function deleteLine(bookId: string, lineId: string) {
  const books = read();
  const book = books.find((b) => b.id === bookId);
  if (!book) return;
  book.lines = book.lines.filter((l) => l.id !== lineId);
  book.updatedAt = Date.now();
  write(books);
}
