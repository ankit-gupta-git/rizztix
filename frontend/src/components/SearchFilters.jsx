import { Search, SlidersHorizontal, X, MapPin } from 'lucide-react';
import { useState } from 'react';

const CATEGORIES = ['', 'concert', 'conference', 'sports', 'theatre', 'workshop', 'other'];

export default function SearchFilters({ filters, onChange, onSearch, onReset }) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  const hasActiveFilters = Object.values(filters).some((v) => String(v || '').trim() !== '');

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel rounded-3xl p-4 sm:p-5 shadow-glass space-y-4"
    >
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by event name..."
            value={filters.name}
            onChange={(e) => onChange('name', e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
          />
        </div>

        <div className="relative lg:w-52">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Venue or city..."
            value={filters.venue}
            onChange={(e) => onChange('venue', e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
          />
        </div>

        <select
          value={filters.category}
          onChange={(e) => onChange('category', e.target.value)}
          aria-label="Category"
          className="lg:w-48 rounded-2xl border border-white/10 bg-[#131420] px-4 py-3 text-sm text-white capitalize focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
        >
          <option value="">All Categories</option>
          {CATEGORIES.filter(Boolean).map((cat) => (
            <option key={cat} value={cat} className="capitalize bg-[#131420] text-white">
              {cat}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border px-4 py-3 text-sm font-medium transition-all ${
              showAdvanced
                ? 'border-violet-500/40 bg-violet-500/15 text-violet-200'
                : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Range</span>
          </button>

          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-600 to-coral-500 px-6 py-3 text-sm font-semibold text-white shadow-glow hover:opacity-95 active:scale-[0.98] transition-all"
          >
            Search
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              title="Clear filters"
              className="inline-flex items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-all"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-white/10">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              From Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => onChange('startDate', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              To Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => onChange('endDate', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              Min Price ($)
            </label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={filters.minPrice}
              onChange={(e) => onChange('minPrice', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              Max Price ($)
            </label>
            <input
              type="number"
              min="0"
              placeholder="500"
              value={filters.maxPrice}
              onChange={(e) => onChange('maxPrice', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </form>
  );
}
