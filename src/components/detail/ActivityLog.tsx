import { NotebookPen, Send } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import type { ActivityLog as ActivityLogEntry } from '../../types';
import { formatDateTime } from '../../utils/format';
import { Button } from '../ui/Button';

export interface ActivityLogProps {
  logs: ActivityLogEntry[];
  onAdd: (message: string) => void;
}

export function ActivityLog({ logs, onAdd }: ActivityLogProps) {
  const [message, setMessage] = useState('');

  const sortedLogs = useMemo(
    () =>
      [...logs].sort(
        (left, right) =>
          new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
      ),
    [logs],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setMessage('');
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-600">
          <NotebookPen className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Activity Log</h2>
          <p className="text-[11px] text-slate-500">Riwayat status & catatan manual.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="log-input" className="sr-only">
            Catatan baru
          </label>
          <input
            id="log-input"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Tulis catatan follow up…"
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
        <Button type="submit" aria-label="Simpan catatan" leftIcon={<Send className="size-4" />}>
          Kirim
        </Button>
      </form>

      {sortedLogs.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">
          Belum ada aktivitas.
        </p>
      ) : (
        <ol className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
          {sortedLogs.map((log, index) => (
            <li key={log.id} className="relative pl-5">
              {index < sortedLogs.length - 1 ? (
                <span className="absolute left-[5px] top-3 h-full w-px bg-slate-200" />
              ) : null}
              <span className="absolute left-0 top-1.5 size-2.5 rounded-full bg-orange-400 ring-4 ring-orange-100" />
              <p className="text-xs leading-relaxed text-slate-700">{log.message}</p>
              <time className="mt-0.5 block text-[10px] font-medium text-slate-400">
                {formatDateTime(log.timestamp)}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
