import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, PlusCircle } from 'lucide-react';

export default function AddSeatsModal({ event, onClose, onAddSeats, isSubmitting, error }) {
  const [seats, setSeats] = useState(25);

  if (!event) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddSeats(event.id || event._id, parseInt(seats, 10));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#11121c] p-6 shadow-glass"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Add Seats</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          {event.name} (<span className="font-mono text-indigo-300">{event.eventCode}</span>) ·
          Currently <strong className="text-white">{event.seatsAvailable}</strong> seats open
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-slate-400 mb-2">
              Seats to Add
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 font-mono text-base font-bold text-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-full border border-white/10 bg-white/[0.04] py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              {isSubmitting ? 'Adding...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
