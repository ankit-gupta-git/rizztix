import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookmarkCheck, Ticket, Sparkles, User, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BookingCard from '../components/BookingCard';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [bookings, setBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/bookings/me');
      setBookings(res.data.bookings || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your bookings'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setError('');
    try {
      const res = await api.post(`/bookings/${bookingId}/cancel`);
      const updatedBooking = res.data.booking;
      setBookings((prev) =>
        prev.map((b) =>
          (b.id || b._id) === (updatedBooking.id || updatedBooking._id) ? updatedBooking : b
        )
      );
      notify('Booking cancelled and seats returned to event availability.');
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to cancel booking');
      setError(msg);
      notify(msg, 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const cancelled = bookings.filter((b) => b.status === 'cancelled');
    const totalPasses = confirmed.reduce((sum, b) => sum + (b.tickets || 0), 0);
    return {
      confirmedCount: confirmed.length,
      cancelledCount: cancelled.length,
      totalPasses,
    };
  }, [bookings]);

  const filteredBookings = bookings.filter((b) =>
    filterStatus === 'all' ? true : b.status === filterStatus
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Luxury Wallet Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-indigo-300">
            <Sparkles className="h-3.5 w-3.5 text-coral-400" />
            Digital Ticket Wallet
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            My Passes & Bookings
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
            <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
              <User className="h-3.5 w-3.5 text-violet-400" />
              {user?.name}
            </span>
            <span>·</span>
            <span className="font-mono">{user?.email}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center">
            <span className="font-mono text-2xl font-bold text-white block">
              {stats.confirmedCount}
            </span>
            <span className="text-[11px] text-slate-400">Active Orders</span>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center">
            <span className="font-mono text-2xl font-bold text-emerald-400 block">
              {stats.totalPasses}
            </span>
            <span className="text-[11px] text-slate-400">Total Passes</span>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center">
            <span className="font-mono text-2xl font-bold text-slate-400 block">
              {stats.cancelledCount}
            </span>
            <span className="text-[11px] text-slate-400">Cancelled</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex rounded-full border border-white/10 bg-[#11121c] p-1 w-fit">
          {['all', 'confirmed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-all ${
                filterStatus === tab
                  ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-white transition-colors"
        >
          <Ticket className="h-3.5 w-3.5" />
          Browse More Events
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="glass-panel rounded-3xl py-20 text-center space-y-3">
          <BookmarkCheck className="mx-auto h-11 w-11 text-slate-500" />
          <h3 className="font-display text-xl font-bold text-white">No passes here yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Head over to the Events page to reserve seats and unlock your digital QR entry passes.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-600 to-coral-500 px-5 py-2.5 text-xs font-semibold text-white shadow-glow mt-2"
          >
            Discover Events
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id || booking._id}
              booking={booking}
              onCancel={handleCancel}
              isCancelling={cancellingId === (booking.id || booking._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
