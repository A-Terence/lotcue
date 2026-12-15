"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";

function IconSun({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 3.5v2.2m0 12.6v2.2m8.5-8.5h-2.2m-12.6 0H3.5m14.4-5.9-1.6 1.6M8.2 15.8l-1.6 1.6m0-10.9 1.6 1.6m8.2 8.2 1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconMoon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M19.5 13.2A7.5 7.5 0 1 1 10.8 4.5 6 6 0 0 0 19.5 13.2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconSettings({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.1 7.1 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54c-.59.24-1.13.55-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.77 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.12.22.37.3.6.22l2.39-.96c.5.39 1.04.7 1.63.94l.36 2.54c.05.24.25.42.5.42h3.84c.24 0 .45-.18.5-.42l.36-2.54c.59-.24 1.13-.55 1.63-.94l2.39.96c.23.08.48 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z" />
    </svg>
  );
}

const links = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const settingsActive = pathname.startsWith("/settings");

  return (
    <header className="flex items-center gap-6">
      <Link
        href="/"
        className="inline-flex shrink-0 no-underline"
        aria-label="Lotcue home"
      >
        <Image
          src="/lotcue-mark.png"
          alt="Lotcue"
          width={28}
          height={28}
          className="h-7 w-7"
          priority
        />
      </Link>

      <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
        {links.map(({ href, label }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "px-3 py-2 text-sm font-medium text-foreground"
                  : "px-3 py-2 text-sm text-muted transition hover:text-foreground"
              }
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-1">
        <nav aria-label="Mobile" className="flex items-center gap-1 md:hidden">
          {links.map(({ href, label }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "px-2 py-2 text-xs font-medium text-foreground"
                    : "px-2 py-2 text-xs text-muted"
                }
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] hover:text-foreground"
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          {theme === "dark" ? (
            <IconSun className="h-6 w-6" />
          ) : (
            <IconMoon className="h-5 w-5" />
          )}
        </button>
        <Link
          href="/settings"
          aria-label="Settings"
          title="Settings"
          aria-current={settingsActive ? "page" : undefined}
          className={
            settingsActive
              ? "inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] text-foreground"
              : "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] hover:text-foreground"
          }
        >
          <IconSettings className="h-5 w-5" />
        </Link>
      </div>
    </header>
  );
}
