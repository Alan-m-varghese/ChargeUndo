import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Navigation } from 'lucide-react';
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
  const isCommunity = station.listing_type === 'community';
  const accentColor = isCommunity ? '#39DCA8' : '#8CF06B';

  const operatorLabel =
    station.provider_name ||
    (isCommunity ? 'Community Host' : 'Public Network');

  const distanceLabel = formatDistanceLabel(station);
  const verification = getVerificationBadgeInfo(station.verification_status);

  // Top-right status: show distance or recommendation in nearby mode, otherwise verification state
  const topRightLabel = distanceLabel
    ? station.recommendation_badge
      ? `${distanceLabel} · ${station.recommendation_badge}`
      : `${distanceLabel} away`
    : verification.label;

  const topRightDotColor = distanceLabel ? accentColor : verification.dotColor;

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

  return (
    <div className="group relative overflow-hidden rounded-[28px] bg-[#121513] border border-white/[0.07] hover:border-white/[0.16] p-6 sm:p-7 min-h-[268px] transition-all duration-500 flex flex-col justify-between">
      {/* Subtle ambient photo backdrop only when a verified station photo exists */}
      {station.cover_image_url && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
          <img
            src={station.cover_image_url}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover opacity-25 group-hover:opacity-35 group-hover:scale-105 transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#121513]/30 via-[#121513]/85 to-[#121513]" />
        </div>
      )}

      {/* Subtle Apple-style ambient radial glow & top specular hairline */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-20 group-hover:opacity-35 blur-3xl transition-opacity duration-500"
        style={{ background: accentColor }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      {/* Top Eyebrow Row */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400 truncate">
          {operatorLabel}
        </span>

        <div
          className="flex items-center gap-2 text-xs font-medium text-zinc-300 flex-shrink-0"
          title={`Verification status: ${verification.label}`}
        >
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{
              backgroundColor: topRightDotColor,
              boxShadow: `0 0 8px ${topRightDotColor}`,
            }}
          />
          <span>{topRightLabel}</span>
        </div>
      </div>

      {/* Title & Clean Location Block */}
      <div className="relative z-10 mt-6 flex-1">
        <Link to={`/app/stations/${station.id}`} className="block group/title">
          <h3 className="text-xl font-semibold tracking-[-0.02em] text-white group-hover/title:text-[#8CF06B] transition-colors leading-snug line-clamp-2">
            {station.station_name}
          </h3>
        </Link>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 line-clamp-1 font-normal">
          {cleanLocation}
        </p>

        {(station.recommendation_reason || hasCompatiblePort) && (
          <p className="text-[11px] font-medium text-[#8CF06B] mt-2 line-clamp-1">
            {station.recommendation_reason || `Compatible with ${userVehicle?.name}`}
          </p>
        )}
      </div>

      {/* Bottom Hero Power Metric + Inline Spec + Minimal Circular Actions */}
      <div className="relative z-10 mt-7 flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-white tabular-nums">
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
                : 'bg-white/[0.05] border-white/[0.08] text-zinc-400 hover:text-white hover:bg-white/[0.1]'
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
            className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] hover:bg-[#8CF06B] hover:border-[#8CF06B] text-zinc-300 hover:text-black flex items-center justify-center transition"
            title="Directions in Google Maps"
            aria-label={`Get directions to ${station.station_name}`}
          >
            <Navigation className="w-3.5 h-3.5" />
          </a>

          <Link
            to={`/app/stations/${station.id}`}
            className="w-9 h-9 rounded-full bg-white/[0.07] border border-white/[0.09] hover:bg-white text-white hover:text-black flex items-center justify-center transition-all duration-300"
            title="View station details"
            aria-label={`View details for ${station.station_name}`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
