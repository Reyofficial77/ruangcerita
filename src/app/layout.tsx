import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });

export const metadata: Metadata = {
  title: { default: "RuangCerita: ruang aman untuk bercerita", template: "%s | RuangCerita" },
  description: "Tulis dan bagikan cerita tentang hidup, keluarga, atau ekonomi. Bisa tanpa login.",
};

// Terapkan tema tersimpan sebelum halaman digambar agar tidak berkedip.
const themeScript = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${lora.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <Header />
        <main className="container-page flex-1 py-12 lg:py-16">{children}</main>
        <footer className="border-t border-border py-6 text-[13px] text-text-muted">
          <p className="container-page">RuangCerita. Tempat bercerita tanpa harus menyebut nama.</p>
        </footer>
      </body>
    </html>
  );
}
