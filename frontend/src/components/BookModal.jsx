import { useState } from 'react';
import { X, Ticket, Minus, Plus } from 'lucide-react';

export default function BookModal({ event, onClose, onConfirm, isSubmitting, error }) {
  const [tickets, setTickets] = useState(1);

  if (!event) return null;

  const maxTickets = event.seatsAvailable;
  const totalPrice = (Number(event.price) * tickets).toFixed(2);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(event.id || event._id, tickets);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-semibold text-indigo-600">
              {event.eventCode}
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">{event.name}</h2>
            <p className="text-sm text-slate-500 mt-1">{event.venue}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block">Ticket Price</span>
              <span className="text-lg font-bold text-slate-900">
                ${Number(event.price).toFixed(2)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-medium text-slate-500 block">Seats Available</span>
              <span className="text-lg font-bold text-emerald-600">{maxTickets}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Number of Tickets
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                disabled={tickets <= 1}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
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
                className="w-24 rounded-xl border border-slate-200 py-2 text-center text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setTickets((t) => Math.min(maxTickets, t + 1))}
                disabled={tickets >= maxTickets}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm font-medium text-slate-600">Total Amount</span>
            <span className="text-2xl font-extrabold text-indigo-600">${totalPrice}</span>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              <Ticket className="h-4 w-4" />
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
