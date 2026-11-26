import { useCallback, useEffect, useState } from 'react';

export type SetStoredValue<T> = (value: T | ((prev: T) => T)) => void;

function readStoredValue<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * useState + persistensi localStorage.
 * Nilai di-refresh dari localStorage saat mount dan ditulis setiap berubah.
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, SetStoredValue<T>] {
  const [value, setValue] = useState<T>(() => readStoredValue(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage penuh / diblokir: abaikan agar aplikasi tetap jalan.
    }
  }, [key, value]);

  const setStoredValue = useCallback<SetStoredValue<T>>((next) => {
    setValue((prev) => (typeof next === 'function' ? (next as (p: T) => T)(prev) : next));
  }, []);

  return [value, setStoredValue];
}
