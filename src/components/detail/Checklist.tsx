import { Check, ListChecks, Plus, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { Application } from '../../types';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';

export interface ChecklistProps {
  app: Application;
  onAdd: (text: string) => void;
  onToggle: (itemId: string) => void;
  onRemove: (itemId: string) => void;
}

export function Checklist({ app, onAdd, onToggle, onRemove }: ChecklistProps) {
  const [text, setText] = useState('');
  const total = app.checklist.length;
  const done = app.checklist.filter((item) => item.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-orange-100 text-orange-600">
            <ListChecks className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Checklist Persiapan</h2>
            <p className="text-[11px] text-slate-500">Persiapan interview & administrasi.</p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
          {done}/{total} · {percent}%
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            percent === 100 && total > 0 ? 'bg-emerald-500' : 'bg-orange-500',
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="checklist-input" className="sr-only">
            Item checklist baru
          </label>
          <input
            id="checklist-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Tambah item persiapan…"
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
        <Button type="submit" leftIcon={<Plus className="size-4" />} aria-label="Tambah checklist">
          Tambah
        </Button>
      </form>

      <ul className="mt-3 space-y-1.5">
        {app.checklist.length === 0 ? (
          <li className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">
            Belum ada item. Tambahkan persiapan pertamamu.
          </li>
        ) : (
          app.checklist.map((item) => (
            <li
              key={item.id}
              className="group flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-2.5 py-2"
            >
              <button
                type="button"
                onClick={() => onToggle(item.id)}
                aria-pressed={item.done}
                aria-label={item.done ? `Batalkan ${item.text}` : `Selesaikan ${item.text}`}
                className={cn(
                  'mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors',
                  item.done
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-slate-300 bg-white text-transparent hover:border-orange-400',
                )}
              >
                <Check className="size-3.5" />
              </button>

              <span
                className={cn(
                  'min-w-0 flex-1 text-sm leading-snug',
                  item.done ? 'text-slate-400 line-through' : 'text-slate-700',
                )}
              >
                {item.text}
              </span>

              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Hapus item ${item.text}`}
                className="mt-0.5 rounded-md p-0.5 text-slate-300 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <X className="size-4" />
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
