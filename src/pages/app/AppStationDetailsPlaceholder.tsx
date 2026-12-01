import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Navigation,
  Camera,
  ExternalLink,
  Upload,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { StationRecord, StationImageRecord } from '../../types';
import { isStationFavourite, toggleFavourite } from '../../utils/favourites';
import { getGoogleMapsDirectionsUrl } from '../../utils/geolocation';
import {
  formatCleanLocation,
  formatPowerReadout,
  getVerificationBadgeInfo,
} from '../../utils/formatStation';

export const AppStationDetailsPlaceholder: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [station, setStation] = useState<StationRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavourite, setIsFavourite] = useState<boolean>(false);

  // Gallery State
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  // Photo Upload State
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadSource, setUploadSource] = useState<'community' | 'provider'>('community');
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchStationDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/stations/${id}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error('Charging station not found in database.');
        throw new Error(`HTTP ${res.status}: Failed to load station details.`);
      }
      const data = await res.json();
      setStation(data.station);
      if (data.station?.id) {
        setIsFavourite(isStationFavourite(data.station.id));
      }
      if (data.station?.images && data.station.images.length > 0) {
        setActivePhoto(data.station.images[0].image_url);
      }
    } catch (err: any) {
      console.error('Error fetching station details:', err);
      setError(err.message || 'Failed to load station.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavourite = () => {
    if (!station) return;
    const next = toggleFavourite(station);
    setIsFavourite(next);
  };

  useEffect(() => {
    fetchStationDetails();
  }, [id]);

  const handleUploadPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !id) return;

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('source', uploadSource);
      formData.append('uploaded_by', 'driver@chargeundo.in');

      const res = await fetch(`/api/stations/${id}/images`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload photo.');
      }

      setUploadSuccess('Photograph uploaded successfully! It is now pending administrator review.');
      setUploadFile(null);
      setTimeout(() => {
        setUploadModalOpen(false);
        setUploadSuccess(null);
        fetchStationDetails();
      }, 3000);
    } catch (err: any) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-8 max-w-4xl mx-auto w-full space-y-4">
        <div className="h-5 w-32 bg-white/[0.05] rounded-full animate-pulse" />
        <div className="bg-[#111412] border border-white/[0.07] rounded-[28px] p-5 sm:p-8 animate-pulse space-y-5">
          <div className="flex justify-between">
            <div className="h-3 w-24 bg-white/[0.06] rounded-full" />
            <div className="h-3 w-20 bg-white/[0.05] rounded-full" />
          </div>
          <div className="h-8 w-3/4 bg-white/[0.06] rounded-xl" />
          <div className="h-4 w-1/2 bg-white/[0.04] rounded-lg" />
          <div className="flex gap-2.5 pt-2">
            <div className="h-11 flex-1 sm:w-44 sm:flex-none bg-white/[0.06] rounded-full" />
            <div className="h-11 w-28 bg-white/[0.05] rounded-full" />
            <div className="h-11 w-11 bg-white/[0.05] rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 bg-[#111412] border border-white/[0.07] rounded-[22px] p-5 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !station) {
    return (
      <div className="p-4 sm:p-8 max-w-4xl mx-auto w-full">
        <Link
          to="/app/explore"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-400 hover:text-white mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Stations</span>
        </Link>
        <div className="bg-[#111412] border border-white/[0.07] rounded-[28px] p-8 sm:p-10 text-center max-w-md mx-auto my-8">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-white">Station Not Found</h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 mb-6">
            {error || 'This station does not exist or has been removed.'}
          </p>
          <Link
            to="/app/explore"
            className="inline-flex px-6 py-2.5 rounded-full bg-[#8CF06B] text-black text-xs font-semibold"
          >
            Return to Explore
          </Link>
        </div>
      </div>
    );
  }

  const approvedPhotos = station.images || [];
  const googleMapsUrl = getGoogleMapsDirectionsUrl(station.latitude, station.longitude);
  const cleanLocation = formatCleanLocation(station.address, station.city);
  const power = formatPowerReadout(station.charging_power_kw);
  const verification = getVerificationBadgeInfo(station.verification_status);
  const operatorLabel =
    station.provider_name ||
    (station.listing_type === 'community' ? 'Community Host' : 'Public Network');

  const uniqueConnectors =
    station.connectors && station.connectors.length > 0
      ? Array.from(
          new Set(
            station.connectors.map((c) => c.connector_type.trim()).filter(Boolean)
          )
        )
      : ['Type 2 / Socket'];

  const connectorCount = station.connectors?.length || 1;
  const connectorSummary = uniqueConnectors.join(' · ');

  const availabilityLabel =
    station.availability_status === 'available'
      ? 'Available'
      : station.availability_status === 'in_use'
      ? 'In use'
      : station.availability_status === 'offline'
      ? 'Offline'
      : 'Status unknown';

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto w-full space-y-4 sm:space-y-5">
      {/* Top Back Navigation */}
      <div>
        <Link
          to="/app/explore"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Stations</span>
        </Link>
      </div>

      {/* Hero Header Card (Apple Minimalist Hierarchy) */}
      <div className="relative overflow-hidden rounded-[28px] bg-[#111412] border border-white/[0.07] p-5 sm:p-8">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-15 blur-3xl"
          style={{ background: verification.accentColor }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Eyebrow: Operator + Verification Status */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.12em] text-zinc-400 truncate">
            {operatorLabel}
          </span>

          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300 flex-shrink-0">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: verification.dotColor,
                boxShadow:
                  station.verification_status === 'verified'
                    ? `0 0 6px ${verification.dotColor}`
                    : undefined,
              }}
            />
            <span>{verification.label}</span>
          </div>
        </div>

        {/* Station Name & Clean Address */}
        <div className="relative z-10 mt-5">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white leading-tight">
            {station.station_name}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed">
            {cleanLocation}
          </p>
        </div>

        {/* Action Row: Mobile-first balanced alignment */}
        <div className="relative z-10 mt-6 flex items-center gap-2.5">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none h-11 px-5 rounded-full bg-[#8CF06B] hover:bg-[#9ef581] text-black text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5 fill-black" />
            <span>Directions</span>
          </a>

          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="h-11 px-4 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs sm:text-sm text-zinc-200 font-medium transition flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#8CF06B]" />
            <span>Add Photo</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFavourite}
            className={`w-11 h-11 rounded-full border transition cursor-pointer flex items-center justify-center flex-shrink-0 ${
              isFavourite
                ? 'bg-red-500/15 border-red-500/40 text-red-400 hover:bg-red-500/25'
                : 'bg-white/[0.05] border-white/[0.08] hover:bg-white/[0.1] text-zinc-300 hover:text-white'
            }`}
            title={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
          >
            <Heart
              className={`w-4 h-4 transition-transform duration-200 active:scale-125 ${
                isFavourite ? 'fill-red-400 text-red-400' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* 2x2 / 4-Column Apple Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-[22px] bg-[#111412] border border-white/[0.07] p-4 sm:p-5 flex flex-col justify-between min-h-[112px]">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
            Peak Output
          </span>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-white tabular-nums">
                {power.value}
              </span>
              <span className="text-xs sm:text-sm font-medium text-zinc-400">
                {power.unit}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
              {station.listing_type === 'official' ? 'Public corridor' : 'Private host'}
            </p>
          </div>
        </div>

        <div className="rounded-[22px] bg-[#111412] border border-white/[0.07] p-4 sm:p-5 flex flex-col justify-between min-h-[112px]">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
            Tariff
          </span>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-white">
              {station.price !== null
                ? `₹${station.price}`
                : station.pricing_type === 'free'
                ? 'Free'
                : 'Not listed'}
            </div>
            <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
              {station.price !== null
                ? 'per kWh'
                : station.pricing_type === 'free'
                ? 'Public free access'
                : 'Check at station'}
            </p>
          </div>
        </div>

        <div className="rounded-[22px] bg-[#111412] border border-white/[0.07] p-4 sm:p-5 flex flex-col justify-between min-h-[112px]">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
            Connectors
          </span>
          <div className="mt-3 min-w-0">
            <div className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-white">
              {connectorCount} {connectorCount === 1 ? 'Port' : 'Ports'}
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5 truncate" title={connectorSummary}>
              {connectorSummary}
            </p>
          </div>
        </div>

        <div className="rounded-[22px] bg-[#111412] border border-white/[0.07] p-4 sm:p-5 flex flex-col justify-between min-h-[112px]">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
            Schedule
          </span>
          <div className="mt-3 min-w-0">
            <div className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-white truncate">
              {station.operating_hours || '24/7'}
            </div>
            <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
              {availabilityLabel}
            </p>
          </div>
        </div>
      </div>

      {/* Verified Station Photos Section */}
      {approvedPhotos.length > 0 ? (
        <div className="rounded-[28px] bg-[#111412] border border-white/[0.07] p-4 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-zinc-400 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#8CF06B]" />
              <span>Verified Photos ({approvedPhotos.length})</span>
            </span>
            {approvedPhotos.length > 1 && (
              <span className="text-[11px] text-zinc-500">Tap to preview</span>
            )}
          </div>

          <div className="aspect-[16/10] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-zinc-950 border border-white/[0.06] relative">
            <img
              src={activePhoto || approvedPhotos[0].image_url}
              alt={station.station_name}
              className="w-full h-full object-cover transition-all duration-300"
            />
          </div>

          {approvedPhotos.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {approvedPhotos.map((photo: StationImageRecord) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhoto(photo.image_url)}
                  className={`relative aspect-[16/10] rounded-xl overflow-hidden border transition-all ${
                    activePhoto === photo.image_url
                      ? 'border-[#8CF06B] ring-2 ring-[#8CF06B]/25'
                      : 'border-white/10 hover:border-white/30 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={photo.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Compact Apple Empty Photo Row (Keeps specs above the fold on mobile) */
        <div className="rounded-[22px] bg-[#111412] border border-white/[0.07] p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-zinc-400 flex-shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-white">No station photos yet</div>
              <p className="text-xs text-zinc-400 truncate">
                Upload a photo of the charger or parking bay
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="px-4 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-white text-xs font-medium transition flex-shrink-0 cursor-pointer"
          >
            Upload
          </button>
        </div>
      )}

      {/* Location & GPS Coordinates Card */}
      <div className="rounded-[22px] bg-[#111412] border border-white/[0.07] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-[0.1em] text-zinc-400">
            Location &amp; GPS
          </div>
          <div className="text-sm font-medium text-white leading-snug">
            {cleanLocation}
          </div>
          <div className="text-xs text-zinc-500 tabular-nums">
            {station.latitude.toFixed(5)}° N, {station.longitude.toFixed(5)}° E
          </div>
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-white/[0.07] hover:bg-white text-white hover:text-black border border-white/[0.09] text-xs font-medium transition flex items-center justify-center gap-2 flex-shrink-0"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Quiet Source Attribution Footnote */}
      <div className="px-2 pt-1 text-[11px] text-zinc-500 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <span className="truncate">
          Source: {station.source_name === 'openstreetmap' ? 'OpenStreetMap' : station.source_name.replace(/_/g, ' ').toUpperCase()} · {station.source_id || station.id}
        </span>
        <span className="flex-shrink-0">
          Updated {new Date(station.last_updated_at).toLocaleDateString()}
        </span>
      </div>

      {/* Upload Photo Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#111412] border border-white/[0.1] rounded-t-[28px] sm:rounded-[28px] p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-white">
                  Upload Station Photo
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Photos are published after review by an administrator.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadPhoto} className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wider mb-2">
                  Select Photo (JPG, PNG, WebP · Max 5MB)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  required
                  className="w-full text-xs text-zinc-300 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white/10 file:text-white file:font-medium hover:file:bg-white/20"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wider mb-2">
                  Uploader Role
                </label>
                <select
                  value={uploadSource}
                  onChange={(e) => setUploadSource(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-white/25"
                >
                  <option value="community">Community Driver</option>
                  <option value="provider">Host / Station Owner</option>
                </select>
              </div>

              {uploadError && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">
                  {uploadError}
                </div>
              )}

              {uploadSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{uploadSuccess}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2.5 rounded-full text-xs text-zinc-400 hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !uploadFile}
                  className="px-5 py-2.5 rounded-full bg-[#8CF06B] hover:bg-[#9ef581] text-black font-semibold text-xs transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
