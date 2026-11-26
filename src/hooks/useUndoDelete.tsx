import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Toast } from '../components/ui/Toast';
import { useApp } from '../context/AppContext';
import type { Application } from '../types';

export const UNDO_DURATION_MS = 5000;
const UNDO_SECONDS = Math.ceil(UNDO_DURATION_MS / 1000);

interface UndoContextValue {
  pending: Application | null;
  secondsLeft: number;
  removeWithUndo: (app: Application) => void;
  undo: () => void;
}

const UndoContext = createContext<UndoContextValue | null>(null);

/**
 * Provider undo global: state & timer hidup di atas router sehingga
 * toast tetap tampil walaupun user berpindah halaman setelah menghapus.
 */
export function UndoProvider({ children }: { children: ReactNode }) {
  const { removeApplication, restoreApplication } = useApp();
  const timerRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const pendingRef = useRef<Application | null>(null);

  const [pending, setPending] = useState<Application | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const finalize = useCallback(() => {
    clearTimers();
    pendingRef.current = null;
    setPending(null);
    setSecondsLeft(0);
  }, [clearTimers]);

  const removeWithUndo = useCallback(
    (app: Application) => {
      // Hapus dua kali berturut-turut: batalkan timer lama lebih dulu.
      clearTimers();

      pendingRef.current = app;
      setPending(app);
      setSecondsLeft(UNDO_SECONDS);
      removeApplication(app.id);

      timerRef.current = window.setTimeout(() => {
        finalize();
      }, UNDO_DURATION_MS);

      intervalRef.current = window.setInterval(() => {
        setSecondsLeft((current) => (current > 1 ? current - 1 : 0));
      }, 1000);
    },
    [clearTimers, finalize, removeApplication],
  );

  const undo = useCallback(() => {
    const app = pendingRef.current;
    if (!app) return;

    clearTimers();
    restoreApplication(app);
    pendingRef.current = null;
    setPending(null);
    setSecondsLeft(0);
  }, [clearTimers, restoreApplication]);

  // Bersihkan timer saat provider unmount.
  useEffect(() => clearTimers, [clearTimers]);

  const value = useMemo<UndoContextValue>(
    () => ({ pending, secondsLeft, removeWithUndo, undo }),
    [pending, secondsLeft, removeWithUndo, undo],
  );

  return (
    <UndoContext.Provider value={value}>
      {children}
      {pending ? (
        <Toast
          message={`Lamaran ${pending.role} di ${pending.company} dihapus`}
          actionLabel={`Undo (${secondsLeft})`}
          onAction={undo}
          tone="danger"
        />
      ) : null}
    </UndoContext.Provider>
  );
}

export function useUndoDelete(): UndoContextValue {
  const context = useContext(UndoContext);
  if (!context) {
    throw new Error('useUndoDelete harus dipakai di dalam <UndoProvider>.');
  }
  return context;
}
