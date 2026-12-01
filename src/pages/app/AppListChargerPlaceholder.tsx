import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Camera, Trash2, Plus, Navigation, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AppListChargerPlaceholder: React.FC = () => {
  const { user, becomeProvider } = useAuth();
  const [activatedNotice, setActivatedNotice] = useState(false);

  // Form State
  const [title, setTitle] = useState(user?.name ? `${user.name}'s Fast Wallbox` : 'Kakkanad Villa 7.4kW Type 2 Charger');
  const [powerRating, setPowerRating] = useState('7.4 kW Single Phase AC');
  const [ratePerKwh, setRatePerKwh] = useState('14');

  // Mandatory Location State
  const [addressLine1, setAddressLine1] = useState('Villa No. 12, Skyline Green Palms');
  const [street, setStreet] = useState('Infopark South Gate Road, Kakkanad');
  const [city, setCity] = useState('Kochi');
  const [pincode, setPincode] = useState('682030');
  const [landmark, setLandmark] = useState('Opposite Wonderla Road Junction, Near Metro Feeder Station');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('https://maps.app.goo.gl/edappally-kochi-pin');
  const [contactPhone, setContactPhone] = useState(user?.phone || '98470 12345');
  const [locationDetected, setLocationDetected] = useState(false);

  // Station Photos State
  const [photos, setPhotos] = useState<Array<{ id: string; url: string; label: string; isCover: boolean }>>([
    {
      id: 'photo-1',
      url: 'https://images.unsplash.com/photo-1558441719-8b489c63f7d1?auto=format&fit=crop&w=800&q=80',
      label: 'Main Wallbox Front',
      isCover: true,
    },
    {
      id: 'photo-2',
      url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
      label: 'Driveway Parking Bay',
      isCover: false,
    },
    {
      id: 'photo-3',
      url: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
      label: 'Gated Villa Entrance',
      isCover: false,
    },
  ]);

  const [accessNotes, setAccessNotes] = useState(
    'Covered driveway on the right side of the main gate. 24/7 security. EV charging gun hangs on pillar next to the parking spot.'
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleActivate = () => {
    becomeProvider();
    setActivatedNotice(true);
    setTimeout(() => setActivatedNotice(false), 4000);
  };

  const handleDetectLocation = () => {
    setLocationDetected(true);
    setCity('Kochi');
    setPincode('682030');
    setLandmark('GPS Lat: 10.0094° N, Long: 76.3688° E (Kakkanad)');
    setGoogleMapsUrl('https://maps.google.com/?q=10.0094,76.3688');
    setTimeout(() => setLocationDetected(false), 3000);
  };

  const handleSetCoverPhoto = (id: string) => {
    setPhotos(photos.map((p) => ({ ...p, isCover: p.id === id })));
  };

  const handleDeletePhoto = (id: string) => {
    if (photos.length <= 1) {
      alert('Your listing requires at least one photo of the charger or parking space.');
      return;
    }
    const filtered = photos.filter((p) => p.id !== id);
    if (!filtered.some((p) => p.isCover)) {
      filtered[0].isCover = true;
    }
    setPhotos(filtered);
  };

  const handleAddSamplePhoto = () => {
    const newPhoto = {
      id: `photo-${Date.now()}`,
      url: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
      label: `Additional Spot Photo ${photos.length + 1}`,
      isCover: false,
    };
    setPhotos([...photos, newPhoto]);
  };

  const handleSaveListing = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  const inputClass =
    'w-full px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-white/25 focus:bg-white/[0.05] transition';
  const labelClass = 'block text-xs font-medium text-zinc-300 mb-2';

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white">
            List Your Charger
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm mt-1.5">
            Publish your charger location, photos, and specs to start accepting EV charging bookings.
          </p>
        </div>

        {user?.isProvider && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-xs font-medium text-zinc-200 self-start sm:self-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8CF06B] shadow-[0_0_8px_#8CF06B]" />
            <span>Host Mode Active</span>
          </div>
        )}
      </div>

      {activatedNotice && (
        <div className="mb-6 p-4 rounded-2xl bg-[#111412] border border-[#8CF06B]/30 text-xs sm:text-sm text-[#8CF06B] flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Host capabilities enabled on your account.</span>
        </div>
      )}

      {savedSuccess && (
        <div className="mb-6 p-4 rounded-2xl bg-[#111412] border border-[#8CF06B]/30 text-xs sm:text-sm text-[#8CF06B] flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Listing draft saved with photos, location, and contact details.</span>
        </div>
      )}

      {/* Enable host mode callout if not yet provider */}
      {!user?.isProvider && (
        <div className="mb-6 p-6 sm:p-8 rounded-[28px] bg-[#111412] border border-white/[0.07] relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#8CF06B] opacity-15 blur-3xl" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="max-w-xl">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400">
                Host Onboarding
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-white mt-1.5">
                Enable Host Capabilities
              </h2>
              <p className="text-zinc-400 text-xs sm:text-sm mt-1.5 leading-relaxed">
                Activate provider mode on your account to register hardware, set custom tariffs, and accept neighbor bookings.
              </p>
            </div>
            <button
              onClick={handleActivate}
              className="px-6 py-3 rounded-full bg-[#8CF06B] hover:bg-[#9ef581] text-black font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer"
            >
              <span>Activate Host Mode</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Content Grid */}
      <form onSubmit={handleSaveListing} className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left Column: Location and Hardware Specifications */}
        <div className="lg:col-span-7 space-y-5">
          {/* Section 1: Charger Location & Address */}
          <div className="bg-[#111412] border border-white/[0.07] rounded-[28px] p-5 sm:p-7 relative overflow-hidden">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400">
                  Step 01 · Location
                </div>
                <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-white mt-1">
                  Station Address &amp; Contact
                </h3>
              </div>

              <button
                type="button"
                onClick={handleDetectLocation}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs text-white font-medium transition self-start sm:self-auto cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-[#8CF06B]" />
                <span>{locationDetected ? 'Location Detected' : 'Use GPS Location'}</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>
                  Building / Property Name &amp; House No. <span className="text-[#8CF06B]">*</span>
                </label>
                <input
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="e.g. Villa No. 12, Skyline Green Palms"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Street Address / Locality <span className="text-[#8CF06B]">*</span>
                </label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="e.g. Infopark South Gate Road, Kakkanad"
                  required
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    City / Town <span className="text-[#8CF06B]">*</span>
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Kochi"
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Postal PIN Code <span className="text-[#8CF06B]">*</span>
                  </label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g. 682030"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Nearby Landmark <span className="text-[#8CF06B]">*</span>
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Opposite Wonderla Road Junction"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Google Maps Link <span className="text-zinc-500 font-normal">(optional)</span>
                </label>
                <input
                  type="url"
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  placeholder="https://maps.app.goo.gl/..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Contact Phone Number <span className="text-[#8CF06B]">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 select-none flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-[#8CF06B]" />
                    <span>+91</span>
                  </span>
                  <input
                    type="tel"
                    value={contactPhone.replace('+91 ', '').replace('+91', '')}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="98470 12345"
                    required
                    className="w-full pl-16 pr-4 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-white/25 focus:bg-white/[0.05] transition"
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-1.5">
                  Shared only with confirmed drivers for gate or arrival coordination.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Hardware Specifications */}
          <div className="bg-[#111412] border border-white/[0.07] rounded-[28px] p-5 sm:p-7 relative overflow-hidden">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            <div className="mb-6">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400">
                Step 02 · Hardware
              </div>
              <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-white mt-1">
                Charger Specifications &amp; Tariff
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>
                  Listing Title <span className="text-[#8CF06B]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Kakkanad Villa 7.4kW Type 2 Wallbox"
                  required
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Power Output Rating</label>
                  <select
                    value={powerRating}
                    onChange={(e) => setPowerRating(e.target.value)}
                    className={inputClass}
                  >
                    <option>7.4 kW Single Phase AC</option>
                    <option>11 kW 3-Phase AC</option>
                    <option>22 kW 3-Phase AC</option>
                    <option>3.3 kW 16A Socket</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Rate per kWh (₹)</label>
                  <input
                    type="number"
                    value={ratePerKwh}
                    onChange={(e) => setRatePerKwh(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Driveway Access Instructions</label>
                <textarea
                  rows={3}
                  value={accessNotes}
                  onChange={(e) => setAccessNotes(e.target.value)}
                  placeholder="e.g. Driveway on right side of gate. EV socket next to car porch."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-white/[0.06] flex items-center justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#8CF06B] hover:bg-[#9ef581] text-black font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Publish Station Listing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Station Photos & Apple Earnings Summary Card */}
        <div className="lg:col-span-5 space-y-5">
          {/* Station Photos Card */}
          <div className="bg-[#111412] border border-white/[0.07] rounded-[28px] p-5 sm:p-7 relative overflow-hidden">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400">
                  Step 03 · Media
                </div>
                <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-white mt-1 flex items-center gap-2">
                  <span>Station Photos</span>
                </h3>
              </div>

              <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-zinc-300 flex-shrink-0">
                {photos.length} photos
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {photos.map((p) => (
                <div
                  key={p.id}
                  className={`group relative rounded-2xl overflow-hidden border aspect-[4/3] bg-zinc-900 ${
                    p.isCover ? 'border-[#8CF06B]/60 ring-1 ring-[#8CF06B]/25' : 'border-white/[0.08]'
                  }`}
                >
                  <img
                    src={p.url}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%23141816"/><path d="M190 90 L165 155 L198 155 L178 220 L235 145 L202 145 Z" fill="%238CF06B"/><text x="200" y="255" text-anchor="middle" fill="%2371717a" font-family="sans-serif" font-size="13">Station Photo</text></svg>';
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-10">
                    {p.isCover ? (
                      <span className="text-[10px] font-semibold bg-[#8CF06B] text-black px-2 py-0.5 rounded-full">
                        Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetCoverPhoto(p.id)}
                        className="text-[10px] font-medium bg-black/65 backdrop-blur-md hover:bg-black text-zinc-200 hover:text-white px-2 py-0.5 rounded-full transition"
                      >
                        Set cover
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(p.id)}
                      className="w-6 h-6 rounded-full bg-black/65 backdrop-blur-md hover:bg-red-500 text-zinc-300 hover:text-white flex items-center justify-center transition"
                      title="Delete photo"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="absolute bottom-2 left-2 right-2 text-[11px] font-medium text-white truncate px-1">
                    {p.label}
                  </div>
                </div>
              ))}

              {/* Add Photo Slot */}
              <button
                type="button"
                onClick={handleAddSamplePhoto}
                className="rounded-2xl border border-dashed border-white/[0.15] hover:border-[#8CF06B]/60 hover:bg-[#8CF06B]/[0.04] transition flex flex-col items-center justify-center p-4 text-center aspect-[4/3] group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-white/[0.05] group-hover:bg-[#8CF06B]/15 flex items-center justify-center text-zinc-400 group-hover:text-[#8CF06B] transition mb-2">
                  <Plus className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-zinc-300 group-hover:text-white transition">
                  Add Photo
                </span>
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
              <span>Include at least 1 photo of your wallbox and parking bay.</span>
            </p>
          </div>

          {/* Apple-Style Monthly Earnings Showcase Card */}
          <div className="relative overflow-hidden rounded-[28px] bg-[#111412] border border-white/[0.07] p-6 sm:p-7">
            <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#8CF06B] opacity-20 blur-3xl" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400">
                Estimated Earnings
              </span>
              <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8CF06B] shadow-[0_0_8px_#8CF06B]" />
                <span>0% Host Fee</span>
              </div>
            </div>

            <div className="relative z-10 mt-6">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-white tabular-nums">
                  ₹8,500 – ₹22,000
                </span>
                <span className="text-sm font-medium text-zinc-400">/ mo</span>
              </div>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Estimated across 3–5 daily sessions using standard 7.4 kW or 11 kW Type 2 wallboxes.
              </p>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-3 mt-6">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[11px] font-medium text-zinc-400 block">Payout</span>
                <p className="text-sm font-semibold text-white mt-1">Instant UPI</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[11px] font-medium text-zinc-400 block">Hardware</span>
                <p className="text-sm font-semibold text-white mt-1">3.3 – 22 kW AC</p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
