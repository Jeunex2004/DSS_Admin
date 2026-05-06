import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'DSS Misiones Exotics',
  description: 'Demo de soporte de decisiones para exportación de pulpa de maracuyá',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-slate-950 text-slate-100 antialiased">
        <div className="min-h-screen bg-slate-950 text-slate-100">
          <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-emerald-500 text-slate-950 font-bold shadow-xl shadow-emerald-500/20">
                  ME
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Misiones Exotics</p>
                  <p className="text-lg font-semibold text-slate-100">Sistema de Soporte de Decisiones</p>
                </div>
              </div>

              <nav className="hidden items-center gap-2 md:flex">
                <Link href="/" className="rounded-full px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800/80">
                  Dashboard
                </Link>
                <Link href="/data-entry" className="rounded-full px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800/80">
                  Módulo de Carga
                </Link>
                <Link href="/scenarios" className="rounded-full px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800/80">
                  Escenarios
                </Link>
              </nav>

              <div className="flex items-center gap-3 text-sm text-slate-400">
                <span>Última actualización</span>
                <span className="rounded-full bg-slate-800 px-3 py-2 text-slate-200 shadow-inner shadow-slate-900/30">08:41 a.m.</span>
              </div>
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
