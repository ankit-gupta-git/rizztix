import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Ticket,
  ShieldCheck,
  Sparkles,
  Minus,
  Plus,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { getEventVisual } from '../utils/eventVisuals';
import { useToast } from '../context/ToastContext';
import EventCard from '../components/EventCard';

export default function EventDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [event, setEvent] = useState(location.state?.event || null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(!location.state?.event);
  const [error, setError] = useState('');

  const [tickets, setTickets] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;

    async function loadEventDetails() {
      try {
        const res = await api.get('/events');
        const allUpcoming = res.data.events || [];
        const matched = allUpcoming.find((ev) => (ev.id || ev._id) === id);

        if (active) {
          if (matched) {
            setEvent(matched);
          } else if (!location.state?.event) {
            setError('Event not found or has already passed.');
          }
          setRecommendations(
            allUpcoming.filter((ev) => (ev.id || ev._id) !== id).slice(0, 3)
          );
        }
      } catch (err) {
        if (active && !location.state?.event) {
          setError(getErrorMessage(err, 'Failed to load event details'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEventDetails();
    return () => {
      active = false;
    };
  }, [id, location.state]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!event) return;
    setIsBooking(true);
    setBookingError('');
    try {
      const eventId = event.id || event._id;
      const res = await api.post(`/events/${eventId}/book`, { tickets });
      setEvent(res.data.event);
      notify(
        `Confirmed ${tickets} ${tickets === 1 ? 'pass' : 'passes'} for "${res.data.event.name}"!`
      );
      navigate('/bookings');
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not complete booking');
      setBookingError(msg);
      notify(msg, 'error');
    } finally {
      setIsBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="h-80 animate-pulse rounded-3xl bg-white/[0.04] border border-white/10" />
        <div className="h-48 animate-pulse rounded-3xl bg-white/[0.04] border border-white/10" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-white">Experience Not Found</h1>
        <p className="text-slate-400">{error || 'This event may have ended or been removed.'}</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/20"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discovery
        </button>
      </div>
    );
  }

  const visual = getEventVisual(event);
  const eventDate = new Date(event.date);
  const hasStarted = eventDate <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut;
  const totalPrice = (Number(event.price) * tickets).toFixed(2);

  return (
    <div className="pb-12">
      {/* Immersive Cover Banner */}
      <div className="relative h-[42vh] min-h-[340px] max-h-[480px] w-full overflow-hidden">
        <img
          src={visual.imageUrl}
          alt={event.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07070b] via-[#07070b]/60 to-black/40" />

        <div className="absolute inset-x-0 top-6 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 backdrop-blur-md px-4 py-2 text-xs font-medium text-white hover:bg-white hover:text-black transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            All Events
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-8 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize backdrop-blur-md ${visual.accent}`}
            >
              {event.category}
            </span>
            <span className="rounded-full border border-white/15 bg-black/55 backdrop-blur-md px-3 py-1 font-mono text-xs text-slate-200">
              {event.eventCode}
            </span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-snug text-white max-w-4xl"
          >
            {event.name}
          </motion.h1>
        </div>
      </div>

      {/* Main Content + Sticky Booking Panel */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Editorial Details Column */}
          <div className="lg:col-span-7 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-panel rounded-2xl p-5 space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Date & Doors
                </span>
                <div className="flex items-center gap-2.5 text-white font-semibold">
                  <Calendar className="h-4 w-4 text-coral-400 shrink-0" />
                  <span>
                    {eventDate.toLocaleDateString(undefined, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <p className="text-xs text-slate-400 pl-6">
                  Starts at{' '}
                  {eventDate.toLocaleTimeString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Venue & Location
                </span>
                <div className="flex items-center gap-2.5 text-white font-semibold">
                  <MapPin className="h-4 w-4 text-violet-400 shrink-0" />
                  <span>{event.venue}</span>
                </div>
                <p className="text-xs text-slate-400 pl-6">Verified Venue · Digital QR Entry</p>
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-300">
                <Sparkles className="h-3.5 w-3.5 text-coral-400" />
                About This Experience
              </div>
              <p className="text-base text-slate-300 leading-relaxed">
                {event.description ||
                  `Join fellow enthusiasts at ${event.venue} for ${event.name}. Experience premium stage production, seamless digital check-in, and guaranteed seat allocation.`}
              </p>

              <div className="pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Curator</span>
                  <span className="text-white font-medium mt-0.5 block">EventPulse Live</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Entry Method</span>
                  <span className="text-white font-medium mt-0.5 block">Mobile QR Pass</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Cancellation</span>
                  <span className="text-emerald-300 font-medium mt-0.5 block">
                    Flexible Before Start
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Booking Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <form
              onSubmit={handleBook}
              className="glass-panel rounded-3xl p-6 sm:p-7 shadow-glass space-y-5 border border-white/15"
            >
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 block">
                    Ticket Price
                  </span>
                  <span className="font-mono text-3xl font-extrabold text-white">
                    ${Number(event.price).toFixed(2)}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                    isSoldOut
                      ? 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                      : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} seats open`}
                </span>
              </div>

              {!isDisabled && (
                <>
                  <div>
                    <label className="block font-mono text-xs uppercase tracking-wider text-slate-400 mb-2">
                      Number of Passes
                    </label>
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-2">
                      <button
                        type="button"
                        onClick={() => setTickets((t) => Math.max(1, t - 1))}
                        disabled={tickets <= 1}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white hover:bg-white/10 disabled:opacity-35"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-mono text-xl font-bold text-white">{tickets}</span>
                      <button
                        type="button"
                        onClick={() => setTickets((t) => Math.min(event.seatsAvailable, t + 1))}
                        disabled={tickets >= event.seatsAvailable}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white hover:bg-white/10 disabled:opacity-35"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-2xl border border-white/10 bg-[#0b0c13] p-4 text-sm">
                    <div className="flex justify-between text-slate-400">
                      <span>
                        Subtotal ({tickets} {tickets === 1 ? 'pass' : 'passes'})
                      </span>
                      <span className="font-mono text-slate-200">${totalPrice}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Service & QR Pass</span>
                      <span className="font-mono text-emerald-400">$0.00</span>
                    </div>
                    <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                      <span className="font-semibold text-white">Total</span>
                      <span className="font-mono text-2xl font-bold text-gradient-luxury">
                        ${totalPrice}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {bookingError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {bookingError}
                </div>
              )}

              <button
                type="submit"
                disabled={isDisabled || isBooking}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold transition-all ${
                  isDisabled
                    ? 'cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500'
                    : 'bg-gradient-to-r from-indigo-500 via-violet-600 to-coral-500 text-white shadow-glow hover:opacity-95 active:scale-[0.98]'
                }`}
              >
                <Ticket className="h-4 w-4" />
                {hasStarted
                  ? 'Event Started'
                  : isSoldOut
                  ? 'Sold Out'
                  : isBooking
                  ? 'Confirming Reservation...'
                  : `Reserve ${tickets} ${tickets === 1 ? 'Pass' : 'Passes'} · $${totalPrice}`}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Instant confirmation in My Bookings
              </p>
            </form>
          </aside>
        </div>

        {/* Recommended Upcoming Events */}
        {recommendations.length > 0 && (
          <section className="mt-20 space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
                  Keep Exploring
                </span>
                <h2 className="font-display text-2xl font-bold text-white mt-1">
                  More Upcoming Experiences
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recommendations.map((rec) => (
                <EventCard
                  key={rec.id || rec._id}
                  event={rec}
                  onInspect={(ev) => navigate(`/events/${ev.id || ev._id}`, { state: { event: ev } })}
                  onBook={(ev) => navigate(`/events/${ev.id || ev._id}`, { state: { event: ev } })}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
