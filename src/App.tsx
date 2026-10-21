import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw, Radar, X, Filter } from 'lucide-react';
import type { Store, StoreCategory, OperationalStatus } from '@/types';
import { STORES, CATEGORIES } from '@/data';
import { usePersistedState } from '@/lib/persist';
import { MapConsole } from '@/components/MapConsole';
import { CardDeck } from '@/components/CardDeck';
import { HealthCard } from '@/components/HealthCard';

interface FilterState {
  query: string;
  category: StoreCategory | 'all';
  status: OperationalStatus | 'all';
  sort: 'rating' | 'distance' | 'eta' | 'fulfillment';
}

const DEFAULT_FILTERS: FilterState = {
  query: '',
  category: 'all',
  status: 'all',
  sort: 'rating',
};

const SORT_LABELS: Record<FilterState['sort'], string> = {
  rating: 'Rating',
  distance: 'Distance',
  eta: 'ETA',
  fulfillment: 'Fulfillment',
};

function App() {
  const [filters, setFilters] = usePersistedState<FilterState>('filters', DEFAULT_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(STORES[0].id);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = STORES.filter((s) => {
      if (filters.category !== 'all' && s.category !== filters.category) return false;
      if (filters.status !== 'all' && s.status !== filters.status) return false;
      if (filters.query.trim()) {
        const q = filters.query.toLowerCase();
        if (
          !s.name.toLowerCase().includes(q) &&
          !s.area.toLowerCase().includes(q) &&
          !s.chain.toLowerCase().includes(q) &&
          !s.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      switch (filters.sort) {
        case 'distance':
          return a.distanceKm - b.distanceKm;
        case 'eta':
          return a.etaMin - b.etaMin;
        case 'fulfillment':
          return b.kpis.fulfillmentRate - a.kpis.fulfillmentRate;
        default:
          return b.rating - a.rating;
      }
    });
    return list;
  }, [filters]);

  const selected = useMemo(
    () => STORES.find((s) => s.id === selectedId) ?? filtered[0] ?? null,
    [selectedId, filtered],
  );

  const activeFilterCount =
    (filters.category !== 'all' ? 1 : 0) +
    (filters.status !== 'all' ? 1 : 0) +
    (filters.sort !== 'rating' ? 1 : 0);

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <div className="flex min-h-screen flex-col bg-ink-950 text-ink-500">
      {/* Top nav */}
      <header className="sticky top-0 z-30 border-b border-ink-700/50 bg-ink-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-400/30 bg-brand-500/10 shadow-glow">
              <Radar className="h-5 w-5 text-brand-300" />
            </div>
            <div className="leading-none">
              <h1 className="font-display text-base font-bold tracking-tight text-white">
                Geo<span className="text-brand-400">Bridge</span>
              </h1>
              <p className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-ink-500 sm:block">
                Omnichannel Logistics Console
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters({ ...filters, query: e.target.value })}
              placeholder="Search stores, areas, chains…"
              className="w-full rounded-xl border border-ink-700/60 bg-ink-900/60 py-2 pl-9 pr-9 text-sm text-white placeholder:text-ink-500 focus:border-brand-400/40 focus:outline-none focus:ring-1 focus:ring-brand-400/30"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => setFilters({ ...filters, query: '' })}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-500 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`relative flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${
                showFilters || activeFilterCount > 0
                  ? 'border-brand-400/30 bg-brand-500/10 text-brand-300'
                  : 'border-ink-700/60 bg-ink-900/60 text-ink-500 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-400 text-[10px] font-bold text-ink-950">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filter drawer */}
        {showFilters && (
          <div className="border-t border-ink-700/50 bg-ink-950/95 backdrop-blur">
            <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-4 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-ink-500" />
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-500">Category</span>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value as FilterState['category'] })}
                  className="rounded-lg border border-ink-700/60 bg-ink-900/60 px-2 py-1.5 text-sm text-white focus:border-brand-400/40 focus:outline-none"
                >
                  <option value="all">All</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-500">Status</span>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as FilterState['status'] })}
                  className="rounded-lg border border-ink-700/60 bg-ink-900/60 px-2 py-1.5 text-sm text-white focus:border-brand-400/40 focus:outline-none"
                >
                  <option value="all">All</option>
                  <option value="open">Open</option>
                  <option value="busy">High Demand</option>
                  <option value="closing">Closing Soon</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-500">Sort</span>
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters({ ...filters, sort: e.target.value as FilterState['sort'] })}
                  className="rounded-lg border border-ink-700/60 bg-ink-900/60 px-2 py-1.5 text-sm text-white focus:border-brand-400/40 focus:outline-none"
                >
                  {(Object.keys(SORT_LABELS) as FilterState['sort'][]).map((k) => (
                    <option key={k} value={k}>{SORT_LABELS[k]}</option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto flex items-center gap-1.5 rounded-lg border border-ink-700/60 bg-ink-900/60 px-2.5 py-1.5 text-sm text-ink-500 transition-colors hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main split layout */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 p-4 sm:p-6 lg:flex-row">
        {/* Left: Map console */}
        <section className="flex h-[420px] flex-col lg:h-[calc(100vh-7rem)] lg:w-[52%] lg:min-w-[420px]">
          <MapConsole
            stores={filtered}
            selectedId={selected?.id ?? null}
            onSelect={setSelectedId}
            query={filters.query}
          />
        </section>

        {/* Right: Card deck + health card */}
        <section className="flex flex-1 flex-col gap-4 lg:h-[calc(100vh-7rem)]">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-sm font-semibold tracking-wide text-white">
              Operational Health Cards
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-widest text-ink-500">
              {filtered.length} matching
            </span>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-4 overflow-hidden md:grid-cols-2">
            {/* Deck */}
            <div className="overflow-y-auto scrollbar-thin pr-1">
              {filtered.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-ink-700/60 bg-ink-900/40 p-8 text-center">
                  <Search className="mb-2 h-8 w-8 text-ink-600" />
                  <p className="font-display text-sm font-medium text-white">No stores match your filters</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-3 rounded-lg border border-brand-400/30 bg-brand-500/10 px-3 py-1.5 text-sm text-brand-300 hover:bg-brand-500/20"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <CardDeck stores={filtered} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
              )}
            </div>

            {/* Detail card */}
            <div className="overflow-hidden">
              {selected ? (
                <HealthCard store={selected} onClose={() => setSelectedId(null)} />
              ) : (
                <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-ink-700/60 bg-ink-900/40 p-8 text-center text-ink-500">
                  Select a store to view its operational health card.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-700/50 bg-ink-950/80 px-6 py-3">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-500">
          <span>GeoBridge · Prototype · Filters saved locally</span>
          <span className="text-ink-600">v0.1 · Mumbai cluster</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
