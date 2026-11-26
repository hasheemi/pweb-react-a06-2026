import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';

const QUESTION_SECONDS = 120;

const QUESTIONS: string[] = [
  'Ceritakan tentang diri kamu dan kenapa tertarik magang di posisi ini.',
  'Jelaskan satu proyek frontend paling menantang yang pernah kamu kerjakan.',
  'Bagaimana cara kamu menangani state global di React tanpa library tambahan?',
  'Apa perbedaan useMemo, useCallback, dan useRef? Beri contoh penggunaan.',
  'Bagaimana strategi kamu mengoptimalkan performa aplikasi React yang lambat?',
  'Ceritakan konflik dalam tim yang pernah kamu alami dan cara menyelesaikannya.',
  'Apa pertanyaan yang ingin kamu tanyakan ke interviewer kami?',
];

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function InterviewTimer() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running]);

  // Hentikan interval ketika waktu habis.
  useEffect(() => {
    if (secondsLeft === 0 && running) setRunning(false);
  }, [secondsLeft, running]);

  // Cleanup eksplisit saat unmount.
  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const goToQuestion = (index: number) => {
    setQuestionIndex(((index % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length);
    setSecondsLeft(QUESTION_SECONDS);
    setRunning(false);
  };

  const reset = () => {
    setSecondsLeft(QUESTION_SECONDS);
    setRunning(false);
  };

  const percent = Math.round((secondsLeft / QUESTION_SECONDS) * 100);
  const question = QUESTIONS[questionIndex] ?? '';
  const urgent = secondsLeft <= 20 && secondsLeft > 0;
  const finished = secondsLeft === 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-amber-100 text-amber-600">
            <Timer className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Interview Prep Timer</h2>
            <p className="text-[11px] text-slate-500">120 detik per pertanyaan.</p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
          {questionIndex + 1}/{QUESTIONS.length}
        </span>
      </div>

      <div className="mt-4 rounded-xl bg-slate-900 p-4 text-center">
        <p
          className={cn(
            'font-mono text-4xl font-bold tabular-nums tracking-tight',
            finished ? 'text-rose-400' : urgent ? 'text-amber-400' : 'text-white',
          )}
          aria-live="off"
        >
          {formatClock(secondsLeft)}
        </p>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              finished ? 'bg-rose-500' : urgent ? 'bg-amber-400' : 'bg-orange-500',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <p className="mt-4 min-h-16 rounded-xl bg-slate-50 p-3 text-sm font-medium leading-relaxed text-slate-700">
        {question}
      </p>

      <div className="mt-3 flex items-center gap-2">
        <Button
          onClick={() => setRunning((prev) => !prev)}
          disabled={finished}
          leftIcon={running ? <Pause className="size-4" /> : <Play className="size-4" />}
          className="flex-1"
        >
          {running ? 'Pause' : 'Start'}
        </Button>
        <Button variant="outline" onClick={reset} leftIcon={<RotateCcw className="size-4" />}>
          Reset
        </Button>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <IconButton label="Pertanyaan sebelumnya" onClick={() => goToQuestion(questionIndex - 1)}>
          <ChevronLeft className="size-4" />
        </IconButton>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => goToQuestion(questionIndex + 1)}
          rightIcon={<ChevronRight className="size-4" />}
        >
          Next Question
        </Button>
      </div>
    </section>
  );
}
