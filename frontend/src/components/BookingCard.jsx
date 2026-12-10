import { Calendar, MapPin, Ticket, XCircle, CheckCircle2, Clock } from 'lucide-react';
import TicketQRCode from './TicketQRCode';
import { getEventVisual } from '../utils/eventVisuals';

export default function BookingCard({ booking, onCancel, isCancelling }) {
  const event = booking.event || {};
  const eventDate = event.date ? new Date(event.date) : null;
  const hasStarted = eventDate ? eventDate <= new Date() : true;
  const isConfirmed = booking.status === 'confirmed';
  const canCancel = isConfirmed && !hasStarted;
  const bookingId = booking.id || booking._id || 'PASS';
  const visual = getEventVisual(event);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border bg-[#11121c] shadow-glass transition-all duration-300 ${
        isConfirmed
          ? 'border-white/15 hover:border-violet-500/40'
          : 'border-white/[0.06] opacity-75'
      }`}
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Left Main Pass Body */}
        <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                  isConfirmed
                    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                {isConfirmed ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                {booking.status}
              </span>
              {event.eventCode && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-indigo-300">
                  {event.eventCode}
                </span>
              )}
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              Booked {new Date(booking.bookedAt).toLocaleString()}
            </span>
          </div>

          <div className="flex items-start gap-4">
            <img
              src={visual.imageUrl}
              alt={event.name || 'Event pass'}
              className="hidden sm:block h-20 w-24 rounded-2xl object-cover border border-white/10 shrink-0"
            />
            <div className="space-y-2 min-w-0">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
                {event.name || 'Event Unavailable'}
              </h3>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-slate-300">
                {eventDate && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-coral-400 shrink-0" />
                    {eventDate.toLocaleDateString()} ·{' '}
                    {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
                {event.venue && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-violet-400 shrink-0" />
                    {event.venue}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
            <div className="flex items-center gap-6">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 block">
                  Admit
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-white text-sm">
                  <Ticket className="h-4 w-4 text-indigo-400" />
                  {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 block">
                  Total Paid
                </span>
                <span className="font-mono text-lg font-extrabold text-white">
                  ${Number(booking.totalPrice).toFixed(2)}
                </span>
              </div>
            </div>

            {canCancel ? (
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => onCancel(bookingId)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 transition-all"
              >
                <XCircle className="h-4 w-4" />
                {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            ) : isConfirmed && hasStarted ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                Event already started
              </span>
            ) : null}
          </div>
        </div>

        {/* Right Digital Pass QR Stub */}
        <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-dashed border-white/15 bg-[#0b0c13] p-5 flex flex-row md:flex-col items-center justify-between md:justify-center gap-3 text-center">
          <TicketQRCode value={`${event.eventCode || 'EP'}-${bookingId}`} size={86} />
          <div className="text-right md:text-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 block">
              Digital Entry Pass
            </span>
            <span className="font-mono text-xs text-slate-300 mt-0.5 block">
              #{String(bookingId).slice(-8).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
