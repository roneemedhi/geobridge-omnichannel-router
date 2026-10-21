import { useMemo } from 'react';
import type { Store } from '@/types';
import { HUB_NODE } from '@/data';
import { statusLabel } from '@/lib/time';

interface MapConsoleProps {
  stores: Store[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  query: string;
}

const STATUS_COLOR: Record<Store['status'], string> = {
  open: '#38c497',
  busy: '#fbbf24',
  closing: '#f59e0b',
  closed: '#fb7185',
};

function polyToString(points: { x: number; y: number }[], scaleX = 1, scaleY = 1) {
  return points.map((p) => `${p.x * scaleX},${p.y * scaleY}`).join(' ');
}

export function MapConsole({ stores, selectedId, onSelect, query }: MapConsoleProps) {
  const W = 100;
  const H = 80;

  const selected = useMemo(
    () => stores.find((s) => s.id === selectedId) ?? null,
    [stores, selectedId],
  );

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-ink-700/60 bg-ink-900/60 shadow-card">
      {/* Header */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-400" />
          </span>
          <h2 className="font-display text-sm font-semibold tracking-wide text-white">
            City Navigation Console
          </h2>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-500">
          <span className="hidden sm:inline">Mumbai · Live</span>
          <span className="rounded bg-ink-700/60 px-1.5 py-0.5 text-brand-300">
            {stores.length} nodes
          </span>
        </div>
      </div>

      {/* Map canvas */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(56,196,151,0.07)" strokeWidth="0.25" />
          </pattern>
          <pattern id="gridMajor" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(56,196,151,0.16)" strokeWidth="0.3" />
          </pattern>
          <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
            <stop offset="60%" stopColor="#0a0e1a" stopOpacity="0" />
            <stop offset="100%" stopColor="#06080f" stopOpacity="0.9" />
          </radialGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={W} height={H} fill="url(#grid)" />
        <rect width={W} height={H} fill="url(#gridMajor)" />

        {/* Coastline / city silhouette accents */}
        <path
          d="M 0,70 Q 14,66 22,64 T 44,60 T 68,58 T 100,55"
          fill="none"
          stroke="rgba(56,189,248,0.18)"
          strokeWidth="0.6"
          strokeDasharray="1.5 2"
        />
        <path
          d="M 0,74 Q 20,72 40,70 T 100,66"
          fill="none"
          stroke="rgba(56,189,248,0.1)"
          strokeWidth="0.4"
        />

        {/* Delivery zones */}
        {stores.map((s) => {
          const isSel = s.id === selectedId;
          const pts = polyToString(s.zone, 1, 0.8);
          return (
            <polygon
              key={`zone-${s.id}`}
              points={pts}
              fill={STATUS_COLOR[s.status]}
              fillOpacity={isSel ? 0.12 : 0.05}
              stroke={STATUS_COLOR[s.status]}
              strokeOpacity={isSel ? 0.5 : 0.25}
              strokeWidth={isSel ? 0.4 : 0.25}
              strokeDasharray={isSel ? undefined : '0.8 1.4'}
            />
          );
        })}

        {/* Route polylines */}
        {stores.map((s) => {
          const isSel = s.id === selectedId;
          const pts = polyToString(s.route, 1, 0.8);
          return (
            <polyline
              key={`route-${s.id}`}
              points={pts}
              fill="none"
              stroke={isSel ? STATUS_COLOR[s.status] : 'rgba(56,196,151,0.18)'}
              strokeWidth={isSel ? 0.8 : 0.3}
              strokeOpacity={isSel ? 0.9 : 0.5}
              strokeDasharray={isSel ? '1.5 1.5' : '0.6 1.8'}
              className={isSel ? 'animate-dash' : undefined}
            />
          );
        })}

        {/* Central distribution hub */}
        <g transform={`translate(${HUB_NODE.x}, ${HUB_NODE.y * 0.8})`}>
          <circle r="2.4" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.7)" strokeWidth="0.3" />
          <circle r="1.1" fill="#38bdf8" />
          <circle r="3.4" fill="none" stroke="rgba(56,189,248,0.3)" strokeWidth="0.2" strokeDasharray="0.6 0.8" />
          <text
            x="0"
            y="-3.6"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="2"
            fill="rgba(56,189,248,0.85)"
            letterSpacing="0.3"
          >
            HUB
          </text>
        </g>

        {/* Vignette */}
        <rect width={W} height={H} fill="url(#vignette)" pointerEvents="none" />
      </svg>

      {/* Store markers (HTML overlay for crisp interaction) */}
      <div className="absolute inset-0 z-10">
        {stores.map((s) => {
          const isSel = s.id === selectedId;
          const color = STATUS_COLOR[s.status];
          const matches =
            query.trim() === '' ||
            s.name.toLowerCase().includes(query.toLowerCase()) ||
            s.area.toLowerCase().includes(query.toLowerCase());
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(s.id)}
              aria-label={s.name}
              aria-pressed={isSel}
              className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              style={{
                left: `${s.grid.x}%`,
                top: `${s.grid.y * 0.8}%`,
                opacity: matches ? 1 : 0.35,
                transition: 'opacity 200ms',
              }}
            >
              <span
                className={`relative flex items-center justify-center rounded-full border transition-all duration-200 ${
                  isSel
                    ? 'h-5 w-5 border-white/80 shadow-glow scale-110'
                    : 'h-3.5 w-3.5 hover:scale-125'
                }`}
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${color}, ${color}88)`,
                  borderColor: isSel ? '#fff' : `${color}66`,
                }}
              >
                {s.status === 'open' && (
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40"
                    style={{ background: color }}
                  />
                )}
              </span>
              {(isSel || matches) && (
                <span
                  className={`absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-md border border-ink-600/80 bg-ink-900/90 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-ink-500 transition-opacity duration-200 ${
                    isSel ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {statusLabel(s.status)}
                </span>
              )}
            </button>
          );
        })}

        {/* Hub label (HTML, matches marker layer) */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 font-mono text-[9px] uppercase tracking-widest text-sky-400/70"
          style={{ left: `${HUB_NODE.x}%`, top: `${HUB_NODE.y * 0.8 + 6}%` }}
        >
          Distribution Hub
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-ink-700/60 bg-ink-900/80 px-2.5 py-1.5 backdrop-blur">
        {(['open', 'busy', 'closing', 'closed'] as Store['status'][]).map((st) => (
          <span key={st} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: STATUS_COLOR[st] }}
            />
            <span className="font-mono text-[9px] uppercase tracking-wide text-ink-500">
              {statusLabel(st)}
            </span>
          </span>
        ))}
      </div>

      {/* Selected detail strip */}
      {selected && (
        <div className="absolute bottom-3 right-3 z-20 hidden max-w-[220px] rounded-lg border border-brand-400/30 bg-ink-900/90 px-3 py-2 shadow-glow backdrop-blur sm:block">
          <p className="font-mono text-[9px] uppercase tracking-widest text-brand-300/70">
            Selected Node
          </p>
          <p className="mt-0.5 font-display text-sm font-semibold text-white">{selected.name}</p>
          <p className="font-mono text-[10px] text-ink-500">
            {selected.distanceKm} km · ETA {selected.etaMin} min
          </p>
        </div>
      )}
    </div>
  );
}
