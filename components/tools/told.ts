import { useSyncExternalStore } from 'react';

/** What a tool tells its object (the coins, the globe, the blocks ...), so the object shows what people typed. Nothing here is saved or sent. */
export type Told = {
  money: { from: string; to: string; amount: number };
  clock: { city: 'addis' | 'riyadh' | 'dubai' | null };
  /** Flights, hotel, food, visas. null: nothing typed and nothing saved. */
  budget: { parts: number[] | null };
  /** What is typed in the number field; and, when a flight was found, its two airports and the hour it leaves. */
  flight: { number: string; busy: boolean; from: string; to: string; time: string };
  /** The days of the trip and which one was changed last. null while the tool is closed. */
  trip: { days: { what: string; where: string }[]; at: number } | null;
};

const START: Told = { money: { from: 'USD', to: 'ETB', amount: 100 }, clock: { city: null }, budget: { parts: null }, flight: { number: '', busy: false, from: '', to: '', time: '' }, trip: null };
const now: Told = { ...START };
const heard = new Set<() => void>();
const listen = (f: () => void) => {
  heard.add(f);
  return () => void heard.delete(f);
};

export function tell<K extends keyof Told>(tool: K, values: Told[K]) {
  now[tool] = values;
  heard.forEach((f) => f());
}

export function useTold<K extends keyof Told>(tool: K): Told[K] {
  return useSyncExternalStore(listen, () => now[tool], () => START[tool]);
}
