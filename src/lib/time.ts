import type { OperationalStatus, Store } from '@/types';

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function todayIndex(): number {
  // JS getDay(): 0=Sun..6=Sat. Map to Mon-first array.
  const js = new Date().getDay();
  return js === 0 ? 6 : js - 1;
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function nowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function statusLabel(s: OperationalStatus): string {
  switch (s) {
    case 'open':
      return 'Open Now';
    case 'closing':
      return 'Closing Soon';
    case 'busy':
      return 'High Demand';
    case 'closed':
      return 'Closed';
  }
}

export function todayHours(store: Store) {
  return store.hours[todayIndex()];
}

export function isWithinHours(store: Store): boolean {
  const h = todayHours(store);
  const now = nowMinutes();
  return now >= toMinutes(h.open) && now <= toMinutes(h.close);
}

export function closesInMinutes(store: Store): number | null {
  const h = todayHours(store);
  return toMinutes(h.close) - nowMinutes();
}

export const DAYS = DAY_NAMES;
