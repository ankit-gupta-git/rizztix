import { Suspense, lazy, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Calendar,
  Sparkles,
  ArrowRight,
  MapPin,
  Ticket,
  Music,
  Cpu,
  Trophy,
  Theater,
  Wrench,
  Compass,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { CATEGORY_META, getEventVisual } from '../utils/eventVisuals';
import EventCard from '../components/EventCard';
import SearchFilters from '../components/SearchFilters';
import BookModal from '../components/BookModal';

const HeroCanvas3D = lazy(() => import('../components/HeroCanvas3D'));

gsap.registerPlugin(ScrollTrigger);

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const CATEGORY_ICONS = {
  concert: Music,
  conference: Cpu,
  sports: Trophy,
  theatre: Theater,
  workshop: Wrench,
  other: Compass,
};

export default function EventsDashboard() {
  const navigate = useNavigate();
  const { notify } = useToast();
  const pageRef = useRef(null);

  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [isBooking, setIsBooking] = useState(false);

  const fetchUpcomingEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/events');
      setEvents(res.data.events || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load upcoming events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUpcomingEvents();
  }, [fetchUpcomingEvents]);

  // GSAP Hero Entrance
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // GSAP ScrollTrigger staggered reveal for event cards
  useEffect(() => {
    if (loading || events.length === 0) return undefined;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.event-card',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [loading, events]);

  const executeSearch = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(activeFilters).forEach(([key, val]) => {
        if (String(val).trim() !== '') {
          params[key] = val;
        }
      });
      const res =
        Object.keys(params).length > 0
          ? await api.get('/events/search', { params })
          : await api.get('/events');
      setEvents(res.data.events || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Search failed'));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    executeSearch(filters);
  };

  const handleCategoryPick = (categoryKey) => {
    const nextFilters = { ...filters, category: categoryKey };
    setFilters(nextFilters);
    executeSearch(nextFilters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchUpcomingEvents();
  };

  const handleConfirmBooking = async (eventId, tickets) => {
    setIsBooking(true);
    setBookingError('');
    try {
      const res = await api.post(`/events/${eventId}/book`, { tickets });
      const updatedEvent = res.data.event;
      setEvents((prev) =>
        prev.map((ev) =>
          (ev.id || ev._id) === (updatedEvent.id || updatedEvent._id) ? updatedEvent : ev
        )
      );
      notify(
        `Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for "${updatedEvent.name}"!`
      );
      setSelectedEvent(null);
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not complete booking');
      setBookingError(msg);
      notify(msg, 'error');
    } finally {
      setIsBooking(false);
    }
  };

  const handleInspectEvent = (event) => {
    navigate(`/events/${event.id || event._id}`, { state: { event } });
  };

  const totalSeatsLeft = events.reduce((sum, ev) => sum + (ev.seatsAvailable || 0), 0);
  const hasActiveFilters = Object.values(filters).some((v) => String(v || '').trim() !== '');

  // Featured spotlight event (soonest available event)
  const featuredEvent = useMemo(
    () => events.find((ev) => ev.seatsAvailable > 0 && new Date(ev.date) > new Date()) || events[0],
    [events]
  );

  const dynamicCategories = useMemo(() => {
    const base = ['concert', 'conference', 'sports', 'theatre', 'workshop'];
    const fromEvents = events.map((e) => String(e.category || '').toLowerCase()).filter(Boolean);
    return Array.from(new Set([...base, ...fromEvents]));
  }, [events]);

  return (
    <div ref={pageRef} className="relative overflow-hidden">
      {/* Cinematic Hero with 3D Centerpiece */}
      <section className="relative min-h-[500px] flex items-center border-b border-white/[0.06] bg-radial-spotlight overflow-hidden">
        {/* Subtle ambient gradient mesh */}
        <div className="pointer-events-none absolute -top-24 left-10 h-80 w-80 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-16 h-72 w-72 rounded-full bg-coral-500/15 blur-[120px]" />

        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] backdrop-blur-md px-4 py-1.5 text-xs font-mono uppercase tracking-[0.18em] text-indigo-200">
                <Sparkles className="h-3.5 w-3.5 text-coral-400" />
                Curated Live Entertainment Marketplace
              </div>

              <h1 className="hero-stagger font-display text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.06] text-white">
                Find Your Next{' '}
                <span className="text-gradient-luxury">Unforgettable Experience.</span>
              </h1>

              <p className="hero-stagger text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                From sold-out synthwave arenas and flagship tech summits to intimate theatre
                premieres. Real-time seat inventory with instant digital QR passes.
              </p>

              <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#discover"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-600 to-coral-500 px-6 py-3.5 text-sm font-semibold text-white shadow-glow hover:opacity-95 active:scale-[0.98] transition-all"
                >
                  Explore Lineup
                  <ArrowRight className="h-4 w-4" />
                </a>

                <div className="flex items-center gap-5 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-md px-5 py-2.5 text-xs">
                  <div>
                    <span className="font-mono text-base font-bold text-white">{events.length}</span>
                    <span className="ml-1.5 text-slate-400">Live Events</span>
                  </div>
                  <div className="h-4 w-px bg-white/15" />
                  <div>
                    <span className="font-mono text-base font-bold text-emerald-400">
                      {totalSeatsLeft}
                    </span>
                    <span className="ml-1.5 text-slate-400">Seats Open</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dedicated 3D Stage */}
            <div className="hidden md:block lg:col-span-5 relative">
              <Suspense fallback={null}>
                <HeroCanvas3D />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      {/* Main Discovery Container */}
      <div id="discover" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-12">
        {/* Search & Filter Command Bar */}
        <SearchFilters
          filters={filters}
          onChange={handleFilterChange}
          onSearch={handleSearch}
          onReset={handleReset}
        />

        {/* Editorial Category Selector */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
              Browse By Vibe & Category
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => handleCategoryPick('')}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                filters.category === ''
                  ? 'border-violet-400/50 bg-violet-500/20 text-white shadow-glow'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              All Experiences
            </button>
            {dynamicCategories.map((cat) => {
              const meta = CATEGORY_META[cat] || { label: cat };
              const Icon = CATEGORY_ICONS[cat] || Compass;
              const isSelected = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryPick(cat)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold capitalize transition-all ${
                    isSelected
                      ? 'border-violet-400/50 bg-violet-500/20 text-white shadow-glow'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-coral-400" />
                  <span>{meta.label || cat}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured Editorial Spotlight (shown when viewing full lineup) */}
        {!loading && !hasActiveFilters && featuredEvent && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-coral-400">
              <Sparkles className="h-3.5 w-3.5" />
              Featured Spotlight
            </div>

            {(() => {
              const visual = getEventVisual(featuredEvent);
              const fDate = new Date(featuredEvent.date);
              const isSoldOut = featuredEvent.seatsAvailable <= 0;
              return (
                <div className="group relative grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-white/10 bg-[#11121c] shadow-glass">
                  <div className="relative h-64 lg:h-auto lg:col-span-7 overflow-hidden">
                    <img
                      src={visual.imageUrl}
                      alt={featuredEvent.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#11121c]/20 to-[#11121c] hidden lg:block" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11121c] to-transparent lg:hidden" />
                  </div>

                  <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-0.5 text-xs font-semibold capitalize ${visual.accent}`}
                        >
                          {featuredEvent.category}
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {featuredEvent.eventCode}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                        {featuredEvent.name}
                      </h3>

                      <p className="text-sm text-slate-400 leading-relaxed">
                        {featuredEvent.description ||
                          'Priority access to our headline upcoming experience.'}
                      </p>

                      <div className="space-y-2 pt-2 text-xs text-slate-300">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-coral-400" />
                          <span>
                            {fDate.toLocaleDateString(undefined, {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}{' '}
                            ·{' '}
                            {fDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-violet-400" />
                          <span>{featuredEvent.venue}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                      <div>
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                          Starting From
                        </span>
                        <span className="font-mono text-2xl font-extrabold text-white">
                          ${Number(featuredEvent.price).toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleInspectEvent(featuredEvent)}
                          className="rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          disabled={isSoldOut}
                          onClick={() => {
                            setBookingError('');
                            setSelectedEvent(featuredEvent);
                          }}
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-600 to-coral-500 px-5 py-2.5 text-xs font-semibold text-white shadow-glow hover:opacity-95 disabled:opacity-40"
                        >
                          <Ticket className="h-3.5 w-3.5" />
                          {isSoldOut ? 'Sold Out' : 'Get Passes'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </section>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Upcoming Events Grid */}
        <section className="space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
                {hasActiveFilters ? 'Filtered Results' : 'Upcoming Lineup'}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                {hasActiveFilters ? `Matching Events (${events.length})` : 'Trending & Upcoming'}
              </h2>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-[410px] animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="glass-panel rounded-3xl py-20 text-center space-y-3">
              <Calendar className="mx-auto h-11 w-11 text-slate-500" />
              <h3 className="font-display text-xl font-bold text-white">
                No upcoming events found
              </h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Try clearing your search filters or exploring a different category.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard
                  key={event.id || event._id}
                  event={event}
                  onInspect={handleInspectEvent}
                  onBook={(ev) => {
                    setBookingError('');
                    setSelectedEvent(ev);
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <BookModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onConfirm={handleConfirmBooking}
        isSubmitting={isBooking}
        error={bookingError}
      />
    </div>
  );
}
