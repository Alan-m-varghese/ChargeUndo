import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Plus,
  Zap,
  RefreshCw,
  AlertCircle,
  Loader2,
  X,
  Info,
} from 'lucide-react';
import { StationRecord, NearbyStationRecord, getStoredVehicles, Vehicle } from '../../types';
import { getStoredFavourites, toggleFavourite } from '../../utils/favourites';
import {
  getUserLocation,
  GeolocationErrorDetails,
} from '../../utils/geolocation';
import { trackFindChargersClicked } from '../../utils/analytics';
import { AppleStationCard } from '../../components/stations/AppleStationCard';

export const AppExplorePlaceholder: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Mode and Location State
  const [nearbyMode, setNearbyMode] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
    label: string;
  } | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [locating, setLocating] = useState<boolean>(false);
  const [locatingStatus, setLocatingStatus] = useState<string>('');
  const [geoError, setGeoError] = useState<GeolocationErrorDetails | null>(null);

  // Vehicle Compatibility State
  const [userVehicle, setUserVehicle] = useState<Vehicle | null>(null);
  const [filterByVehicle, setFilterByVehicle] = useState<boolean>(false);

  // Filters & General Search
  const [activeFilter, setActiveFilter] = useState<'all' | 'fast' | 'community'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [stations, setStations] = useState<(StationRecord | NearbyStationRecord)[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [favouriteIds, setFavouriteIds] = useState<Set<string>>(new Set());

  // Load favourites on mount & sync across tabs
  useEffect(() => {
    const updateFavs = () => {
      const favs = getStoredFavourites();
      setFavouriteIds(new Set(favs.map((f) => f.id)));
    };
    updateFavs();
    window.addEventListener('chargeundo_favourites_updated', updateFavs);
    window.addEventListener('storage', updateFavs);
    return () => {
      window.removeEventListener('chargeundo_favourites_updated', updateFavs);
      window.removeEventListener('storage', updateFavs);
    };
  }, []);

  // Load registered vehicle on mount
  useEffect(() => {
    const vehicles = getStoredVehicles();
    if (vehicles.length > 0) {
      setUserVehicle(vehicles[0]);
    }
  }, []);

  // Initialize from URL parameters if present (e.g. redirected from Homepage Hero)
  useEffect(() => {
    const latParam = searchParams.get('lat');
    const lngParam = searchParams.get('lng');
    const radiusParam = searchParams.get('radius');

    if (latParam && lngParam) {
      const lat = parseFloat(latParam);
      const lng = parseFloat(lngParam);
      const rad = parseInt(radiusParam || '10', 10);
      if (!isNaN(lat) && !isNaN(lng)) {
        setNearbyMode(true);
        setUserLocation({
          latitude: lat,
          longitude: lng,
          label: 'Your Current Location',
        });
        setRadiusKm([5, 10, 25, 50].includes(rad) ? rad : 10);
        fetchNearbyStations(lat, lng, rad);
        return;
      }
    }

    // Default: fetch standard directory
    fetchStations(searchQuery, activeFilter);
  }, []);

  // Fetch standard station list from D1 API
  const fetchStations = async (query = searchQuery, filter = activeFilter) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filter === 'fast') params.set('type', 'official');
      if (filter === 'community') params.set('type', 'community');
      if (query.trim()) params.set('search', query.trim());
      params.set('limit', '50');

      const res = await fetch(`/api/stations?${params.toString()}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error('Unable to connect to charging station network. Please check your connection or try again shortly.');
        }
        throw new Error(`HTTP ${res.status}: Failed to load stations`);
      }
      const data = await res.json();
      setStations(data.stations || []);
      setTotalCount(data.pagination?.total || 0);
    } catch (err: any) {
      console.error('Failed to fetch stations:', err);
      setError(err.message || 'Unable to connect to charging station database.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch nearby stations from /api/stations/nearby
  const fetchNearbyStations = async (
    lat: number,
    lng: number,
    radius = radiusKm,
    vehicle = filterByVehicle ? userVehicle : null
  ) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('latitude', lat.toString());
      params.set('longitude', lng.toString());
      params.set('radiusKm', radius.toString());
      if (vehicle?.connectorType) {
        params.set('connectorType', vehicle.connectorType);
      }

      const res = await fetch(`/api/stations/nearby?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Failed to retrieve nearby stations`);
      }
      const data = await res.json();
      setStations(data.stations || []);
      setTotalCount(data.totalFound || 0);
    } catch (err: any) {
      console.error('Failed to fetch nearby stations:', err);
      setError(err.message || 'Failed to locate nearby charging stations.');
    } finally {
      setLoading(false);
    }
  };

  // Trigger GPS Geolocation
  const handleFindNearMe = async () => {
    trackFindChargersClicked();
    setLocating(true);
    setGeoError(null);
    setLocatingStatus('Requesting GPS location...');

    try {
      const coords = await getUserLocation();
      setLocatingStatus('Finding charging stations near you...');

      setUserLocation({
        latitude: coords.latitude,
        longitude: coords.longitude,
        label: 'Your Current Location',
      });
      setNearbyMode(true);

      // Update URL query parameters cleanly
      setSearchParams({
        lat: coords.latitude.toFixed(6),
        lng: coords.longitude.toFixed(6),
        radius: radiusKm.toString(),
        mode: 'nearby',
      });

      await fetchNearbyStations(coords.latitude, coords.longitude, radiusKm);
    } catch (err: any) {
      console.warn('Geolocation failed:', err);
      setGeoError(err);
    } finally {
      setLocating(false);
    }
  };

  // Change Search Radius
  const handleRadiusChange = (newRadius: number) => {
    setRadiusKm(newRadius);
    if (userLocation) {
      setSearchParams({
        lat: userLocation.latitude.toFixed(6),
        lng: userLocation.longitude.toFixed(6),
        radius: newRadius.toString(),
        mode: 'nearby',
      });
      fetchNearbyStations(userLocation.latitude, userLocation.longitude, newRadius);
    }
  };

  // Quick popular city filter for the main search bar
  const handleHubClick = (cityName: string) => {
    if (nearbyMode) {
      setNearbyMode(false);
      setUserLocation(null);
      setSearchParams({});
    }
    if (searchQuery.toLowerCase() === cityName.toLowerCase()) {
      setSearchQuery('');
    } else {
      setSearchQuery(cityName);
    }
  };

  // Reset to All Kerala Directory
  const handleResetToAllStations = () => {
    setNearbyMode(false);
    setUserLocation(null);
    setGeoError(null);
    setSearchParams({});
    fetchStations(searchQuery, activeFilter);
  };

  // Debounced search for standard directory
  useEffect(() => {
    if (nearbyMode) return;
    const timer = setTimeout(() => {
      fetchStations(searchQuery, activeFilter);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery, activeFilter]);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white">
            Explore Charging Stations
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm mt-1.5">
            {nearbyMode && userLocation
              ? `Displaying charging stations within ${radiusKm} km of ${userLocation.label}.`
              : 'Browse public fast corridors and neighborhood host wallboxes across Kerala.'}
          </p>
        </div>

        {/* Action Controls - Perfectly aligned single row */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <Link
            to="/app/list-charger"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-200 hover:text-white text-xs sm:text-sm font-medium transition whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-zinc-400" />
            <span>List Charger</span>
          </Link>

          <button
            onClick={handleFindNearMe}
            disabled={locating}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
              nearbyMode && userLocation?.label.includes('Current Location')
                ? 'bg-[#8CF06B] text-black shadow-[0_0_20px_rgba(140,240,107,0.3)]'
                : 'bg-[#8CF06B] hover:bg-[#9ef581] text-black'
            } disabled:opacity-50`}
            title="Detect GPS location and discover nearest stations"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-black" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-black" />
            )}
            <span>{locating ? locatingStatus : 'Find Near Me'}</span>
          </button>
        </div>
      </div>

      {/* Geolocation Loading Indicator */}
      {locating && (
        <div className="mb-6 p-4 rounded-2xl bg-[#121513] border border-[#8CF06B]/25 flex items-center justify-between text-xs text-[#8CF06B]">
          <div className="flex items-center gap-2.5 font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-[#8CF06B]" />
            <span>{locatingStatus}</span>
          </div>
          <span className="text-[11px] text-zinc-400">High-accuracy GPS</span>
        </div>
      )}

      {/* Geolocation Error Alert with Retry & Fallbacks */}
      {geoError && !locating && (
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-left">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold text-amber-300 block">{geoError.message}</span>
              <p className="text-zinc-400 mt-1">
                You can select your city or district below to discover nearby charging stations without sharing your GPS coordinates.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {geoError.canRetry && (
                  <button
                    onClick={handleFindNearMe}
                    className="px-3.5 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-medium transition flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Try GPS Again</span>
                  </button>
                )}
                <button
                  onClick={() => setGeoError(null)}
                  className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nearby Active Banner (Only displayed when Nearby Mode is active) */}
      {nearbyMode && userLocation && (
        <div className="mb-6 px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl bg-[#121513] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-2 h-2 rounded-full bg-[#8CF06B] shadow-[0_0_10px_rgba(140,240,107,0.7)] animate-pulse flex-shrink-0" />
            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="text-zinc-400">Near</span>
              <span className="text-white font-semibold truncate">{userLocation.label}</span>
              <span className="text-zinc-600 hidden sm:inline">·</span>
              <span className="text-xs text-zinc-400 hidden sm:inline">Ranked by distance &amp; reliability</span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap flex-shrink-0">
            {/* Apple-style Segmented Radius Controls */}
            <div className="flex items-center bg-white/[0.04] p-1 rounded-full border border-white/[0.07]">
              {[5, 10, 25, 50].map((r) => (
                <button
                  key={r}
                  onClick={() => handleRadiusChange(r)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    radiusKm === r
                      ? 'bg-white text-black shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                  title={`Search within ${r} km`}
                >
                  {r} km
                </button>
              ))}
            </div>

            {/* EV Vehicle Compatibility toggle */}
            {userVehicle && (
              <button
                onClick={() => {
                  const nextState = !filterByVehicle;
                  setFilterByVehicle(nextState);
                  if (nearbyMode && userLocation) {
                    fetchNearbyStations(userLocation.latitude, userLocation.longitude, radiusKm, nextState ? userVehicle : null);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                  filterByVehicle
                    ? 'bg-[#8CF06B]/15 text-[#8CF06B] border border-[#8CF06B]/35 font-semibold'
                    : 'bg-white/[0.04] text-zinc-400 hover:text-white border border-white/[0.07]'
                }`}
                title={`Prioritize ${userVehicle.connectorType} chargers for ${userVehicle.name}`}
              >
                <Zap className="w-3 h-3 text-[#8CF06B]" />
                <span className="hidden sm:inline">{userVehicle.name}</span>
                <span>({userVehicle.connectorType})</span>
              </button>
            )}

            {/* Clear / Show All Stations button */}
            <button
              onClick={handleResetToAllStations}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] transition flex items-center gap-1.5 whitespace-nowrap"
              title="Clear nearby filter and show all stations"
            >
              <X className="w-3.5 h-3.5" />
              <span>Show All</span>
            </button>
          </div>
        </div>
      )}

      {/* Directory Search & Apple Segmented Controls (Single Unified Search Interface) */}
      {!nearbyMode && (
        <div className="mb-7 space-y-3.5">
          {/* Full-width breathable Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search station name, city, pincode, or operator (e.g. Kaloor, KSEB, Kozhikode)..."
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#121513] border border-white/[0.08] text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-white/25 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Segmented Control Row (Unclipped, full breathing room) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] p-1 rounded-full overflow-x-auto no-scrollbar max-w-full">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition whitespace-nowrap flex-shrink-0 ${
                  activeFilter === 'all'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                All Stations ({totalCount})
              </button>
              <button
                onClick={() => setActiveFilter('fast')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition whitespace-nowrap flex-shrink-0 ${
                  activeFilter === 'fast'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Public Corridors
              </button>
              <button
                onClick={() => setActiveFilter('community')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition whitespace-nowrap flex-shrink-0 ${
                  activeFilter === 'community'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Community Hosts
              </button>
            </div>
          </div>

          {/* City Filter Pills (Clean single scrollable strip on mobile, single row on desktop) */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Kollam', 'Kannur', 'Alappuzha', 'Kottayam'].map(
              (city) => {
                const isSelected = searchQuery.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    onClick={() => handleHubClick(city)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition whitespace-nowrap flex-shrink-0 ${
                      isSelected
                        ? 'bg-white text-black'
                        : 'bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
                    }`}
                  >
                    {city}
                  </button>
                );
              }
            )}
          </div>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-[#111412] border border-white/[0.07] rounded-[24px] p-6 min-h-[212px] animate-pulse flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className="h-3 w-24 bg-white/[0.06] rounded-full" />
                <div className="h-3 w-14 bg-white/[0.05] rounded-full" />
              </div>
              <div className="space-y-2 my-5">
                <div className="h-5 bg-white/[0.06] rounded-lg w-3/4" />
                <div className="h-3.5 bg-white/[0.04] rounded-lg w-1/2" />
              </div>
              <div className="flex items-end justify-between">
                <div className="space-y-2">
                  <div className="h-7 w-20 bg-white/[0.06] rounded-lg" />
                  <div className="h-3 w-28 bg-white/[0.04] rounded-full" />
                </div>
                <div className="flex gap-1.5">
                  <div className="w-9 h-9 rounded-full bg-white/[0.05]" />
                  <div className="w-24 h-9 rounded-full bg-white/[0.05]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-[#0D100E] border border-red-500/20 rounded-3xl p-8 text-center max-w-md mx-auto my-12">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">Station Discovery Error</h3>
          <p className="text-xs text-zinc-400 mt-1 mb-4">{error}</p>
          <button
            onClick={() => (nearbyMode && userLocation ? fetchNearbyStations(userLocation.latitude, userLocation.longitude, radiusKm) : fetchStations())}
            className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && stations.length === 0 && (
        <div className="bg-[#0D100E] border border-white/[0.08] rounded-3xl p-10 sm:p-14 text-center max-w-lg mx-auto my-12 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-[#8CF06B]/15 border border-[#8CF06B]/30 flex items-center justify-center text-[#8CF06B] mx-auto mb-4">
            <Zap className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">
            {nearbyMode ? `No Stations within ${radiusKm} km` : 'No Stations Found'}
          </h3>
          <p className="text-zinc-400 text-sm mt-2 leading-relaxed">
            {nearbyMode
              ? `We could not find any active EV charging stations within ${radiusKm} km of ${userLocation?.label || 'this location'}. Try expanding the search radius or exploring another hub.`
              : searchQuery
              ? `No charging stations match "${searchQuery}". Try a different locality or clear filters.`
              : 'No charging stations loaded yet. Click below to synchronize verified EV stations across Kerala.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {nearbyMode ? (
              <>
                <button
                  onClick={() => handleRadiusChange(25)}
                  className="px-5 py-2.5 rounded-full bg-[#8CF06B] hover:bg-[#9ef581] text-black text-xs font-semibold transition"
                >
                  Expand to 25 km
                </button>
                <button
                  onClick={() => handleRadiusChange(50)}
                  className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
                >
                  Expand to 50 km
                </button>
                <button
                  onClick={handleResetToAllStations}
                  className="px-5 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/10 text-zinc-300 text-xs font-medium transition"
                >
                  Browse All Kerala Stations
                </button>
              </>
            ) : searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
              >
                Clear Search Query
              </button>
            ) : (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                  fetchStations('', 'all');
                }}
                className="px-6 py-2.5 rounded-full bg-[#8CF06B] hover:bg-[#9ef581] text-black text-xs font-semibold transition"
              >
                Reset Filters & Search
              </button>
            )}
          </div>
        </div>
      )}

      {/* Station Cards Grid */}
      {!loading && !error && stations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
            <span>
              {stations.length} {nearbyMode ? `nearby stations within ${radiusKm} km` : 'charging stations'}
            </span>
            {nearbyMode && (
              <span className="hidden sm:flex text-[11px] text-zinc-500 items-center gap-1">
                <Info className="w-3 h-3 text-[#8CF06B]" />
                <span>Ranked by distance, compatibility &amp; power</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {stations.map((st) => (
              <AppleStationCard
                key={st.id}
                station={st}
                isFavourite={favouriteIds.has(st.id)}
                onToggleFavourite={() => toggleFavourite(st)}
                userVehicle={userVehicle}
              />
            ))}
          </div>
        </div>
      )}

      {/* Privacy Notice Footer */}
      <div className="mt-12 text-center text-[11px] text-zinc-500 font-mono">
        Privacy Protection: We use your location strictly in your browser to calculate driving distances to nearby charging stations. Your exact coordinates are never stored on our servers.
      </div>
    </div>
  );
};
