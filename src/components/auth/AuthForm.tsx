"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, Mail, Lock, User } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { useQueryParams } from "@/lib/hooks/useQueryParams";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { get } = useQueryParams();
  const callbackUrl = get("callbackUrl") || "/play";
  const errorParam = get("error");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (errorParam) setError(mapAuthError(errorParam));
  }, [errorParam]);

  const onCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setError(data.error || "Could not create account");
          setLoading(false);
          return;
        }
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setError(
          mode === "login"
            ? "Invalid email or password"
            : "Account created but sign-in failed — try logging in",
        );
        setLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto fade-up">
      <div className="panel p-6 sm:p-8 space-y-6 glow-ring">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <BrandMark size={40} className="h-10 w-10" />
          </Link>
          <h1 className="text-2xl font-semibold">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {mode === "login"
              ? "Sign in with your email to keep games and ratings on this account."
              : "Join Aether Chess free with email — play, scout, and train without limits."}
          </p>
        </div>

        <form onSubmit={onCredentials} className="space-y-3">
          {mode === "signup" && (
            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--text-muted)]">Display name</span>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-dim)]"
                />
                <input
                  className="input !pl-9"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </div>
            </label>
          )}
          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--text-muted)]">Email</span>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-dim)]"
              />
              <input
                className="input !pl-9"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--text-muted)]">Password</span>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-dim)]"
              />
              <input
                className="input !pl-9"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
            </div>
          </label>

          {error && (
            <p className="text-sm text-[var(--danger)] bg-[rgba(255,92,122,0.1)] border border-[rgba(255,92,122,0.25)] rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Please wait…
              </>
            ) : mode === "login" ? (
              "Sign in"
            ) : (
              "Create account"
            )}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--text-muted)]">
          {mode === "login" ? (
            <>
              New to Aether Chess?{" "}
              <Link href="/signup" className="text-amber-400 hover:underline">
                Sign up free
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/login" className="text-amber-400 hover:underline">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

function mapAuthError(code: string) {
  switch (code) {
    case "CredentialsSignin":
      return "Invalid email or password.";
    case "AccessDenied":
      return "Access denied.";
    default:
      return "Authentication error. Try again.";
  }
}
