import { Suspense, lazy, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Calendar,
  Search,
  ArrowRight,
  MapPin,
  Ticket,
  Music,
  Cpu,
  Trophy,
  Theater,
  Wrench,
  Compass,
  Sparkles,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { CATEGORY_META, getEventVisual } from '../utils/eventVisuals';
import EventCard from '../components/EventCard';
import SearchFilters from '../components/SearchFilters';
import BookModal from '../components/BookModal';
import CountdownTimer from '../components/CountdownTimer';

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
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // GSAP staggered reveal for event cards
  useEffect(() => {
    if (loading || events.length === 0) return undefined;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.event-card',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.07,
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

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    executeSearch(filters);
    document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCategoryPick = (categoryKey) => {
    const nextFilters = { ...filters, category: categoryKey };
    setFilters(nextFilters);
    executeSearch(nextFilters);
    document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth' });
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

  // Hero Up-Next event & Secondary Featured Banner event from real backend data
  const heroSpotlight = useMemo(
    () => events.find((ev) => ev.seatsAvailable > 0 && new Date(ev.date) > new Date()) || events[0],
    [events]
  );

  const secondaryBannerEvent = useMemo(() => {
    if (events.length < 2) return null;
    return (
      events.find(
        (ev) =>
          (ev.id || ev._id) !== (heroSpotlight?.id || heroSpotlight?._id) &&
          ev.seatsAvailable > 0
      ) || events[1]
    );
  }, [events, heroSpotlight]);

  const dynamicCategories = useMemo(() => {
    const base = ['concert', 'conference', 'sports', 'theatre', 'workshop'];
    const fromEvents = events.map((e) => String(e.category || '').toLowerCase()).filter(Boolean);
    return Array.from(new Set([...base, ...fromEvents]));
  }, [events]);

  return (
    <div ref={pageRef} className="relative overflow-hidden">
      {/* Reference-Inspired Full-Bleed Editorial Hero */}
      <section className="relative min-h-[600px] flex items-center border-b border-white/[0.06] overflow-hidden">
        {/* Atmospheric Cityscape / Live Stage Backdrop */}
        <img
          src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1800&q=80"
          alt="City nightlife stage lights"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07070b] via-[#07070b]/85 to-[#07070b]/60" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070b] via-transparent to-[#07070b]/70" />

        {/* Subtle 3D Ambient Floating Sculpture Layer */}
        <div className="pointer-events-none hidden lg:block absolute right-0 top-0 bottom-0 w-1/2 opacity-40">
          <Suspense fallback={null}>
            <HeroCanvas3D />
          </Suspense>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 py-14 sm:py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Editorial Headline + Hero Search Pill */}
            <div className="lg:col-span-7 space-y-6">
              <div className="hero-stagger inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-slate-300">
                <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
                Live Music · Summits · Arena Finals
              </div>

              <h1 className="hero-stagger font-display text-4xl sm:text-5xl xl:text-[56px] font-extrabold tracking-[-0.025em] leading-[1.12] text-white">
                Good Events.
                <br />
                Unforgettable Nights.
                <br />
                <span className="text-fuchsia-400">Live Near You.</span>
              </h1>

              <p className="hero-stagger text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Concerts, engineering summits, championship arenas, and curated theatre premieres —
                with real-time seat inventory and instant digital QR passes.
              </p>

              {/* Integrated Hero Search Bar */}
              <form
                onSubmit={handleHeroSearchSubmit}
                className="hero-stagger glass-panel rounded-2xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl shadow-glass"
              >
                <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                  <Search className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="What are you looking for?"
                    value={filters.name}
                    onChange={(e) => handleFilterChange('name', e.target.value)}
                    className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <div className="hidden sm:block h-7 w-px bg-white/10" />
                <div className="sm:w-44 flex items-center gap-2 px-3 py-2">
                  <MapPin className="h-4 w-4 text-fuchsia-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Venue or city"
                    value={filters.venue}
                    onChange={(e) => handleFilterChange('venue', e.target.value)}
                    className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-600 to-indigo-500 px-5 py-3 text-xs font-semibold text-white shadow-glow hover:opacity-95 transition-opacity shrink-0"
                >
                  Find Events
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              <div className="hero-stagger flex items-center gap-5 text-xs text-slate-400 pt-1">
                <span>
                  <strong className="font-mono text-white">{events.length}</strong> upcoming events
                </span>
                <span>·</span>
                <span>
                  <strong className="font-mono text-emerald-400">{totalSeatsLeft}</strong> verified
                  seats open
                </span>
              </div>
            </div>

            {/* Right Up-Next Live Spotlight Card */}
            {heroSpotlight && (
              <div className="hero-stagger lg:col-span-5">
                {(() => {
                  const visual = getEventVisual(heroSpotlight);
                  const sDate = new Date(heroSpotlight.date);
                  const monthShort = sDate
                    .toLocaleDateString(undefined, { month: 'short' })
                    .toUpperCase();
                  const dayNum = sDate.getDate();
                  const isSoldOut = heroSpotlight.seatsAvailable <= 0;

                  return (
                    <div className="ml-auto max-w-md rounded-3xl border border-white/15 bg-[#11121c]/90 backdrop-blur-xl overflow-hidden shadow-glass">
                      <div className="px-5 pt-4 pb-2 flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fuchsia-400 font-semibold">
                          ● Up Next
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {heroSpotlight.eventCode}
                        </span>
                      </div>

                      <div className="relative mx-4 h-40 overflow-hidden rounded-2xl">
                        <img
                          src={visual.imageUrl}
                          alt={heroSpotlight.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 flex flex-col items-center justify-center rounded-xl bg-white px-2.5 py-1 text-center shadow">
                          <span className="font-mono text-[9px] font-bold uppercase text-fuchsia-600 leading-none">
                            {monthShort}
                          </span>
                          <span className="font-display text-base font-extrabold text-slate-950 leading-tight">
                            {dayNum}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-4">
                        <div>
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize ${visual.accent}`}
                          >
                            {heroSpotlight.category}
                          </span>
                          <h2 className="mt-2 font-display text-xl font-bold text-white leading-snug">
                            {heroSpotlight.name}
                          </h2>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                            <MapPin className="h-3.5 w-3.5 text-fuchsia-400 shrink-0" />
                            <span className="truncate">{heroSpotlight.venue}</span>
                          </p>
                        </div>

                        <CountdownTimer targetDate={heroSpotlight.date} compact />

                        <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                          <div>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                              From
                            </span>
                            <span className="font-mono text-xl font-extrabold text-white">
                              ${Number(heroSpotlight.price).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleInspectEvent(heroSpotlight)}
                              className="rounded-xl border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              disabled={isSoldOut}
                              onClick={() => {
                                setBookingError('');
                                setSelectedEvent(heroSpotlight);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-600 to-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-glow hover:opacity-95 disabled:opacity-40"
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
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 space-y-14">
        {/* Explore Events by Category (Reference Tile Grid) */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Explore Events <span className="text-fuchsia-400">by Category</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Handpicked experiences across sound, innovation, sport, and live culture.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCategoryPick('')}
              className="text-xs font-semibold text-slate-300 hover:text-fuchsia-300 transition-colors whitespace-nowrap"
            >
              View all categories →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <button
              type="button"
              onClick={() => handleCategoryPick('')}
              className={`group flex flex-col items-center justify-center gap-2.5 rounded-2xl border p-5 text-center transition-all ${
                filters.category === ''
                  ? 'border-fuchsia-500/50 bg-fuchsia-500/15 text-white shadow-glow'
                  : 'border-white/[0.08] bg-[#11121c] text-slate-300 hover:border-white/25 hover:bg-[#161826]'
              }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-fuchsia-400 group-hover:scale-110 transition-transform">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold">All Experiences</span>
            </button>

            {dynamicCategories.slice(0, 5).map((cat) => {
              const meta = CATEGORY_META[cat] || { label: cat };
              const Icon = CATEGORY_ICONS[cat] || Compass;
              const isSelected = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryPick(cat)}
                  className={`group flex flex-col items-center justify-center gap-2.5 rounded-2xl border p-5 text-center transition-all ${
                    isSelected
                      ? 'border-fuchsia-500/50 bg-fuchsia-500/15 text-white shadow-glow'
                      : 'border-white/[0.08] bg-[#11121c] text-slate-300 hover:border-white/25 hover:bg-[#161826]'
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-fuchsia-400 group-hover:scale-110 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold capitalize">{meta.label || cat}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Search & Advanced Filters Bar */}
        <section id="discover" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {hasActiveFilters ? (
                  <>
                    Filtered <span className="text-fuchsia-400">Results ({events.length})</span>
                  </>
                ) : (
                  <>
                    Happening Soon <span className="text-fuchsia-400">Near You</span>
                  </>
                )}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Filter by name, venue, category, date range, or ticket price.
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-fuchsia-400 hover:text-fuchsia-300 transition-colors"
              >
                Clear active filters
              </button>
            )}
          </div>

          <SearchFilters
            filters={filters}
            onChange={handleFilterChange}
            onSearch={handleSearch}
            onReset={handleReset}
          />

          {error && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-[400px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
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
                  className="mt-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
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

        {/* Wide Editorial Highlight Banner (Reference bottom spotlight) */}
        {!loading && !hasActiveFilters && secondaryBannerEvent && (
          <section>
            {(() => {
              const visual = getEventVisual(secondaryBannerEvent);
              const bDate = new Date(secondaryBannerEvent.date);
              return (
                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#11121c] shadow-glass">
                  <img
                    src={visual.imageUrl}
                    alt={secondaryBannerEvent.name}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b0c14] via-[#0b0c14]/90 to-[#0b0c14]/45" />

                  <div className="relative z-10 p-7 sm:p-10 max-w-2xl space-y-5">
                    <span className="inline-flex items-center rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-fuchsia-300">
                      Featured Highlight
                    </span>

                    <h3 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-snug">
                      {secondaryBannerEvent.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-fuchsia-400" />
                        {bDate.toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                        {secondaryBannerEvent.venue}
                      </span>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed">
                      {secondaryBannerEvent.description ||
                        'Reserve your spot ahead of time with guaranteed digital entry.'}
                    </p>

                    <div className="max-w-xs">
                      <CountdownTimer targetDate={secondaryBannerEvent.date} compact />
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleInspectEvent(secondaryBannerEvent)}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-600 to-indigo-500 px-5 py-3 text-xs font-semibold text-white shadow-glow hover:opacity-95 transition-opacity"
                      >
                        Explore Event
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </section>
        )}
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
