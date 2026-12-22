"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/cerita", label: "Baca Cerita" },
  { href: "/profil", label: "Profil" },
  { href: "/login", label: "Masuk" },
];

function toggleTheme() {
  const root = document.documentElement;
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  const next = dark ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {}
}

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="font-bold" onClick={() => setOpen(false)}>RuangCerita</Link>
        <button
          className="btn btn-secondary md:hidden"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen(!open)}
        >
          {open ? "Tutup" : "Menu"}
        </button>
        <nav
          id="nav"
          aria-label="Utama"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-16 flex-col gap-2 border-b border-border bg-surface p-4 shadow-[0_8px_24px_rgb(15_26_38/0.14)] md:static md:flex md:flex-row md:items-center md:border-0 md:p-0 md:shadow-none`}
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              aria-current={path === l.href ? "page" : undefined}
              className="btn text-text-muted hover:bg-surface-muted aria-[current=page]:text-accent"
            >
              {l.label}
            </Link>
          ))}
          <button className="btn text-text-muted hover:bg-surface-muted" onClick={toggleTheme}>
            Ganti Tema
          </button>
          <Link href="/tulis" className="btn btn-primary" onClick={() => setOpen(false)}>Tulis Cerita</Link>
        </nav>
      </div>
    </header>
  );
}
