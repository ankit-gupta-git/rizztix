import { render, screen, fireEvent } from '@testing-library/react';
import BookModal from '../components/BookModal';

const sampleEvent = {
  id: 'evt-1',
  eventCode: 'CON-99',
  name: 'Neon Skyline Live',
  venue: 'Main Arena',
  category: 'concert',
  date: new Date(Date.now() + 3 * 86400000).toISOString(),
  price: 45,
  seatsAvailable: 3,
};

describe('BookModal', () => {
  it('updates total price when incrementing/decrementing tickets and submits exact quantity', () => {
    const onConfirm = vi.fn();
    render(
      <BookModal
        event={sampleEvent}
        onClose={() => {}}
        onConfirm={onConfirm}
        isSubmitting={false}
        error=""
      />
    );

    expect(screen.getAllByText('$45.00').length).toBeGreaterThanOrEqual(2);

    const incBtn = screen.getByRole('button', { name: /increase tickets/i });
    fireEvent.click(incBtn);
    expect(screen.getAllByText('$90.00').length).toBeGreaterThanOrEqual(2);

    fireEvent.click(incBtn);
    expect(screen.getAllByText('$135.00').length).toBeGreaterThanOrEqual(2);
    expect(incBtn).toBeDisabled();

    const decBtn = screen.getByRole('button', { name: /decrease tickets/i });
    fireEvent.click(decBtn);

    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith('evt-1', 2);
  });

  it('displays server error message when provided', () => {
    render(
      <BookModal
        event={sampleEvent}
        onClose={() => {}}
        onConfirm={() => {}}
        isSubmitting={false}
        error="Insufficient seats available"
      />
    );

    expect(screen.getByText('Insufficient seats available')).toBeInTheDocument();
  });
});
