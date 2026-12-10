import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ticket, Calendar, BookmarkCheck, ShieldCheck, LogOut, User, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-white/10 text-white border border-white/15 shadow-sm'
        : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#07070b]/85 backdrop-blur-xl shadow-glass'
          : 'border-b border-transparent bg-gradient-to-b from-[#07070b]/90 to-transparent backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-600 to-coral-500 text-white shadow-glow transition-transform duration-300 group-hover:scale-105">
            <Ticket className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-tight text-white leading-tight">
              EventPulse
            </span>
            <span className="mt-1 text-[10px] font-mono uppercase tracking-[0.2em] text-indigo-300/80">
              Live Curated
            </span>
          </div>
        </Link>

        {isAuthenticated ? (
          <>
            <nav className="hidden md:flex items-center gap-1.5">
              <NavLink to="/" end className={navLinkClass}>
                <Calendar className="h-4 w-4 text-indigo-400" />
                <span>Events</span>
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                <BookmarkCheck className="h-4 w-4 text-coral-400" />
                <span>My Bookings</span>
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck className="h-4 w-4 text-violet-400" />
                  <span>Admin</span>
                </NavLink>
              )}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200">
                <User className="h-3.5 w-3.5 text-indigo-400" />
                <span>{user?.name}</span>
                {isAdmin && (
                  <span className="rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-medium text-slate-300 hover:border-white/25 hover:bg-white/10 hover:text-white transition-all"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-gradient-to-r from-indigo-500 via-violet-600 to-coral-500 px-5 py-2 text-sm font-semibold text-white shadow-glow hover:opacity-95 transition-opacity"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>

      {/* Responsive mobile drawer */}
      {isAuthenticated && mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0c0d14]/95 backdrop-blur-xl px-4 py-4 space-y-2">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 mb-3">
            <div className="flex items-center gap-2 text-sm text-white font-medium">
              <User className="h-4 w-4 text-indigo-400" />
              <span>{user?.name}</span>
            </div>
            {isAdmin && (
              <span className="rounded-full bg-violet-500/20 border border-violet-400/30 px-2 py-0.5 text-[10px] font-bold uppercase text-violet-200">
                Admin
              </span>
            )}
          </div>
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <Calendar className="h-4 w-4 text-indigo-400" />
            <span>Events</span>
          </NavLink>
          <NavLink
            to="/bookings"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <BookmarkCheck className="h-4 w-4 text-coral-400" />
            <span>My Bookings</span>
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <ShieldCheck className="h-4 w-4 text-violet-400" />
              <span>Admin</span>
            </NavLink>
          )}
          <button
            onClick={handleLogout}
            type="button"
            className="w-full flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </header>
  );
}
