// "This session" block of the Cost panel (D056): every Ontology call the app makes is counted and timed here.
// Compute-seconds are NOT measured live (no public usage API, A025); the panel converts with a calibrated rate, labelled as an estimate.
import { useSyncExternalStore } from "react";

export type QueryEntry = { name: string; ms: number; objects: number; ok: boolean; at: number };

let entries: QueryEntry[] = [];
const listeners = new Set<() => void>();

function emit(): void {
  entries = [...entries];
  listeners.forEach((l) => l());
}

export async function track<T>(name: string, fn: () => Promise<T>, count: (r: T) => number = () => 0): Promise<T> {
  const t0 = performance.now();
  try {
    const r = await fn();
    entries.push({ name, ms: Math.round(performance.now() - t0), objects: count(r), ok: true, at: Date.now() });
    emit();
    return r;
  } catch (e) {
    entries.push({ name, ms: Math.round(performance.now() - t0), objects: 0, ok: false, at: Date.now() });
    emit();
    throw e;
  }
}

export function useQueryLog(): QueryEntry[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => entries,
  );
}
