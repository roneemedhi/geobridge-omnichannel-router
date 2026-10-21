import { Star, MapPin, Clock, Navigation, ChevronRight } from 'lucide-react';
import type { Store } from '@/types';
import { statusLabel, todayHours, todayIndex } from '@/lib/time';

interface CardDeckProps {
  stores: Store[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const STATUS_DOT: Record<Store['status'], string> = {
  open: 'bg-brand-400',
  busy: 'bg-amber-400',
  closing: 'bg-amber-400',
  closed: 'bg-rose-400',
};

export function CardDeck({ stores, selectedId, onSelect }: CardDeckProps) {
  return (
    <div className="space-y-2.5">
      {stores.map((s) => {
        const isSel = s.id === selectedId;
        const tIdx = todayIndex();
        const today = todayHours(s);
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(s.id)}
            className={`group w-full overflow-hidden rounded-xl border p-3 text-left transition-all duration-200 ${
              isSel
                ? 'border-brand-400/40 bg-brand-500/[0.07] shadow-glow'
                : 'border-ink-700/50 bg-ink-800/40 hover:border-ink-600/70 hover:bg-ink-700/40'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[s.status]}`} />
                  <h4 className="truncate font-display text-sm font-semibold text-white">
                    {s.name}
                  </h4>
                </div>
                <p className="mt-0.5 flex items-center gap-1 truncate font-mono text-[11px] text-ink-500">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {s.area}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end">
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-display text-sm font-semibold text-white">{s.rating}</span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wide text-ink-500">
                  {statusLabel(s.status)}
                </span>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-ink-500">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {DAYS_SHORT[tIdx]} {today.open}–{today.close}
              </span>
              <span className="flex items-center gap-1">
                <Navigation className="h-3 w-3" />
                {s.distanceKm}km · {s.etaMin}m
              </span>
              <span className="rounded bg-ink-700/60 px-1.5 py-0.5 text-ink-500">
                {s.category}
              </span>
            </div>

            <div
              className={`mt-2 flex items-center justify-end gap-0.5 text-[10px] font-medium ${
                isSel ? 'text-brand-300' : 'text-ink-500 group-hover:text-brand-300/70'
              }`}
            >
              View operational card
              <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isSel ? 'translate-x-0.5' : ''}`} />
            </div>
          </button>
        );
      })}
    </div>
  );
}

const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
