import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

const mockUseAuth = vi.fn();
vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderWithRoutes(requireAdmin = false) {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route path="/login" element={<div>Login View</div>} />
        <Route path="/" element={<div>Home View</div>} />
        <Route
          path="/protected"
          element={
            <ProtectedRoute requireAdmin={requireAdmin}>
              <div>Secret Content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  it('shows loading indicator while auth state is hydrating', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isAdmin: false, loading: true });
    renderWithRoutes();
    expect(screen.getByText(/loading rizztix/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users to /login', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isAdmin: false, loading: false });
    renderWithRoutes();
    expect(screen.getByText('Login View')).toBeInTheDocument();
  });

  it('redirects non-admin users away from admin routes to /', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isAdmin: false, loading: false });
    renderWithRoutes(true);
    expect(screen.getByText('Home View')).toBeInTheDocument();
  });

  it('renders children for authorized admin users', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isAdmin: true, loading: false });
    renderWithRoutes(true);
    expect(screen.getByText('Secret Content')).toBeInTheDocument();
  });
});
