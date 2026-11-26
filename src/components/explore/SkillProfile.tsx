import { Plus, Target, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { SkillResult } from '../../context/AppContext';
import { Button } from '../ui/Button';

export interface SkillProfileProps {
  skills: string[];
  onAdd: (skill: string) => SkillResult;
  onRemove: (skill: string) => void;
}

export function SkillProfile({ skills, onAdd, onRemove }: SkillProfileProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onAdd(value);

    if (!result.ok) {
      setError(result.error ?? 'Gagal menambahkan skill.');
      return;
    }

    setValue('');
    setError(null);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-600">
          <Target className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">Skill Profile</h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
              {skills.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            Skill kamu dipakai untuk menghitung persentase match lowongan.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2" noValidate>
        <div className="min-w-0 flex-1">
          <label htmlFor="skill-input" className="sr-only">
            Tambah skill
          </label>
          <input
            id="skill-input"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(null);
            }}
            placeholder="cth. React"
            autoComplete="off"
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
        <Button type="submit" leftIcon={<Plus className="size-4" />} aria-label="Tambah skill">
          Tambah
        </Button>
      </form>

      {error ? <p className="mt-2 text-xs font-medium text-red-600">{error}</p> : null}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {skills.length === 0 ? (
          <p className="text-xs text-slate-400">Belum ada skill. Tambahkan minimal satu.</p>
        ) : (
          skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 py-1 pl-2.5 pr-1 text-xs font-semibold text-slate-700"
            >
              {skill}
              <button
                type="button"
                onClick={() => onRemove(skill)}
                aria-label={`Hapus skill ${skill}`}
                className="rounded-md p-0.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-red-600"
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))
        )}
      </div>

      <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-400">
        Match: hijau ≥ 70%, kuning 40–69%, merah &lt; 40%. Duplikat dicek tanpa membedakan huruf
        besar/kecil.
      </p>
    </section>
  );
}
