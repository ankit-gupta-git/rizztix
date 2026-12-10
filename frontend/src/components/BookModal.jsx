import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ticket, Minus, Plus, ShieldCheck, Calendar, MapPin } from 'lucide-react';
import { getEventVisual } from '../utils/eventVisuals';

export default function BookModal({ event, onClose, onConfirm, isSubmitting, error }) {
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    setTickets(1);
  }, [event]);

  if (!event) return null;

  const maxTickets = event.seatsAvailable;
  const totalPrice = (Number(event.price) * tickets).toFixed(2);
  const visual = getEventVisual(event);
  const eventDate = new Date(event.date);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(event.id || event._id, tickets);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.22 }}
          className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#11121c] shadow-glass"
        >
          {/* Editorial Event Banner */}
          <div className="relative h-36 w-full overflow-hidden">
            <img
              src={visual.imageUrl}
              alt={event.name}
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#11121c] via-[#11121c]/60 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking modal"
              className="absolute top-3.5 right-3.5 rounded-full border border-white/15 bg-black/50 backdrop-blur-md p-2 text-slate-200 hover:bg-white hover:text-black transition-all"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="absolute bottom-3.5 left-6 right-6">
              <span className="font-mono text-[11px] uppercase tracking-widest text-coral-400">
                {event.eventCode} · Instant Digital Pass
              </span>
              <h2 className="font-display text-2xl font-bold text-white leading-snug pb-0.5 truncate">
                {event.name}
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-violet-400" />
                {eventDate.toLocaleDateString()} ·{' '}
                {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-violet-400" />
                {event.venue}
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 block">
                  Price Per Pass
                </span>
                <span className="font-mono text-xl font-bold text-white">
                  ${Number(event.price).toFixed(2)}
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 block">
                  Seats Available
                </span>
                <span className="font-mono text-xl font-bold text-emerald-400">{maxTickets}</span>
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-slate-400 mb-2.5">
                Select Quantity
              </label>
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-2">
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  disabled={tickets <= 1}
                  aria-label="Decrease tickets"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white hover:bg-white/10 disabled:opacity-35 transition-all"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={maxTickets}
                  step={1}
                  value={tickets}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val)) {
                      setTickets(Math.min(maxTickets, Math.max(1, val)));
                    }
                  }}
                  className="w-24 bg-transparent text-center font-mono text-xl font-bold text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.min(maxTickets, t + 1))}
                  disabled={tickets >= maxTickets}
                  aria-label="Increase tickets"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white hover:bg-white/10 disabled:opacity-35 transition-all"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Price Breakdown Summary */}
            <div className="space-y-2 rounded-2xl border border-white/10 bg-[#0b0c13] p-4 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>
                  {tickets} × General Admission (${Number(event.price).toFixed(2)})
                </span>
                <span className="font-mono text-slate-200">${totalPrice}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Booking & Digital Pass Fee</span>
                <span className="font-mono text-emerald-400">Included</span>
              </div>
              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between">
                <span className="font-semibold text-white">Total Due</span>
                <span className="font-mono text-2xl font-extrabold text-gradient-luxury">
                  ${totalPrice}
                </span>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-white/10 bg-white/[0.04] py-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-[1.5] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-600 to-coral-500 py-3 text-sm font-semibold text-white shadow-glow hover:opacity-95 active:scale-[0.98] disabled:opacity-50 transition-all"
              >
                <Ticket className="h-4 w-4" />
                {isSubmitting ? 'Reserving...' : 'Confirm Booking'}
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Atomic seat reservation · Cancel anytime before event start
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
