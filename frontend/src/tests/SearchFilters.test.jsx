import { render, screen, fireEvent } from '@testing-library/react';
import SearchFilters from '../components/SearchFilters';

describe('SearchFilters', () => {
  it('calls onChange and onSearch when user types and submits', () => {
    const onChange = vi.fn();
    const onSearch = vi.fn();
    const onReset = vi.fn();

    render(
      <SearchFilters
        filters={{
          name: '',
          venue: '',
          category: '',
          startDate: '',
          endDate: '',
          minPrice: '',
          maxPrice: '',
        }}
        onChange={onChange}
        onSearch={onSearch}
        onReset={onReset}
      />
    );

    const nameInput = screen.getByPlaceholderText(/search by event name/i);
    fireEvent.change(nameInput, { target: { value: 'Synthwave' } });
    expect(onChange).toHaveBeenCalledWith('name', 'Synthwave');

    const submitBtn = screen.getByRole('button', { name: /search/i });
    fireEvent.click(submitBtn);
    expect(onSearch).toHaveBeenCalledTimes(1);
  });
});
