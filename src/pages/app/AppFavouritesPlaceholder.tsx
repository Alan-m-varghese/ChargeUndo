import React, { useState, useEffect } from 'react';
import { Heart, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getStoredFavourites, toggleFavourite, FavouriteStation } from '../../utils/favourites';
import { AppleStationCard } from '../../components/stations/AppleStationCard';

export const AppFavouritesPlaceholder: React.FC = () => {
  const [favourites, setFavourites] = useState<FavouriteStation[]>([]);

  const loadFavourites = () => {
    setFavourites(getStoredFavourites());
  };

  useEffect(() => {
    loadFavourites();

    const handleUpdate = () => {
      loadFavourites();
    };

    window.addEventListener('chargeundo_favourites_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('chargeundo_favourites_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const handleRemove = (fav: FavouriteStation) => {
    toggleFavourite(fav);
    loadFavourites();
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white flex items-center gap-3">
            <span>My Favourites</span>
            {favourites.length > 0 && (
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
                {favourites.length} saved
              </span>
            )}
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm mt-1.5">
            Quickly access frequently visited charging stations and saved community hosts.
          </p>
        </div>

        {favourites.length > 0 && (
          <Link
            to="/app/explore"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-zinc-200 transition self-start sm:self-auto"
          >
            <Compass className="w-3.5 h-3.5 text-[#8CF06B]" />
            <span>Discover More Stations</span>
          </Link>
        )}
      </div>

      {favourites.length === 0 ? (
        <div className="bg-[#121513] border border-white/[0.07] rounded-[28px] p-10 sm:p-14 text-center max-w-lg mx-auto my-12">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mx-auto mb-4 text-[#8CF06B]">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold tracking-[-0.02em] text-white">No favourite stations saved yet</h3>
          <p className="text-zinc-400 text-sm mt-2 leading-relaxed">
            Click the heart icon on any charging station while exploring to bookmark it here for fast one-tap navigation.
          </p>

          <Link
            to="/app/explore"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#8CF06B] hover:bg-[#9ef581] text-black font-semibold text-sm transition"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Stations</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {favourites.map((station) => (
            <AppleStationCard
              key={station.id}
              station={station}
              isFavourite={true}
              onToggleFavourite={() => handleRemove(station)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
