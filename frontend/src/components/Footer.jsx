import { Link } from 'react-router-dom';
import { Ticket, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer className="relative border-t border-white/[0.08] bg-[#060609] mt-20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-600 to-coral-500 text-white">
                <Ticket className="h-4 w-4" />
              </div>
              <span className="font-display text-lg font-bold text-white">EventPulse</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Curated concerts, summits, arena finals, and live theatre experiences with instant
              atomic seat reservation and verified digital entry passes.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link to="/" className="text-slate-300 hover:text-white transition-colors">
                      Discover Events
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/bookings"
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      My Digital Passes
                    </Link>
                  </li>
                  {isAdmin && (
                    <li>
                      <Link
                        to="/admin"
                        className="text-slate-300 hover:text-white transition-colors"
                      >
                        Admin Console
                      </Link>
                    </li>
                  )}
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="text-slate-300 hover:text-white transition-colors">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      Create Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
              Curated Categories
            </h4>
            <div className="flex flex-wrap gap-2">
              {['Concerts', 'Conferences', 'Sports', 'Theatre', 'Workshops'].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-slate-300"
                >
                  {item}
                  <ArrowUpRight className="h-3 w-3 text-slate-500" />
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} EventPulse Live Entertainment Marketplace.</span>
          <span className="font-mono">Atomic Seat Integrity · Instant Digital Passes</span>
        </div>
      </div>
    </footer>
  );
}
