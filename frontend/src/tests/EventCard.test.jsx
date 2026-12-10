import { render, screen } from '@testing-library/react';
import EventCard from '../components/EventCard';

const baseEvent = {
  id: 'evt-1',
  eventCode: 'CON-01',
  name: 'Midnight Synthwave',
  venue: 'Skyline Arena',
  category: 'concert',
  date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
  price: 50,
  seatsAvailable: 20,
  description: 'Live synthwave showcase',
};

describe('EventCard', () => {
  it('enables the Book button for upcoming events with available seats', () => {
    render(<EventCard event={baseEvent} onBook={() => {}} />);
    const bookBtn = screen.getByRole('button', { name: /book tickets/i });
    expect(bookBtn).toBeEnabled();
  });

  it('disables the Book button when the event is sold out', () => {
    render(<EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBook={() => {}} />);
    const bookBtn = screen.getByRole('button', { name: /sold out/i });
    expect(bookBtn).toBeDisabled();
  });

  it('disables the Book button when the event has already started', () => {
    const pastDate = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    render(<EventCard event={{ ...baseEvent, date: pastDate }} onBook={() => {}} />);
    const bookBtn = screen.getByRole('button', { name: /event started/i });
    expect(bookBtn).toBeDisabled();
  });
});
