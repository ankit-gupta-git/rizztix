import { Calendar, MapPin, Users, Ticket, ArrowUpRight } from 'lucide-react';
import { getEventVisual } from '../utils/eventVisuals';

export default function EventCard({ event, onBook, onInspect }) {
  const eventDate = new Date(event.date);
  const hasStarted = eventDate <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut;

  const visual = getEventVisual(event);
  const monthShort = eventDate.toLocaleDateString(undefined, { month: 'short' }).toUpperCase();
  const dayNum = eventDate.getDate();

  const seatsLabel = isSoldOut
    ? 'Sold out'
    : event.seatsAvailable <= 10
    ? `Only ${event.seatsAvailable} left`
    : `${event.seatsAvailable} seats left`;

  const seatsBadgeClass = isSoldOut
    ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
    : event.seatsAvailable <= 10
    ? 'bg-amber-500/20 text-amber-200 border-amber-500/30'
    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25';

  const buttonLabel = hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets';

  return (
    <article className="event-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11121c] shadow-glass transition-all duration-300 hover:-translate-y-1 hover:border-fuchsia-500/40">
      {/* Immersive Event Cover */}
      <div className="relative h-52 w-full overflow-hidden bg-[#181a28]">
        <img
          src={visual.imageUrl}
          alt={event.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#11121c] via-[#11121c]/25 to-black/30" />

        {/* Crisp White Calendar Badge (Reference UI style) */}
        <div className="absolute top-3.5 left-3.5 flex flex-col items-center justify-center rounded-xl bg-white px-2.5 py-1.5 text-center shadow-md min-w-[44px]">
          <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-fuchsia-600 leading-none">
            {monthShort}
          </span>
          <span className="font-display text-lg font-extrabold text-slate-950 leading-tight">
            {dayNum}
          </span>
        </div>

        <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
          <span className="rounded-full border border-white/15 bg-black/55 backdrop-blur-md px-2.5 py-1 font-mono text-[11px] text-slate-200">
            {event.eventCode}
          </span>
          {onInspect && (
            <button
              type="button"
              onClick={() => onInspect(event)}
              aria-label={`View details for ${event.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 backdrop-blur-md text-white/90 hover:bg-white hover:text-black transition-all"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category pill anchored bottom-left */}
        <div className="absolute bottom-3 left-3.5">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-semibold capitalize backdrop-blur-md ${visual.accent}`}
          >
            {event.category}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 pt-3.5">
        <div>
          <h3
            onClick={onInspect ? () => onInspect(event) : undefined}
            className={`font-display text-lg font-bold text-white leading-snug line-clamp-2 transition-colors group-hover:text-fuchsia-300 ${
              onInspect ? 'cursor-pointer' : ''
            }`}
          >
            {event.name}
          </h3>

          {event.description && (
            <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
              {event.description}
            </p>
          )}

          <div className="mt-3.5 space-y-1.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-fuchsia-400 shrink-0" />
              <span>
                {eventDate.toLocaleDateString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}{' '}
                ·{' '}
                {eventDate.toLocaleTimeString(undefined, {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-xl font-bold text-white tracking-tight">
              ${Number(event.price).toFixed(2)}
            </div>
            <div
              className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${seatsBadgeClass}`}
            >
              <Users className="h-3 w-3" />
              {seatsLabel}
            </div>
          </div>

          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onBook(event)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${
              isDisabled
                ? 'cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500'
                : 'bg-gradient-to-r from-fuchsia-500 via-violet-600 to-indigo-500 text-white shadow-glow hover:opacity-95 active:scale-[0.97]'
            }`}
          >
            <Ticket className="h-3.5 w-3.5" />
            {buttonLabel}
          </button>
        </div>
      </div>
    </article>
  );
}
