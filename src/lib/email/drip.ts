import { promises as fs } from "fs";
import path from "path";

export type DripStep =
  | "welcome"
  | "streak_day1"
  | "streak_risk"
  | "streak_broken"
  | "win_back";

export interface Subscriber {
  email: string;
  name: string;
  timezoneOffsetMin: number;
  streak: number;
  lastActiveAt: number;
  subscribedAt: number;
  unsubscribed: boolean;
  sent: Partial<Record<DripStep, number>>;
  friendCode?: string;
}

const DATA = path.join(process.cwd(), ".data");
const FILE = path.join(DATA, "email-subs.json");
const OUTBOX = path.join(DATA, "email-outbox.jsonl");

type Store = { subs: Record<string, Subscriber> };

async function ensure() {
  await fs.mkdir(DATA, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, JSON.stringify({ subs: {} }), "utf8");
  }
}

async function read(): Promise<Store> {
  await ensure();
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch {
    return { subs: {} };
  }
}

async function write(s: Store) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(s, null, 2), "utf8");
}

export async function subscribeEmail(input: {
  email: string;
  name?: string;
  streak?: number;
  friendCode?: string;
}) {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Invalid email");
  }
  const store = await read();
  const existing = store.subs[email];
  store.subs[email] = {
    email,
    name: input.name?.trim() || existing?.name || email.split("@")[0],
    timezoneOffsetMin: existing?.timezoneOffsetMin ?? new Date().getTimezoneOffset(),
    streak: input.streak ?? existing?.streak ?? 1,
    lastActiveAt: Date.now(),
    subscribedAt: existing?.subscribedAt ?? Date.now(),
    unsubscribed: false,
    sent: existing?.sent ?? {},
    friendCode: input.friendCode || existing?.friendCode,
  };
  await write(store);
  await queueEmail(email, "welcome", {
    subject: "Your Aether streak starts now 🔥",
    preview: "Come back tomorrow — champions protect streaks.",
  });
  return store.subs[email];
}

export async function touchSubscriber(email: string, streak: number) {
  const store = await read();
  const e = email.trim().toLowerCase();
  if (!store.subs[e] || store.subs[e].unsubscribed) return;
  store.subs[e].lastActiveAt = Date.now();
  store.subs[e].streak = streak;
  await write(store);
}

export async function unsubscribeEmail(email: string) {
  const store = await read();
  const e = email.trim().toLowerCase();
  if (store.subs[e]) {
    store.subs[e].unsubscribed = true;
    await write(store);
  }
}

async function queueEmail(
  email: string,
  step: DripStep,
  content: { subject: string; preview: string; body?: string },
) {
  await ensure();
  const line = JSON.stringify({
    at: Date.now(),
    email,
    step,
    ...content,
    // If RESEND_API_KEY is set in production, a worker can send these
    status: process.env.RESEND_API_KEY ? "queued_for_resend" : "logged_local",
  });
  await fs.appendFile(OUTBOX, line + "\n", "utf8");

  // Optional live send via Resend
  if (process.env.RESEND_API_KEY && process.env.RESEND_FROM) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM,
          to: email,
          subject: content.subject,
          html: `<p>${content.preview}</p><p>${content.body || "Open Aether and keep your streak alive."}</p><p><a href="${process.env.NEXT_PUBLIC_SITE_URL || process.env.AUTH_URL || "https://aether-chess.vercel.app"}/play">Play now</a></p>`,
        }),
      });
    } catch {
      /* log only */
    }
  }
}

/** Run drip rules — call from cron or manual admin */
export async function processDrip() {
  const store = await read();
  const now = Date.now();
  const day = 24 * 3600_000;
  let sent = 0;

  for (const sub of Object.values(store.subs)) {
    if (sub.unsubscribed) continue;
    const idle = now - sub.lastActiveAt;

    // Day-1 streak reinforcement (~20h after signup if still active streak)
    if (!sub.sent.streak_day1 && now - sub.subscribedAt > 20 * 3600_000) {
      await queueEmail(sub.email, "streak_day1", {
        subject: `${sub.name}, day-2 champions open the board`,
        preview: `Your streak is ${sub.streak}. One game protects identity as a serious player.`,
      });
      sub.sent.streak_day1 = now;
      sent++;
    }

    // Risk: idle 20–36h with streak >= 2
    if (
      !sub.sent.streak_risk &&
      sub.streak >= 2 &&
      idle > 20 * 3600_000 &&
      idle < 36 * 3600_000
    ) {
      await queueEmail(sub.email, "streak_risk", {
        subject: `⚠️ ${sub.streak}-day streak at risk`,
        preview: "Loss aversion: one quick game keeps the chain. Spark takes 2 minutes.",
      });
      sub.sent.streak_risk = now;
      sent++;
    }

    // Broken: idle > 48h
    if (!sub.sent.streak_broken && idle > 2 * day) {
      await queueEmail(sub.email, "streak_broken", {
        subject: "Restart costs less than regret",
        preview: "Your streak froze — but Oracle Scout still gives free edges today.",
      });
      sub.sent.streak_broken = now;
      sent++;
    }

    // Win-back after 7d
    if (!sub.sent.win_back && idle > 7 * day) {
      await queueEmail(sub.email, "win_back", {
        subject: "New: live multiplayer + shareable Scout cards",
        preview: "Come see what's new — and steal a free prep report.",
      });
      sub.sent.win_back = now;
      sent++;
    }
  }

  await write(store);
  return { sent, subscribers: Object.keys(store.subs).length };
}

export async function listSubscribers() {
  const store = await read();
  return Object.values(store.subs).filter((s) => !s.unsubscribed);
}
