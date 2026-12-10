import { useEffect, useState, useCallback } from 'react';
import { BookmarkCheck, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import BookingCard from '../components/BookingCard';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bannerMsg, setBannerMsg] = useState('');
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
      setBannerMsg('Booking cancelled and seats returned to event availability.');
      setTimeout(() => setBannerMsg(''), 5000);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to cancel booking'));
    } finally {
      setCancellingId(null);
    }
  };

  const filteredBookings = bookings.filter((b) =>
    filterStatus === 'all' ? true : b.status === filterStatus
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-500">
            View your confirmed tickets, receipts, and cancel upcoming bookings if needed.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {['all', 'confirmed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filterStatus === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {bannerMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-white border border-slate-200" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <BookmarkCheck className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">No bookings found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Head over to the Events page to reserve seats for an upcoming show.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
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
