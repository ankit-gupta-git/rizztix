import { useEffect, useState, useCallback } from 'react';
import { Calendar, Sparkles, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import EventCard from '../components/EventCard';
import SearchFilters from '../components/SearchFilters';
import BookModal from '../components/BookModal';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export default function EventsDashboard() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bannerMsg, setBannerMsg] = useState('');

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [isBooking, setIsBooking] = useState(false);

  const fetchUpcomingEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/events');
      setEvents(res.data.events || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load upcoming events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUpcomingEvents();
  }, [fetchUpcomingEvents]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearch = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(filters).forEach(([key, val]) => {
        if (String(val).trim() !== '') {
          params[key] = val;
        }
      });
      const res =
        Object.keys(params).length > 0
          ? await api.get('/events/search', { params })
          : await api.get('/events');
      setEvents(res.data.events || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Search failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchUpcomingEvents();
  };

  const handleConfirmBooking = async (eventId, tickets) => {
    setIsBooking(true);
    setBookingError('');
    try {
      const res = await api.post(`/events/${eventId}/book`, { tickets });
      const updatedEvent = res.data.event;
      setEvents((prev) =>
        prev.map((ev) => ((ev.id || ev._id) === (updatedEvent.id || updatedEvent._id) ? updatedEvent : ev))
      );
      setBannerMsg(
        `Successfully booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for "${updatedEvent.name}"!`
      );
      setSelectedEvent(null);
      setTimeout(() => setBannerMsg(''), 6000);
    } catch (err) {
      setBookingError(getErrorMessage(err, 'Could not complete booking'));
    } finally {
      setIsBooking(false);
    }
  };

  const totalSeatsLeft = events.reduce((sum, ev) => sum + (ev.seatsAvailable || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 p-6 sm:p-8 text-white shadow-md">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              Upcoming Live Experiences
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Discover & Book Upcoming Events
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-indigo-100 max-w-xl">
              Browse concerts, tech conferences, sports finals, and theatre shows with instant seat
              confirmation.
            </p>
          </div>
          <div className="flex gap-3 sm:gap-4 shrink-0">
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 text-center">
              <span className="text-2xl font-extrabold block">{events.length}</span>
              <span className="text-xs text-indigo-100">Upcoming Events</span>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 text-center">
              <span className="text-2xl font-extrabold block">{totalSeatsLeft}</span>
              <span className="text-xs text-indigo-100">Seats Open</span>
            </div>
          </div>
        </div>
      </div>

      <SearchFilters
        filters={filters}
        onChange={handleFilterChange}
        onSearch={handleSearch}
        onReset={handleReset}
      />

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Calendar className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">No upcoming events found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search criteria or check back later for new events.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard
              key={event.id || event._id}
              event={event}
              onBook={(ev) => {
                setBookingError('');
                setSelectedEvent(ev);
              }}
            />
          ))}
        </div>
      )}

      <BookModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onConfirm={handleConfirmBooking}
        isSubmitting={isBooking}
        error={bookingError}
      />
    </div>
  );
}
