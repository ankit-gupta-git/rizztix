import { Calendar, MapPin, Ticket, XCircle, CheckCircle2, Clock } from 'lucide-react';

export default function BookingCard({ booking, onCancel, isCancelling }) {
  const event = booking.event || {};
  const eventDate = event.date ? new Date(event.date) : null;
  const hasStarted = eventDate ? eventDate <= new Date() : true;
  const isConfirmed = booking.status === 'confirmed';
  const canCancel = isConfirmed && !hasStarted;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
              isConfirmed
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 text-slate-600 border border-slate-200'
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
            <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
          )}
          <span className="text-xs text-slate-400">
            Booked {new Date(booking.bookedAt).toLocaleString()}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900">{event.name || 'Event Unavailable'}</h3>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
          {eventDate && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-indigo-500" />
              {eventDate.toLocaleDateString()} ·{' '}
              {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          {event.venue && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-indigo-500" />
              {event.venue}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
            <Ticket className="h-4 w-4 text-indigo-500" />
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
          </span>
        </div>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
        <div className="text-right">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">Total Paid</span>
          <span className="text-xl font-extrabold text-slate-900">
            ${Number(booking.totalPrice).toFixed(2)}
          </span>
        </div>

        {canCancel ? (
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => onCancel(booking.id || booking._id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition-colors"
          >
            <XCircle className="h-4 w-4" />
            {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
          </button>
        ) : isConfirmed && hasStarted ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            Event already started
          </span>
        ) : null}
      </div>
    </div>
  );
}
