import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Navigation } from 'lucide-react';
import { ListingType, NearbyStationRecord, PricingType, StationRecord, Vehicle } from '../../types';
import { FavouriteStation } from '../../utils/favourites';
import { getGoogleMapsDirectionsUrl } from '../../utils/geolocation';
import {
  formatCleanLocation,
  formatDistanceLabel,
  formatPowerReadout,
  formatStationSpecLine,
  getVerificationBadgeInfo,
} from '../../utils/formatStation';

type CardStation = (StationRecord | NearbyStationRecord | FavouriteStation) & {
  recommendation_badge?: string | null;
  recommendation_reason?: string;
  listing_type?: ListingType;
  connectors?: StationRecord['connectors'];
  price?: number | null;
  pricing_type?: PricingType;
  operating_hours?: string;
  distance_km?: number | null;
};

interface AppleStationCardProps {
  station: CardStation;
  isFavourite: boolean;
  onToggleFavourite: (station: CardStation) => void;
  userVehicle?: Vehicle | null;
}

export const AppleStationCard: React.FC<AppleStationCardProps> = ({
  station,
  isFavourite,
  onToggleFavourite,
  userVehicle,
}) => {
  const navigate = useNavigate();
  const isCommunity = station.listing_type === 'community';
  const accentColor = isCommunity ? '#39DCA8' : '#8CF06B';

  const operatorLabel =
    station.provider_name ||
    (isCommunity ? 'Community Host' : 'Public Network');

  const distanceLabel = formatDistanceLabel(station);
  const verification = getVerificationBadgeInfo(station.verification_status);

  // Clean, non-repetitive top-right status: distance when in Nearby mode, else verification
  const topRightLabel = distanceLabel || verification.label;
  const topRightDotColor = distanceLabel ? accentColor : verification.dotColor;

  // Deduplicate repeated trailing phrases like "Charging Station Charging Station"
  const cleanTitle = station.station_name.replace(
    /\b(Charging Station)\s+\1\b/i,
    '$1'
  );

  const cleanLocation = formatCleanLocation(station.address, station.city);
  const power = formatPowerReadout(station.charging_power_kw);
  const specLine = formatStationSpecLine({
    connectors: station.connectors,
    price: station.price ?? null,
    pricing_type: station.pricing_type ?? 'unknown',
    operating_hours: station.operating_hours ?? '24/7',
  });

  const directionsUrl = getGoogleMapsDirectionsUrl(station.latitude, station.longitude);

  const hasCompatiblePort =
    !!userVehicle?.connectorType &&
    !!station.connectors?.some((c) =>
      c.connector_type
        .toLowerCase()
        .includes(userVehicle.connectorType.toLowerCase().slice(0, 3))
    );

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    navigate(`/app/stations/${station.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative overflow-hidden rounded-[24px] bg-[#111412] hover:bg-[#151916] border border-white/[0.07] hover:border-white/[0.15] p-6 min-h-[212px] transition-all duration-300 flex flex-col justify-between cursor-pointer"
    >
      {/* Subtle photo backdrop only if verified photo exists */}
      {station.cover_image_url && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 overflow-hidden">
          <img
            src={station.cover_image_url}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#111412]/30 via-[#111412]/85 to-[#111412]" />
        </div>
      )}

      {/* Calm matte surface at rest; subtle Apple hover spotlight */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-56 h-56 rounded-full opacity-0 group-hover:opacity-20 blur-3xl transition-opacity duration-500"
        style={{ background: accentColor }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* 1. Top Eyebrow Row */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-zinc-400 truncate">
          {operatorLabel}
        </span>

        <div
          className="flex items-center gap-1.5 text-xs font-medium text-zinc-300 flex-shrink-0"
          title={`Verification status: ${verification.label}`}
        >
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{
              backgroundColor: topRightDotColor,
              boxShadow:
                distanceLabel || station.verification_status === 'verified'
                  ? `0 0 6px ${topRightDotColor}`
                  : undefined,
            }}
          />
          <span>{topRightLabel}</span>
        </div>
      </div>

      {/* 2. Title & Clean Location */}
      <div className="relative z-10 mt-5 flex-1">
        <Link to={`/app/stations/${station.id}`} className="block">
          <h3 className="text-lg sm:text-[19px] font-semibold tracking-[-0.02em] text-white group-hover:text-[#8CF06B] transition-colors leading-snug line-clamp-2">
            {cleanTitle}
          </h3>
        </Link>
        <p className="text-xs text-zinc-400 mt-1.5 line-clamp-1 font-normal">
          {cleanLocation}
        </p>

        {hasCompatiblePort && (
          <p className="text-[11px] font-medium text-[#8CF06B] mt-1.5 line-clamp-1">
            Compatible with {userVehicle?.name}
          </p>
        )}
      </div>

      {/* 3. Hero Power Metric + Clean Actions */}
      <div className="relative z-10 mt-6 flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-semibold tracking-[-0.04em] text-white tabular-nums">
              {power.value}
            </span>
            <span className="text-sm font-medium text-zinc-400">
              {power.unit}
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1 truncate">
            {specLine}
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavourite(station)}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
              isFavourite
                ? 'bg-red-500/15 border-red-500/35 text-red-400 hover:bg-red-500/25'
                : 'bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white hover:bg-white/[0.1]'
            }`}
            title={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavourite ? 'fill-red-400 text-red-400' : ''}`} />
          </button>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3.5 rounded-full bg-white/[0.07] hover:bg-white text-white hover:text-black border border-white/[0.09] text-xs font-medium flex items-center gap-1.5 transition-all duration-200"
            title="Open directions in Google Maps"
          >
            <Navigation className="w-3 h-3" />
            <span>Directions</span>
          </a>
        </div>
      </div>
    </div>
  );
};
