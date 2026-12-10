import { useEffect, useState, useCallback, useMemo } from 'react';
import { Plus, Edit3, Trash2, Users, ShieldCheck } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import EventFormModal from '../components/EventFormModal';
import AddSeatsModal from '../components/AddSeatsModal';

export default function AdminDashboard() {
  const { notify } = useToast();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [seatsEvent, setSeatsEvent] = useState(null);
  const [seatsError, setSeatsError] = useState('');
  const [isAddingSeats, setIsAddingSeats] = useState(false);

  const loadAllEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/events?includePast=true');
      setEvents(res.data.events || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllEvents();
  }, [loadAllEvents]);

  const handleSaveEvent = async (payload) => {
    setIsSaving(true);
    setFormError('');
    try {
      if (editingEvent) {
        const id = editingEvent.id || editingEvent._id;
        const res = await api.put(`/events/${id}`, payload);
        setEvents((prev) => prev.map((ev) => ((ev.id || ev._id) === id ? res.data.event : ev)));
        notify(`Updated event "${res.data.event.name}"`);
      } else {
        const res = await api.post('/events', payload);
        setEvents((prev) => [...prev, res.data.event]);
        notify(`Created event "${res.data.event.name}"`);
      }
      setFormModalOpen(false);
      setEditingEvent(null);
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not save event');
      setFormError(msg);
      notify(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async (event) => {
    const id = event.id || event._id;
    try {
      await api.delete(`/events/${id}`);
      setEvents((prev) => prev.filter((ev) => (ev.id || ev._id) !== id));
      notify(`Deleted event "${event.name}"`);
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not delete event');
      setError(msg);
      notify(msg, 'error');
    }
  };

  const handleAddSeats = async (eventId, seats) => {
    setIsAddingSeats(true);
    setSeatsError('');
    try {
      const res = await api.post(`/events/${eventId}/add-seats`, { seats });
      const updated = res.data.event;
      setEvents((prev) => prev.map((ev) => ((ev.id || ev._id) === eventId ? updated : ev)));
      setSeatsEvent(null);
      notify(`Added ${seats} seats to "${updated.name}"`);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to add seats');
      setSeatsError(msg);
      notify(msg, 'error');
    } finally {
      setIsAddingSeats(false);
    }
  };

  const kpis = useMemo(() => {
    const now = new Date();
    const upcoming = events.filter((e) => new Date(e.date) > now).length;
    const totalSeats = events.reduce((sum, e) => sum + (e.seatsAvailable || 0), 0);
    const soldOut = events.filter((e) => e.seatsAvailable === 0).length;
    return { total: events.length, upcoming, totalSeats, soldOut };
  }, [events]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-violet-300 mb-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-coral-400" />
            Organizer Command Center
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Admin Event Console
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Create events, update schedules or pricing, replenish seats, and manage inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEvent(null);
            setFormError('');
            setFormModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-600 to-coral-500 px-5 py-3 text-sm font-semibold text-white shadow-glow hover:opacity-95 active:scale-[0.98] transition-all"
        >
          <Plus className="h-4 w-4" />
          Add New Event
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Total Events
          </span>
          <div className="font-mono text-3xl font-extrabold text-white mt-1">{kpis.total}</div>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Upcoming Active
          </span>
          <div className="font-mono text-3xl font-extrabold text-indigo-300 mt-1">
            {kpis.upcoming}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Total Seats Open
          </span>
          <div className="font-mono text-3xl font-extrabold text-emerald-400 mt-1">
            {kpis.totalSeats}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Sold Out Shows
          </span>
          <div className="font-mono text-3xl font-extrabold text-coral-400 mt-1">
            {kpis.soldOut}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#11121c] shadow-glass">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/[0.08] text-left text-sm">
            <thead className="bg-white/[0.03] font-mono text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Code</th>
                <th className="px-5 py-4">Event</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Date & Time</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Seats</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    Loading events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    No events found. Click &quot;Add New Event&quot; to get started.
                  </td>
                </tr>
              ) : (
                events.map((event) => {
                  const id = event.id || event._id;
                  const isPast = new Date(event.date) <= new Date();
                  return (
                    <tr key={id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-indigo-300">
                        {event.eventCode}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">{event.name}</div>
                        <div className="text-xs text-slate-400">{event.venue}</div>
                      </td>
                      <td className="px-5 py-4 capitalize text-slate-300">{event.category}</td>
                      <td className="px-5 py-4 text-slate-300 whitespace-nowrap">
                        <div>{new Date(event.date).toLocaleDateString()}</div>
                        <div className="text-xs text-slate-500 font-mono">
                          {new Date(event.date).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                          {isPast && ' · Past'}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono font-semibold text-white">
                        ${Number(event.price).toFixed(2)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                            event.seatsAvailable === 0
                              ? 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                              : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          {event.seatsAvailable}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSeatsError('');
                              setSeatsEvent(event);
                            }}
                            title="Add Seats"
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                          >
                            <Users className="h-3.5 w-3.5" />
                            +Seats
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(event);
                              setFormError('');
                              setFormModalOpen(true);
                            }}
                            title="Edit Event"
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(event)}
                            title="Delete Event"
                            className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formModalOpen && (
        <EventFormModal
          initialEvent={editingEvent}
          onClose={() => {
            setFormModalOpen(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
          isSubmitting={isSaving}
          error={formError}
        />
      )}

      <AddSeatsModal
        event={seatsEvent}
        onClose={() => setSeatsEvent(null)}
        onAddSeats={handleAddSeats}
        isSubmitting={isAddingSeats}
        error={seatsError}
      />
    </div>
  );
}
