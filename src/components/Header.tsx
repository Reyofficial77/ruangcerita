"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/cerita", label: "Baca Cerita" },
  { href: "/profil", label: "Profil" },
  { href: "/login", label: "Masuk" },
];

function getCurrentTheme() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

function toggleTheme() {
  const next = getCurrentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch {}
  return next;
}

function RuangCeritaMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-9 w-9 shrink-0">
      <rect x="1" y="1" width="38" height="38" rx="12" fill="var(--accent)" />
      <path d="M10 18.5a9.5 9.5 0 0 1 19 0c0 5.25-4.25 9.5-9.5 9.5-1.55 0-3.02-.37-4.31-1.03L10 29l1.14-4.57A9.45 9.45 0 0 1 10 18.5Z" stroke="var(--on-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5 17.5h8M15.5 21.5h5" stroke="var(--on-accent)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ThemeIcon({ dark }: { dark: boolean }) {
  return dark ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z" />
    </svg>
  );
}

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => { setDark(getCurrentTheme() === "dark"); }, []);

  function handleThemeToggle() {
    setDark(toggleTheme() === "dark");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-[var(--header-bg)] backdrop-blur-xl">
      <div className="container-page flex h-[72px] items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 rounded-xl font-bold tracking-tight" onClick={() => setOpen(false)} aria-label="RuangCerita, beranda">
          <RuangCeritaMark />
          <span className="text-[17px]">RuangCerita</span>
        </Link>
        <button
          type="button"
          className="btn btn-secondary md:hidden"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen(!open)}
        >
          {open ? "Tutup" : "Menu"}
        </button>
        <nav
          id="nav"
          aria-label="Navigasi utama"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-[72px] flex-col gap-2 border-b border-border bg-surface p-4 shadow-[var(--shadow-soft)] md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={path === link.href ? "page" : undefined}
              className="btn text-text-muted hover:bg-surface-muted aria-[current=page]:bg-surface-muted aria-[current=page]:text-accent"
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleThemeToggle}
            aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            title={dark ? "Mode terang" : "Mode gelap"}
          >
            <ThemeIcon dark={dark} />
            <span className="md:hidden">{dark ? "Mode terang" : "Mode gelap"}</span>
          </button>
          <Link href="/tulis" className="btn btn-primary" onClick={() => setOpen(false)}>Tulis Cerita</Link>
        </nav>
      </div>
    </header>
  );
}
