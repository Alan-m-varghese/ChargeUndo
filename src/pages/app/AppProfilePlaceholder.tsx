import React, { useState } from 'react';
import { Mail, Phone, LogOut, CheckCircle2, Shield, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const AppProfilePlaceholder: React.FC = () => {
  const { user, logout, setProviderMode } = useAuth();
  const navigate = useNavigate();
  const [roleMessage, setRoleMessage] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleToggleHostMode = () => {
    const nextEnabled = !user?.isProvider;
    setProviderMode(nextEnabled);
    setRoleMessage(
      nextEnabled
        ? 'Host Mode enabled. Charger listing and host tools are unlocked.'
        : 'Host Mode turned off. Account is now in standard EV Driver mode.'
    );
    setTimeout(() => setRoleMessage(null), 4000);
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  const roleSummary = user?.isAdmin
    ? 'Administrator'
    : user?.isProvider
    ? 'EV Driver · Host'
    : 'EV Driver';

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto w-full space-y-5">
      <div>
        <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white">
          User Profile
        </h1>
        <p className="text-zinc-400 text-xs sm:text-sm mt-1.5">
          Manage your personal information, host mode preferences, and account settings.
        </p>
      </div>

      {/* Main Profile Header Card */}
      <div className="relative overflow-hidden rounded-[28px] bg-[#111412] border border-white/[0.07] p-5 sm:p-8">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-15 blur-3xl"
          style={{ background: user?.isAdmin ? '#FBBF24' : '#8CF06B' }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center font-semibold text-xl sm:text-2xl flex-shrink-0 border ${
                user?.isAdmin
                  ? 'bg-amber-500/15 border-amber-500/35 text-amber-400'
                  : 'bg-white/[0.06] border-white/[0.1] text-white'
              }`}
            >
              {initials}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-white truncate">
                  {user?.name}
                </h2>
                {user?.isAdmin && (
                  <span title="Administrator" className="inline-flex flex-shrink-0">
                    <Shield className="w-4 h-4 text-amber-400" />
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: user?.isAdmin
                      ? '#FBBF24'
                      : user?.isProvider
                      ? '#8CF06B'
                      : '#A1A1AA',
                  }}
                />
                <span className="font-medium text-zinc-200">{roleSummary}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-white/[0.05] hover:bg-red-500/15 border border-white/[0.08] hover:border-red-500/30 text-zinc-300 hover:text-red-400 text-xs font-medium transition flex items-center justify-center gap-2 cursor-pointer flex-shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Contact Details Sub-grid */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
              <Mail className="w-3.5 h-3.5 text-zinc-500" />
              <span>Email Address</span>
            </div>
            <div className="text-sm font-medium text-white truncate">{user?.email}</div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
              <Phone className="w-3.5 h-3.5 text-zinc-500" />
              <span>Mobile Number</span>
            </div>
            <div className="text-sm font-medium text-white">{user?.phone || '+91 98470 12345'}</div>
          </div>
        </div>
      </div>

      {/* Host Mode Control Card */}
      <div className="relative overflow-hidden rounded-[28px] bg-[#111412] border border-white/[0.07] p-5 sm:p-7">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h3 className="text-base sm:text-lg font-semibold tracking-[-0.02em] text-white">
                Host Mode
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    user?.isProvider ? 'bg-[#8CF06B] shadow-[0_0_8px_#8CF06B]' : 'bg-zinc-500'
                  }`}
                />
                <span>{user?.isProvider ? 'Active' : 'Off'}</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
              List private wallbox chargers, manage availability, and accept EV driver bookings.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={handleToggleHostMode}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                user?.isProvider
                  ? 'bg-white/[0.07] hover:bg-red-500/15 text-zinc-200 hover:text-red-300 border border-white/[0.1] hover:border-red-500/30'
                  : 'bg-[#8CF06B] hover:bg-[#9ef581] text-black'
              }`}
            >
              {user?.isProvider ? 'Turn Off Host Mode' : 'Turn On Host Mode'}
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={!!user?.isProvider}
              aria-label="Toggle Host Mode"
              onClick={handleToggleHostMode}
              className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 flex items-center cursor-pointer ${
                user?.isProvider ? 'bg-[#8CF06B]' : 'bg-white/[0.12]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full shadow-sm transition-transform duration-200 ${
                  user?.isProvider ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'
                }`}
              />
            </button>
          </div>
        </div>

        {roleMessage && (
          <div className="mt-4 p-3 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-zinc-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#8CF06B] flex-shrink-0" />
            <span>{roleMessage}</span>
          </div>
        )}
      </div>

      {/* Role Shortcut Card */}
      {user?.isAdmin ? (
        <div className="rounded-[24px] bg-[#111412] border border-amber-500/20 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-400 flex-shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Administrator Access Active</div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Review host charger submissions, approve photos, and audit multi-source records.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/app/admin')}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-semibold text-xs transition flex items-center justify-center gap-1.5 flex-shrink-0 cursor-pointer"
          >
            <span>Open Admin Console</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : user?.isProvider ? (
        <div className="rounded-[24px] bg-[#111412] border border-white/[0.07] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">Manage Your Charger Listings</div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Update wallbox pricing, photos, and availability schedule.
            </p>
          </div>
          <button
            onClick={() => navigate('/app/list-charger')}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-white/[0.07] hover:bg-[#8CF06B] text-white hover:text-black border border-white/[0.08] font-medium text-xs transition flex items-center justify-center gap-1.5 flex-shrink-0 cursor-pointer"
          >
            <span>Go to List Charger</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="rounded-[24px] bg-[#111412] border border-white/[0.07] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">Standard EV Driver Account</div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Browse verified charging stations across Kerala, save favourites, and navigate with Google Maps.
            </p>
          </div>
          <button
            onClick={() => navigate('/app/explore')}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-white/[0.07] hover:bg-white text-white hover:text-black border border-white/[0.08] font-medium text-xs transition flex items-center justify-center gap-1.5 flex-shrink-0 cursor-pointer"
          >
            <span>Explore Stations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
