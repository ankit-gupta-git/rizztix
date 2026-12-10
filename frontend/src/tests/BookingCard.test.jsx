import { render, screen } from '@testing-library/react';
import BookingCard from '../components/BookingCard';

const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

const baseBooking = {
  id: 'bk-1',
  tickets: 2,
  totalPrice: 100,
  bookedAt: new Date().toISOString(),
  status: 'confirmed',
  event: {
    id: 'evt-1',
    eventCode: 'CON-01',
    name: 'Midnight Synthwave',
    venue: 'Skyline Arena',
    category: 'concert',
    date: futureDate,
    price: 50,
  },
};

describe('BookingCard', () => {
  it('shows enabled Cancel Booking button for confirmed upcoming bookings', () => {
    render(<BookingCard booking={baseBooking} onCancel={() => {}} isCancelling={false} />);
    const cancelBtn = screen.getByRole('button', { name: /cancel booking/i });
    expect(cancelBtn).toBeEnabled();
  });

  it('hides or disables Cancel button when booking is already cancelled', () => {
    render(
      <BookingCard
        booking={{ ...baseBooking, status: 'cancelled' }}
        onCancel={() => {}}
        isCancelling={false}
      />
    );
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('does not allow cancelling after the event has started', () => {
    render(
      <BookingCard
        booking={{ ...baseBooking, event: { ...baseBooking.event, date: pastDate } }}
        onCancel={() => {}}
        isCancelling={false}
      />
    );
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});
