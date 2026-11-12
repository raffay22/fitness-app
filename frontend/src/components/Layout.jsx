import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  Apple,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppBackground from './AppBackground';
import Button from './Button';

const links = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/workouts', label: 'Train', icon: Dumbbell },
  { to: '/nutrition', label: 'Fuel', icon: Apple },
  { to: '/progress', label: 'Stats', icon: Activity },
];

const navClass = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-orange-500 text-black shadow-[0_10px_24px_rgba(255,106,26,0.35)]'
      : 'bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
  }`;

const mobileNavClass = ({ isActive }) =>
  `flex flex-col items-center justify-center gap-1 rounded-full px-2 py-2 text-[11px] font-semibold transition ${
    isActive ? 'bg-orange-500 text-black' : 'text-zinc-400 hover:text-white'
  }`;

export default function Layout() {
  const { user, logout, isDemo } = useAuth();

  return (
    <div className="app-shell">
      <AppBackground />
      <div className="app-content page-pad-mobile">
        <header className="sticky top-0 z-30 border-b border-white/5 bg-[#07080c]/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-lime-400 text-black shadow-[0_10px_30px_rgba(255,106,26,0.35)]">
                <Sparkles size={20} />
              </div>
              <div>
                <p className="display text-lg font-extrabold tracking-tight text-white">
                  Pulse<span className="text-orange-400">Fit</span>
                </p>
                <p className="text-xs text-zinc-400">Hey, {user?.username || 'Athlete'}</p>
              </div>
            </div>

            <nav className="hidden flex-wrap items-center gap-2 md:flex">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink key={link.to} to={link.to} className={navClass}>
                    <Icon size={16} />
                    {link.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              {isDemo && (
                <span className="hidden rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-semibold text-lime-300 sm:inline">
                  Demo mode
                </span>
              )}
              <Button variant="ghost" onClick={logout} className="!px-3">
                <LogOut size={16} />
                <span className="hidden sm:inline">Log out</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 md:py-8">
          <Outlet />
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Mobile">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink key={link.to} to={link.to} className={mobileNavClass}>
              <Icon size={18} />
              {link.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
