"use client";

import { SiteHeader } from "@/components/SiteHeader";
import { useTheme, type Theme } from "@/components/ThemeProvider";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 pb-10 pt-8 sm:pt-10">
      <div className="mb-10">
        <SiteHeader />
      </div>

      <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-2 text-sm text-muted">
        Appearance now. Account and private desk come after auth.
      </p>

      <section className="mt-10 border border-border bg-card/80 p-5">
        <h2 className="text-sm font-semibold tracking-wide text-accent">
          Appearance
        </h2>
        <p className="mt-2 text-sm text-muted">Choose light or dark theme.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(["dark", "light"] as Theme[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setTheme(option)}
              className={
                theme === option
                  ? "rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-[var(--cta-fg)]"
                  : "rounded-xl border border-border px-4 py-2 text-sm text-muted transition hover:text-foreground"
              }
            >
              {option === "dark" ? "Dark" : "Light"}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6 border border-border bg-card/80 p-5">
        <h2 className="text-sm font-semibold tracking-wide text-accent">
          Account
        </h2>
        <p className="mt-2 text-sm text-muted">
          Sign-in, private dashboard, and paid channel gating are planned for
          later. You’re on the open desk for now.
        </p>
        <button
          type="button"
          disabled
          className="mt-4 cursor-not-allowed rounded-xl border border-border px-4 py-2 text-sm text-muted opacity-60"
        >
          Sign in — coming soon
        </button>
      </section>
    </main>
  );
}
