import { Calendar, MapPin, Tag, Users, Ticket } from 'lucide-react';

const CATEGORY_STYLES = {
  concert: 'bg-purple-50 text-purple-700 border-purple-200',
  conference: 'bg-blue-50 text-blue-700 border-blue-200',
  sports: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  theatre: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function EventCard({ event, onBook }) {
  const eventDate = new Date(event.date);
  const hasStarted = eventDate <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut;

  const badgeStyle =
    CATEGORY_STYLES[event.category?.toLowerCase()] || 'bg-slate-100 text-slate-700 border-slate-200';

  const seatsStatusColor = isSoldOut
    ? 'text-rose-600 bg-rose-50'
    : event.seatsAvailable <= 10
    ? 'text-amber-700 bg-amber-50'
    : 'text-emerald-700 bg-emerald-50';

  const buttonLabel = hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets';

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}
          >
            <Tag className="h-3 w-3" />
            {event.category}
          </span>
          <span className="font-mono text-xs font-medium text-slate-400">{event.eventCode}</span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
          {event.name}
        </h3>

        {event.description && (
          <p className="mt-1.5 text-sm text-slate-500 line-clamp-2">{event.description}</p>
        )}

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-500 shrink-0" />
            <span>
              {eventDate.toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}{' '}
              ·{' '}
              {eventDate.toLocaleTimeString(undefined, {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-indigo-500 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <div className="text-2xl font-extrabold text-slate-900">
            ${Number(event.price).toFixed(2)}
          </div>
          <div
            className={`mt-1 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${seatsStatusColor}`}
          >
            <Users className="h-3 w-3" />
            {isSoldOut ? '0 seats left' : `${event.seatsAvailable} seats left`}
          </div>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            isDisabled
              ? 'cursor-not-allowed bg-slate-100 text-slate-400'
              : 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:scale-[0.98]'
          }`}
        >
          <Ticket className="h-4 w-4" />
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
