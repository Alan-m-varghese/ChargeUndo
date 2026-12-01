import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  Compass,
  Heart,
  Calendar,
  Car,
  PlusCircle,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Shield,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AppLayout: React.FC = () => {
  const { user, logout, becomeProvider } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    {
      to: '/app/explore',
      label: 'Explore Stations',
      icon: Compass,
    },
    {
      to: '/app/favourites',
      label: 'My Favourites',
      icon: Heart,
    },
    {
      to: '/app/bookings',
      label: 'My Bookings',
      icon: Calendar,
    },
    {
      to: '/app/vehicles',
      label: 'My Vehicles',
      icon: Car,
    },
    {
      to: '/app/list-charger',
      label: 'List Your Charger',
      icon: PlusCircle,
      badge: user?.isProvider ? 'Host' : 'Earn',
    },
    ...(user?.isAdmin
      ? [
          {
            to: '/app/admin',
            label: 'Admin Console',
            icon: Shield,
            badge: 'Admin',
            isAdminItem: true,
          },
        ]
      : []),
    {
      to: '/app/profile',
      label: 'User Profile',
      icon: UserIcon,
    },
  ];

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <div className="min-h-screen bg-[#080A09] text-white flex flex-col md:flex-row selection:bg-[#8CF06B] selection:text-black">
      {/* Mobile Top Header */}
      <header className="md:hidden bg-[#0C0E0D]/90 backdrop-blur-xl border-b border-white/[0.06] px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <Link to="/" className="flex items-center tracking-tight">
          <span className="text-lg font-black text-white tracking-tight uppercase">CHARGE</span>
          <span className="text-lg font-medium text-[#8CF06B] tracking-tight lowercase ml-1">undo</span>
        </Link>

        <div className="flex items-center gap-2">
          {user?.isAdmin && (
            <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25 flex items-center gap-1">
              <Shield className="w-2.5 h-2.5" />
              <span>Admin</span>
            </span>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-zinc-300 hover:text-white transition"
            aria-label="Toggle App Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Backdrop for Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Apple-Inspired Minimalist Sidebar */}
      <aside
        className={`fixed md:sticky top-0 bottom-0 left-0 z-50 w-72 bg-[#0C0E0D]/95 backdrop-blur-xl border-r border-white/[0.06] flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 h-screen ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="px-6 pt-6 pb-5 border-b border-white/[0.06]">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center tracking-tight group focus:outline-none"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="text-xl font-black text-white tracking-tight uppercase">CHARGE</span>
              <span className="text-xl font-medium text-[#8CF06B] tracking-tight lowercase ml-1">undo</span>
            </Link>

            <span className="text-[10px] uppercase font-medium tracking-wider px-2.5 py-0.5 rounded-full bg-white/[0.05] text-zinc-400 border border-white/[0.08]">
              Beta
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <Link
              to="/"
              className="text-xs text-zinc-400 hover:text-white flex items-center gap-1.5 transition"
            >
              <span>Public Website</span>
              <ExternalLink className="w-3 h-3 text-zinc-500" />
            </Link>

            {user?.isAdmin && (
              <NavLink
                to="/app/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `text-[11px] font-medium flex items-center gap-1 px-2.5 py-0.5 rounded-full border transition ${
                    isActive
                      ? 'border-amber-500/40 text-amber-300 bg-amber-500/15'
                      : 'border-white/[0.08] text-zinc-400 hover:text-white'
                  }`
                }
              >
                <Shield className="w-3 h-3 text-amber-400" />
                <span>Admin</span>
              </NavLink>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3.5 py-5 space-y-1 overflow-y-auto no-scrollbar">
          <div className="px-3 pb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500">
            Menu
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isAdminItem = (item as { isAdminItem?: boolean }).isAdminItem;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-200 group ${
                    isActive
                      ? isAdminItem
                        ? 'bg-amber-500/15 text-amber-300 font-medium'
                        : 'bg-white/[0.09] text-white font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : isAdminItem
                      ? 'text-amber-400/80 hover:text-amber-300 hover:bg-amber-500/10'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 transition-colors ${
                          isAdminItem
                            ? 'text-amber-400'
                            : isActive
                            ? 'text-[#8CF06B]'
                            : 'text-zinc-400 group-hover:text-white'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          isAdminItem
                            ? 'bg-amber-500/20 text-amber-300'
                            : user?.isProvider
                            ? 'bg-[#8CF06B]/15 text-[#8CF06B]'
                            : 'bg-white/[0.06] text-zinc-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          {/* Apple-style Minimalist Host Callout */}
          {!user?.isProvider && (
            <div className="mt-6 mx-0.5 p-4 rounded-[22px] bg-[#121513] border border-white/[0.07] relative overflow-hidden group">
              <div className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#8CF06B] opacity-15 group-hover:opacity-25 blur-2xl transition-opacity duration-500" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

              <div className="relative z-10">
                <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8CF06B]" />
                  <span>Host Earnings</span>
                </div>
                <div className="text-sm font-semibold tracking-[-0.01em] text-white mt-2">
                  Own a charger?
                </div>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Earn up to ₹22,000/mo sharing your home wallbox.
                </p>
                <button
                  onClick={() => {
                    becomeProvider();
                    navigate('/app/list-charger');
                    setMobileMenuOpen(false);
                  }}
                  className="mt-3 w-full py-2 px-3 rounded-full bg-white/[0.07] hover:bg-[#8CF06B] text-white hover:text-black text-xs font-medium transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>Activate Host Mode</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </nav>

        {/* User Footer Profile & Logout */}
        <div className="p-4 border-t border-white/[0.06]">
          <div className="flex items-center justify-between gap-2 px-1">
            <Link
              to="/app/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 min-w-0 group"
            >
              <div className="w-9 h-9 rounded-full bg-white/[0.07] border border-white/[0.1] flex items-center justify-center text-white group-hover:border-[#8CF06B]/50 font-semibold text-xs flex-shrink-0 transition">
                {userInitials}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-white truncate">{user?.name || 'EV Driver'}</div>
                <div className="text-[11px] text-zinc-500 truncate">{user?.email}</div>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="w-8 h-8 rounded-full bg-white/[0.04] hover:bg-red-500/15 text-zinc-400 hover:text-red-400 flex items-center justify-center transition flex-shrink-0"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {user?.isAdmin && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 sm:px-8 py-2.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-amber-400">
              <Shield className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="font-medium hidden sm:inline">Administrator Privileges Active</span>
              <span className="font-medium sm:hidden">Admin Mode</span>
            </div>
            <Link
              to="/app/admin"
              className="text-amber-400 hover:text-amber-300 font-medium transition flex items-center gap-1"
            >
              <span>Admin Console</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
};
