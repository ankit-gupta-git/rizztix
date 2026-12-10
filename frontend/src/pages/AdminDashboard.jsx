import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit3, Trash2, Users, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import EventFormModal from '../components/EventFormModal';
import AddSeatsModal from '../components/AddSeatsModal';

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bannerMsg, setBannerMsg] = useState('');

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

  const showSuccess = (msg) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(''), 5000);
  };

  const handleSaveEvent = async (payload) => {
    setIsSaving(true);
    setFormError('');
    try {
      if (editingEvent) {
        const id = editingEvent.id || editingEvent._id;
        const res = await api.put(`/events/${id}`, payload);
        setEvents((prev) => prev.map((ev) => ((ev.id || ev._id) === id ? res.data.event : ev)));
        showSuccess(`Updated event "${res.data.event.name}"`);
      } else {
        const res = await api.post('/events', payload);
        setEvents((prev) => [...prev, res.data.event]);
        showSuccess(`Created event "${res.data.event.name}"`);
      }
      setFormModalOpen(false);
      setEditingEvent(null);
    } catch (err) {
      setFormError(getErrorMessage(err, 'Could not save event'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async (event) => {
    const id = event.id || event._id;
    try {
      await api.delete(`/events/${id}`);
      setEvents((prev) => prev.filter((ev) => (ev.id || ev._id) !== id));
      showSuccess(`Deleted event "${event.name}"`);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete event'));
    }
  };

  const handleAddSeats = async (eventId, seats) => {
    setIsAddingSeats(true);
    setSeatsError('');
    try {
      const res = await api.post(`/events/${eventId}/add-seats`, { seats });
      const updated = res.data.event;
      setEvents((prev) =>
        prev.map((ev) => ((ev.id || ev._id) === eventId ? updated : ev))
      );
      setSeatsEvent(null);
      showSuccess(`Added ${seats} seats to "${updated.name}"`);
    } catch (err) {
      setSeatsError(getErrorMessage(err, 'Failed to add seats'));
    } finally {
      setIsAddingSeats(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Event Console</h1>
          <p className="mt-1 text-sm text-slate-500">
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
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add New Event
        </button>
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

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Code</th>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Date & Time</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Seats</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                    Loading events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                    No events found. Click &quot;Add New Event&quot; to get started.
                  </td>
                </tr>
              ) : (
                events.map((event) => {
                  const id = event.id || event._id;
                  const isPast = new Date(event.date) <= new Date();
                  return (
                    <tr key={id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-indigo-600">
                        {event.eventCode}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{event.name}</div>
                        <div className="text-xs text-slate-500">{event.venue}</div>
                      </td>
                      <td className="px-5 py-4 capitalize text-slate-600">{event.category}</td>
                      <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                        <div>{new Date(event.date).toLocaleDateString()}</div>
                        <div className="text-xs text-slate-400">
                          {new Date(event.date).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                          {isPast && ' · Past'}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        ${Number(event.price).toFixed(2)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            event.seatsAvailable === 0
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {event.seatsAvailable}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSeatsError('');
                              setSeatsEvent(event);
                            }}
                            title="Add Seats"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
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
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(event)}
                            title="Delete Event"
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
