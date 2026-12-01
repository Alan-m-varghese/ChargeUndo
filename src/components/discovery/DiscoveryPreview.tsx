import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';

export const DiscoveryPreview: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'all' | 'public' | 'community'>('all');

  const sampleStations = [
    {
      id: 'st-1',
      name: 'Zeon Hub, Edappally',
      location: 'Kochi · 1.2 km',
      type: 'public' as const,
      network: 'Zeon Charging',
      powerKw: 120,
      specLine: 'Dual CCS 2 · ₹19/kWh',
      availability: '3 of 4 free',
      accentColor: '#8CF06B',
    },
    {
      id: 'st-2',
      name: 'Kakkanad Home Charger',
      location: 'Kochi · 2.5 km',
      type: 'community' as const,
      network: 'Private Host · Rahul M.',
      powerKw: 11,
      specLine: 'Type 2 AC · ₹13/kWh',
      availability: 'Available now',
      accentColor: '#39DCA8',
    },
    {
      id: 'st-3',
      name: 'Tata Power EZ, Kazhakkoottam',
      location: 'Thiruvananthapuram · 5.1 km',
      type: 'public' as const,
      network: 'Tata Power',
      powerKw: 60,
      specLine: 'CCS 2 & DC-001 · ₹18.5/kWh',
      availability: '2 of 2 free',
      accentColor: '#8CF06B',
    },
  ];

  const filteredStations =
    selectedTab === 'all'
      ? sampleStations
      : sampleStations.filter((s) => s.type === selectedTab);

  return (
    <section className="pt-8 sm:pt-12 pb-20 sm:pb-28 bg-[#080A09] relative">
      <div className="max-w-[1300px] mx-auto px-4 xs:px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-5">
          <div>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-white leading-[1.08]">
              Compare stations &amp; private points.
            </h2>
          </div>

          {/* Apple-style Segmented Control */}
          <div className="inline-flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] p-1 rounded-full overflow-x-auto no-scrollbar max-w-full self-start md:self-auto backdrop-blur-md">
            <button
              onClick={() => setSelectedTab('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex-shrink-0 ${
                selectedTab === 'all'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setSelectedTab('public')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex-shrink-0 ${
                selectedTab === 'public'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Public Networks
            </button>
            <button
              onClick={() => setSelectedTab('community')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex-shrink-0 ${
                selectedTab === 'community'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Private Community
            </button>
          </div>
        </div>

        {/* Equal-Size Horizontal Apple Product Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {filteredStations.map((station) => (
            <Link
              key={station.id}
              to="/app/explore"
              className="group relative overflow-hidden rounded-[28px] bg-[#121513] border border-white/[0.07] hover:border-white/[0.16] p-6 sm:p-8 min-h-[260px] sm:min-h-[280px] transition-all duration-500 flex flex-col justify-between"
            >
              {/* Subtle Apple-style top specular edge & ambient radial glow */}
              <div
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-20 group-hover:opacity-35 blur-3xl transition-opacity duration-500"
                style={{ background: station.accentColor }}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

              {/* Top Eyebrow Row */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400 truncate">
                  {station.network}
                </span>

                <div className="flex items-center gap-2 text-xs font-medium text-zinc-300 flex-shrink-0">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor: station.accentColor,
                      boxShadow: `0 0 8px ${station.accentColor}`,
                    }}
                  />
                  <span>{station.availability}</span>
                </div>
              </div>

              {/* Title Block */}
              <div className="relative z-10 mt-7 flex-1">
                <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-white leading-snug">
                  {station.name}
                </h3>
                <p className="text-sm text-zinc-400 mt-1.5 font-normal">
                  {station.location}
                </p>
              </div>

              {/* Hero Metric + Clean Spec Line + Minimal Circular Action */}
              <div className="relative z-10 mt-8 flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-semibold tracking-[-0.04em] text-white tabular-nums">
                      {station.powerKw}
                    </span>
                    <span className="text-base font-medium text-zinc-400">
                      kW
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    {station.specLine}
                  </p>
                </div>

                <span
                  className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-all duration-300 flex-shrink-0"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* View All Link */}
        <div className="mt-10 sm:mt-12 text-center">
          <Link
            to="/app/explore"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors group"
          >
            <span>View all stations in Kerala &amp; across India</span>
            <ArrowRight className="w-4 h-4 text-[#8CF06B] transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
};