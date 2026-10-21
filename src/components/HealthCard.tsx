import { Phone, Navigation, Clock, Users, PackageCheck, Truck, Gauge, AlertTriangle, Star, MapPin, X } from 'lucide-react';
import type { Store } from '@/types';
import { DAYS, statusLabel, todayIndex, todayHours, closesInMinutes } from '@/lib/time';

interface HealthCardProps {
  store: Store;
  onClose: () => void;
}

const STATUS_CLASSES: Record<Store['status'], string> = {
  open: 'bg-brand-500/15 text-brand-300 border-brand-400/30',
  busy: 'bg-amber-500/15 text-amber-400 border-amber-400/30',
  closing: 'bg-amber-500/15 text-amber-400 border-amber-400/30',
  closed: 'bg-rose-500/15 text-rose-400 border-rose-400/30',
};

function pctColor(pct: number) {
  if (pct >= 95) return 'bg-brand-400';
  if (pct >= 85) return 'bg-sky-400';
  if (pct >= 75) return 'bg-amber-400';
  return 'bg-rose-400';
}

function RatingBar({ value, max, count }: { value: number; max: number; count: number }) {
  const pct = max === 0 ? 0 : (value / max) * 100;
  return (
    <div className="flex items-center gap-2">
      <span className="w-3 font-mono text-[10px] text-ink-500">{max}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700/60">
        <div className="h-full rounded-full bg-brand-400/70 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-7 text-right font-mono text-[10px] text-ink-500">{count}</span>
    </div>
  );
}

export function HealthCard({ store, onClose }: HealthCardProps) {
  const tIdx = todayIndex();
  const today = todayHours(store);
  const closingSoon = closesInMinutes(store);
  const maxReviews = Math.max(...Object.values(store.reviewBreakdown));

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-700/60 bg-ink-900/70 shadow-card">
      {/* Top accent */}
      <div className="h-1 w-full bg-gradient-to-r from-brand-400 via-sky-400 to-brand-400" />

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-ink-700/50 bg-ink-900/85 px-5 py-4 backdrop-blur">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${STATUS_CLASSES[store.status]}`}
                >
                  {statusLabel(store.status)}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-500">
                  {store.category}
                </span>
                {store.featured && (
                  <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-amber-400">
                    Anchor
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold leading-tight text-white">
                {store.name}
              </h3>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-500">
                <MapPin className="h-3.5 w-3.5" />
                {store.area}, {store.city}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-ink-700/60 bg-ink-800/60 p-1.5 text-ink-500 transition-colors hover:text-white"
              aria-label="Close card"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Rating + Reviews */}
        <div className="border-b border-ink-700/50 px-5 py-4">
          <div className="flex items-center gap-5">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold text-white">{store.rating}</span>
                <span className="font-mono text-sm text-ink-500">/5</span>
              </div>
              <div className="mt-1 flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i <= Math.round(store.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-ink-600'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-ink-500">
                {store.reviewCount.toLocaleString()} reviews
              </p>
            </div>
            <div className="flex-1 space-y-1.5">
              {([5, 4, 3, 2, 1] as const).map((star) => (
                <RatingBar
                  key={star}
                  value={store.reviewBreakdown[star === 5 ? 'five' : star === 4 ? 'four' : star === 3 ? 'three' : star === 2 ? 'two' : 'one']}
                  max={maxReviews}
                  count={store.reviewBreakdown[star === 5 ? 'five' : star === 4 ? 'four' : star === 3 ? 'three' : star === 2 ? 'two' : 'one']}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Operational hours */}
        <div className="border-b border-ink-700/50 px-5 py-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-ink-500">
              <Clock className="h-3.5 w-3.5" /> Operational Hours
            </h4>
            <span className="font-mono text-[10px] text-ink-500">
              {closingSoon !== null && closingSoon <= 60 && store.status !== 'closed'
                ? `closes in ${closingSoon}m`
                : `${today.open}–${today.close} today`}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {store.hours.map((h, i) => (
              <div
                key={i}
                className={`rounded-lg border px-1 py-2 text-center transition-colors ${
                  i === tIdx
                    ? 'border-brand-400/40 bg-brand-500/10'
                    : 'border-ink-700/50 bg-ink-800/40'
                }`}
              >
                <p
                  className={`font-mono text-[10px] uppercase ${
                    i === tIdx ? 'text-brand-300' : 'text-ink-500'
                  }`}
                >
                  {DAYS[i]}
                </p>
                <p className="mt-0.5 font-mono text-[10px] leading-tight text-ink-500">
                  {h.open}
                </p>
                <p className="font-mono text-[10px] leading-tight text-ink-500">
                  {h.close}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Health KPIs */}
        <div className="border-b border-ink-700/50 px-5 py-4">
          <h4 className="mb-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-ink-500">
            <Gauge className="h-3.5 w-3.5" /> Operational Health
          </h4>
          <div className="grid grid-cols-2 gap-2.5">
            <KpiTile icon={<PackageCheck className="h-4 w-4" />} label="Fulfillment" value={`${store.kpis.fulfillmentRate}%`} pct={store.kpis.fulfillmentRate} colorClass={pctColor(store.kpis.fulfillmentRate)} />
            <KpiTile icon={<Truck className="h-4 w-4" />} label="On-Time" value={`${store.kpis.onTimeDelivery}%`} pct={store.kpis.onTimeDelivery} colorClass={pctColor(store.kpis.onTimeDelivery)} />
            <KpiTile icon={<Gauge className="h-4 w-4" />} label="Inventory" value={`${store.kpis.inventoryHealth}%`} pct={store.kpis.inventoryHealth} colorClass={pctColor(store.kpis.inventoryHealth)} />
            <KpiTile icon={<Users className="h-4 w-4" />} label="Staff On Duty" value={`${store.kpis.staffOnDuty}`} pct={Math.min(store.kpis.staffOnDuty * 7, 100)} colorClass="bg-sky-400" />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <StatChip label="Avg Dispatch" value={`${store.kpis.avgDispatch}m`} icon={<Clock className="h-3.5 w-3.5" />} />
            <StatChip label="Open Tickets" value={`${store.kpis.openTickets}`} icon={<AlertTriangle className="h-3.5 w-3.5" />} tone={store.kpis.openTickets > 7 ? 'warn' : 'ok'} />
            <StatChip label="Distance" value={`${store.distanceKm}km`} icon={<MapPin className="h-3.5 w-3.5" />} />
          </div>
        </div>

        {/* Delivery route */}
        <div className="border-b border-ink-700/50 px-5 py-4">
          <h4 className="mb-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-ink-500">
            <Navigation className="h-3.5 w-3.5" /> Delivery Logistics
          </h4>
          <RouteDiagram store={store} />
          <div className="mt-3 flex items-center justify-between rounded-lg border border-ink-700/50 bg-ink-800/40 px-3 py-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wide text-ink-500">Estimated Arrival</p>
              <p className="font-display text-lg font-semibold text-brand-300">{store.etaMin} min</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase tracking-wide text-ink-500">Route Distance</p>
              <p className="font-display text-lg font-semibold text-white">{store.distanceKm} km</p>
            </div>
          </div>
        </div>

        {/* Contact actions */}
        <div className="px-5 py-4 pb-6">
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${store.phone.replace(/\s/g, '')}`}
              className="flex items-center justify-center gap-2 rounded-xl border border-brand-400/30 bg-brand-500/15 px-3 py-2.5 font-medium text-brand-300 transition-all hover:bg-brand-500/25 hover:shadow-glow"
            >
              <Phone className="h-4 w-4" /> Call Store
            </a>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(store.name + ' ' + store.address)}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/15 px-3 py-2.5 font-medium text-sky-400 transition-all hover:bg-sky-500/25"
            >
              <Navigation className="h-4 w-4" /> Navigate
            </a>
          </div>
          <p className="mt-2.5 text-center font-mono text-[10px] text-ink-500">{store.phone}</p>
        </div>
      </div>
    </div>
  );
}

function KpiTile({
  icon,
  label,
  value,
  pct,
  colorClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  pct: number;
  colorClass: string;
}) {
  return (
    <div className="rounded-xl border border-ink-700/50 bg-ink-800/40 p-3">
      <div className="flex items-center justify-between">
        <span className="text-ink-500">{icon}</span>
        <span className="font-display text-base font-semibold text-white">{value}</span>
      </div>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-ink-500">{label}</p>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink-700/60">
        <div className={`h-full rounded-full transition-all ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function StatChip({
  label,
  value,
  icon,
  tone = 'ok',
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone?: 'ok' | 'warn';
}) {
  return (
    <div
      className={`rounded-lg border px-2.5 py-2 ${
        tone === 'warn'
          ? 'border-amber-400/30 bg-amber-500/10'
          : 'border-ink-700/50 bg-ink-800/40'
      }`}
    >
      <div className="flex items-center gap-1 text-ink-500">{icon}</div>
      <p className="mt-0.5 font-display text-sm font-semibold text-white">{value}</p>
      <p className="font-mono text-[9px] uppercase tracking-wide text-ink-500">{label}</p>
    </div>
  );
}

function RouteDiagram({ store }: { store: Store }) {
  const W = 260;
  const H = 54;
  const pts = store.route.map((p) => `${(p.x / 100) * W},${(p.y / 100) * H}`).join(' ');
  const start = store.route[0];
  const end = store.route[store.route.length - 1];
  return (
    <div className="rounded-xl border border-ink-700/50 bg-ink-950/60 p-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-14 w-full">
        <defs>
          <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38c497" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <polyline points={pts} fill="none" stroke="url(#routeGrad)" strokeWidth="2" strokeDasharray="4 3" className="animate-dash" strokeLinecap="round" />
        <circle cx={(start.x / 100) * W} cy={(start.y / 100) * H} r="3.5" fill="#38c497" />
        <circle cx={(start.x / 100) * W} cy={(start.y / 100) * H} r="3.5" fill="#38c497" opacity="0.4">
          <animate attributeName="r" values="3.5;7;3.5" dur="1.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.4;0;0.4" dur="1.8s" repeatCount="indefinite" />
        </circle>
        <circle cx={(end.x / 100) * W} cy={(end.y / 100) * H} r="3" fill="#38bdf8" />
        <rect x={(end.x / 100) * W - 4} y={(end.y / 100) * H - 4} width="8" height="8" fill="none" stroke="#38bdf8" strokeWidth="1" />
      </svg>
      <div className="mt-1 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-wide text-ink-500">
        <span className="text-brand-300">Store Origin</span>
        <span className="text-sky-400">Distribution Hub</span>
      </div>
    </div>
  );
}
