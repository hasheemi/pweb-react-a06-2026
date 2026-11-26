import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-orange-100 text-orange-500">
        <Compass className="size-7" />
      </span>
      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
        Error 404
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Halaman tidak ada</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
        Rute yang kamu buka tidak terdaftar. Kembali ke Overview untuk melanjutkan perjalanan
        magangmu.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
      >
        <ArrowLeft className="size-4" />
        Kembali ke Overview
      </Link>
    </div>
  );
}
