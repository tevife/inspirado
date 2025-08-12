import "./globals.css";
import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-br">
      <body>
        <header className="border-b bg-white/80 backdrop-blur">
          <div className="container flex h-14 items-center gap-3">
            <Link href="/" className="font-semibold">Inspire</Link>
            <form action="/search" className="hidden md:flex flex-1">
              <input className="input w-full" name="q" placeholder="Buscar pins…" />
            </form>
            <nav className="ml-auto flex gap-3">
              <Link href="/upload" className="btn">Enviar</Link>
              <Link href="/admin" className="btn">Admin</Link>
            </nav>
          </div>
        </header>
        <main className="container py-4">{children}</main>
      </body>
    </html>
  );
}
