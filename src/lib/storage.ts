import { useEffect, useState } from "react";
const prefix = "hosseiniyan:v1:";
export const storage = {
  read<T>(key: string, fallback: T, valid?: (value: unknown) => boolean): T {
    try {
      const raw = localStorage.getItem(prefix + key);
      if (!raw) return fallback;
      const parsed: unknown = JSON.parse(raw);
      if (valid && !valid(parsed)) return fallback;
      return parsed as T;
    } catch {
      return fallback;
    }
  },
  write<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  clearAll(): boolean {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(prefix))
        .forEach((k) => localStorage.removeItem(k));
      return true;
    } catch {
      return false;
    }
  },
};
export function useLocalState<T>(key: string, fallback: T, valid?: (value: unknown) => boolean) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    setValue(storage.read(key, fallback, valid));
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready) setSaved(storage.write(key, value));
  }, [key, value, ready]);
  return [value, setValue, saved] as const;
}
