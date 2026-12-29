import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchPlaces, getPlaceDetails, getPlaceTips } from '../lib/places';
import { geocodePlace } from '../lib/geocoding';
import useAppStore from '../store/useAppStore';

const CATEGORIES = [
  { id: '', label: 'All', query: '' },
  { id: '16000', label: 'Landmarks', query: 'landmarks' },
  { id: '13000', label: 'Food & Drink', query: 'restaurants' },
  { id: '19014', label: 'Hotels', query: 'hotels' },
  { id: '16032', label: 'Museums', query: 'museums' },
  { id: '16019', label: 'Nature', query: 'parks' },
  { id: '10000', label: 'Arts', query: 'art' },
  { id: '18000', label: 'Shopping', query: 'shopping' },
];

function StarRating({ rating, max = 10 }) {
  const normalized = (rating / max) * 5;
  return (
    <div className="flex items-center gap-1 text-secondary">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className="material-symbols-outlined text-sm" style={{ fontVariationSettings: i <= Math.round(normalized) ? "'FILL' 1" : "'FILL' 0" }}>star</span>
      ))}
      <span className="font-label-sm ml-1">{(rating / 2).toFixed(1)}</span>
    </div>
  );
}

function PlaceDetailModal({ place, onClose }) {
  const [details, setDetails] = useState(null);
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toggleSavePlace, savedPlaces } = useAppStore();
  const isSaved = savedPlaces.some(p => p.fsq_id === place.fsq_id);

  useEffect(() => {
    const load = async () => {
      try {
        const [det, tipsData] = await Promise.all([
          getPlaceDetails(place.fsq_id),
          getPlaceTips(place.fsq_id, 8),
        ]);
        setDetails(det);
        setTips(tipsData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [place.fsq_id]);

  const categories = place.categories?.map(c => c.name).join(', ') || 'Place';
  const addr = place.location?.formatted_address || place.location?.address || '';

  return (
    <motion.div
      className="fixed inset-0 z-[100] bg-primary/60 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-surface-container-lowest w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl flex flex-col"
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.96 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant/30 p-6 flex justify-between items-start z-10">
          <div>
            <h2 className="font-h2 text-h2 text-primary">{place.name}</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="bg-primary-fixed text-on-primary-fixed font-label-sm px-2 py-1 rounded-md">{categories}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              className={`p-2 rounded-full border transition-colors flex items-center justify-center ${isSaved ? 'bg-error-container text-on-error-container border-error-container' : 'bg-surface text-on-surface border-outline-variant hover:bg-surface-variant'}`}
              onClick={() => toggleSavePlace(place)}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>favorite</span>
            </button>
            <button className="p-2 rounded-full bg-surface text-on-surface border border-outline-variant hover:bg-surface-variant transition-colors flex items-center justify-center" onClick={onClose}>
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-6">
          {addr && (
            <div className="flex items-start gap-2 text-on-surface-variant bg-surface-container-low p-3 rounded-lg">
              <span className="material-symbols-outlined text-secondary text-[20px]">location_on</span>
              <span className="font-body-md text-body-md">{addr}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <span className="material-symbols-outlined animate-spin text-secondary text-4xl">refresh</span>
              <span className="text-on-surface-variant">Loading details & reviews...</span>
            </div>
          ) : (
            <>
              {details?.rating && (
                <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col sm:flex-row gap-6 items-center">
                  <div className="flex flex-col items-center">
                    <div className="flex items-baseline gap-1">
                      <span className="font-h1 text-h1 text-primary">{(details.rating / 2).toFixed(1)}</span>
                      <span className="font-body-md text-on-surface-variant">/5</span>
                    </div>
                    <StarRating rating={details.rating} />
                  </div>
                  <div className="flex-1 flex flex-col gap-2 w-full sm:w-auto">
                    {details.stats?.total_ratings && (
                      <div className="flex items-center gap-2 text-on-surface-variant font-body-sm">
                        <span className="material-symbols-outlined text-[16px]">group</span>
                        {details.stats.total_ratings.toLocaleString()} ratings
                      </div>
                    )}
                    {details.popularity && (
                      <div className="flex items-center gap-2 text-on-surface-variant font-body-sm">
                        <span className="material-symbols-outlined text-[16px]">trending_up</span>
                        Popularity: {(details.popularity * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {details?.hours?.display && (
                  <div className="flex gap-3 text-on-surface-variant">
                    <span className="material-symbols-outlined text-secondary">schedule</span>
                    <div>
                      <div className="font-label-sm text-outline">Hours</div>
                      <div className="font-body-md text-on-surface">{details.hours.display}</div>
                    </div>
                  </div>
                )}
                {details?.tel && (
                  <div className="flex gap-3 text-on-surface-variant">
                    <span className="material-symbols-outlined text-secondary">phone</span>
                    <div>
                      <div className="font-label-sm text-outline">Phone</div>
                      <div className="font-body-md text-on-surface">{details.tel}</div>
                    </div>
                  </div>
                )}
                {details?.website && (
                  <div className="flex gap-3 text-on-surface-variant">
                    <span className="material-symbols-outlined text-secondary">language</span>
                    <div>
                      <div className="font-label-sm text-outline">Website</div>
                      <a href={details.website} target="_blank" rel="noreferrer" className="font-body-md text-secondary hover:underline">Visit website</a>
                    </div>
                  </div>
                )}
                {details?.price && (
                  <div className="flex gap-3 text-on-surface-variant">
                    <span className="material-symbols-outlined text-secondary">payments</span>
                    <div>
                      <div className="font-label-sm text-outline">Price Level</div>
                      <div className="font-body-md text-on-surface">{'$'.repeat(details.price)}</div>
                    </div>
                  </div>
                )}
              </div>

              {details?.description && (
                <div className="bg-surface-container-lowest border-l-4 border-secondary pl-4 py-2 mt-2">
                  <p className="font-body-md text-on-surface-variant italic">{details.description}</p>
                </div>
              )}

              {tips.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-h3 text-h3 text-primary mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary">forum</span>
                    Traveler Reviews
                  </h3>
                  <div className="space-y-4">
                    {tips.map((tip, i) => (
                      <div key={tip.id || i} className="bg-surface-container border border-outline-variant/20 rounded-xl p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-md">
                              {tip.user?.name?.[0] || '?'}
                            </div>
                            <div>
                              <div className="font-label-md text-on-surface">{tip.user?.name || 'Anonymous Traveler'}</div>
                              {tip.created_at && <div className="font-label-sm text-outline">{new Date(tip.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}</div>}
                            </div>
                          </div>
                          {tip.agree_count > 0 && <span className="text-secondary font-label-sm bg-secondary-fixed/50 px-2 py-1 rounded-md">👍 {tip.agree_count}</span>}
                        </div>
                        <p className="font-body-md text-on-surface-variant mt-2">{tip.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tips.length === 0 && !loading && (
                <div className="py-8 flex flex-col items-center justify-center text-outline text-center">
                  <span className="material-symbols-outlined text-4xl mb-2 opacity-50">speaker_notes_off</span>
                  <p>No reviews available yet for this place.</p>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function PlaceCard({ place, onViewDetails, isLarge }) {
  const { toggleSavePlace, savedPlaces } = useAppStore();
  const isSaved = savedPlaces.some(p => p.fsq_id === place.fsq_id);
  const category = place.categories?.[0]?.name || 'Place';
  const addr = place.location?.formatted_address || place.location?.locality || '';

  if (isLarge) {
    return (
      <div 
        className="md:col-span-8 bg-surface-container-lowest/90 backdrop-blur-md border border-inverse-primary/30 rounded-xl overflow-hidden shadow-[0px_12px_32px_rgba(47,65,86,0.05)] relative flex flex-col sm:flex-row group cursor-pointer hover:shadow-[0px_16px_40px_rgba(47,65,86,0.08)] transition-all duration-300"
        onClick={() => onViewDetails(place)}
      >
        <div className="w-full sm:w-5/12 h-64 sm:h-auto relative bg-slate-200">
          <img 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
            src={`https://source.unsplash.com/800x600/?${encodeURIComponent(category.toLowerCase())}`}
            alt={category} 
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
        <div className="p-6 flex flex-col justify-between w-full sm:w-7/12 bg-surface-container-lowest/90 z-10 relative">
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm px-2.5 py-1 rounded-md">{category}</span>
              <button 
                className={`transition-colors p-1 -mr-2 -mt-2 rounded-full ${isSaved ? 'text-error' : 'text-outline hover:text-primary'}`}
                onClick={(e) => { e.stopPropagation(); toggleSavePlace(place); }}
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>bookmark</span>
              </button>
            </div>
            <h2 className="font-h2 text-h2 text-primary mb-2 line-clamp-1">{place.name}</h2>
            {addr && <p className="font-body-sm text-body-sm text-on-surface-variant mb-6 line-clamp-2">{addr}</p>}
          </div>
          <div className="flex items-center gap-6 border-t border-surface-variant pt-4">
            {place.distance && (
              <div className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="material-symbols-outlined text-sm">directions_walk</span>
                <span className="font-label-sm text-label-sm">{(place.distance / 1000).toFixed(1)} km</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="md:col-span-4 bg-surface-container-lowest/90 backdrop-blur-md border border-inverse-primary/30 rounded-xl overflow-hidden shadow-[0px_12px_32px_rgba(47,65,86,0.05)] flex flex-col group cursor-pointer hover:shadow-[0px_16px_40px_rgba(47,65,86,0.08)] transition-all duration-300"
      onClick={() => onViewDetails(place)}
    >
      <div className="h-48 relative bg-slate-200 overflow-hidden">
        <img 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
          src={`https://source.unsplash.com/800x600/?${encodeURIComponent(category.toLowerCase())}`}
          alt={category} 
          onError={(e) => { e.target.style.display = 'none'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10 pointer-events-none"></div>
      </div>
      <div className="p-5 flex flex-col flex-grow justify-between bg-surface-container-lowest/90 z-10 relative">
        <div>
          <div className="flex justify-between items-start mb-3">
            <span className="bg-secondary-fixed-dim text-on-secondary-fixed font-label-sm text-label-sm px-2.5 py-1 rounded-md">{category}</span>
            <button 
              className={`transition-colors p-1 -mr-2 -mt-2 rounded-full ${isSaved ? 'text-error' : 'text-outline hover:text-primary'}`}
              onClick={(e) => { e.stopPropagation(); toggleSavePlace(place); }}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>bookmark</span>
            </button>
          </div>
          <h3 className="font-h3 text-h3 text-primary mb-1 line-clamp-1">{place.name}</h3>
          {addr && <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 line-clamp-2">{addr}</p>}
        </div>
        
        <div className="flex items-center gap-4 border-t border-surface-variant pt-3 mt-auto">
          {place.distance && (
            <div className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="material-symbols-outlined text-sm">directions_walk</span>
              <span className="font-label-sm text-label-sm">{(place.distance / 1000).toFixed(1)} km</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Discovery() {
  const { userLocation, userCity } = useAppStore();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState(userCity || '');
  const [category, setCategory] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleCategoryChange = useCallback((catId) => {
    setCategory(catId);
    if (location.trim()) {
      setTimeout(() => document.getElementById('discovery-search-btn')?.click(), 50);
    }
  }, [location]);

  const handleSearch = useCallback(async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!location.trim()) { setError('Please enter a location or use "Near Me"'); return; }
    setError(''); setLoading(true); setSearched(true);

    const activeCat = CATEGORIES.find(c => c.id === category);
    const effectiveQuery = activeCat?.query || query || 'tourist attractions';

    try {
      let ll = null;
      if (userLocation && (location === userCity || !isNaN(parseFloat(location)))) {
        ll = `${userLocation.lat},${userLocation.lon}`;
      } else {
        const geoResults = await geocodePlace(location);
        if (geoResults.length > 0) ll = `${geoResults[0].lat},${geoResults[0].lon}`;
      }

      const searchParams = { query: effectiveQuery, categories: category || undefined, near: location, limit: 20, radius: 10000 };
      if (ll) searchParams.ll = ll;

      const places = await searchPlaces(searchParams);
      if (places.length === 0) setError('No places found. Try a broader search.');
      setResults(places);
    } catch (err) {
      setError(`Search failed: ${err.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  }, [query, location, category, userLocation, userCity]);

  useEffect(() => {
    if (userCity && !location) setLocation(userCity);
  }, [userCity]);

  const useMyLocation = () => {
    if (userCity) setLocation(userCity);
    else if (userLocation) setLocation(`${userLocation.lat.toFixed(4)}, ${userLocation.lon.toFixed(4)}`);
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-8">
      {/* Header */}
      <section className="mb-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-secondary-fixed text-on-secondary-fixed rounded-full mb-4">
          <span className="material-symbols-outlined text-sm">explore</span>
          <span className="font-label-md text-label-md">Discover new places</span>
        </div>
        <h1 className="font-h1 text-h1 text-primary mb-2">Discovery</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">Search any destination to find top-rated places.</p>
      </section>

      {/* Search Form */}
      <section className="bg-surface-container-lowest/80 backdrop-blur-md border border-inverse-primary/40 rounded-xl p-6 shadow-[0px_12px_32px_rgba(47,65,86,0.06)]">
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="font-label-md text-primary">Location</label>
                {(userLocation || userCity) && (
                  <button type="button" className="text-secondary hover:text-primary font-label-sm flex items-center gap-1" onClick={useMyLocation}>
                    <span className="material-symbols-outlined text-[14px]">my_location</span> Near Me
                  </button>
                )}
              </div>
              <input 
                className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md text-on-surface focus:outline-none focus:border-secondary transition-colors"
                placeholder="e.g., Paris, Tokyo..."
                value={location}
                onChange={e => setLocation(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-label-md text-primary">Keywords</label>
              <input 
                className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md text-on-surface focus:outline-none focus:border-secondary transition-colors"
                placeholder="e.g., museums, restaurants..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 pt-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                className={`px-3 py-1.5 rounded-full font-label-sm border transition-colors ${category === cat.id ? 'bg-secondary text-on-secondary border-secondary' : 'bg-surface text-on-surface border-outline-variant hover:bg-surface-variant'}`}
                onClick={() => handleCategoryChange(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {error && <div className="text-error font-body-sm mt-2">{error}</div>}

          <div className="flex justify-end mt-2">
            <button id="discovery-search-btn" type="submit" className="bg-primary text-on-primary rounded-lg px-6 py-2 font-label-md hover:bg-primary-container transition-colors flex items-center gap-2" disabled={loading}>
              {loading ? <span className="material-symbols-outlined animate-spin">refresh</span> : <span className="material-symbols-outlined">search</span>}
              {loading ? 'Searching...' : 'Search Places'}
            </button>
          </div>
        </form>
      </section>

      {/* Results */}
      <section>
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div key="loading" className="flex flex-col items-center justify-center py-16 gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span className="material-symbols-outlined animate-spin text-secondary text-4xl">refresh</span>
              <span className="text-on-surface-variant font-body-lg">Discovering amazing places...</span>
            </motion.div>
          )}

          {!loading && searched && results.length === 0 && (
            <motion.div key="empty" className="flex flex-col items-center justify-center py-16 text-center gap-4 border-2 border-dashed border-outline-variant/50 rounded-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span className="material-symbols-outlined text-6xl text-outline-variant">search_off</span>
              <h3 className="font-h3 text-primary">No places found</h3>
              <p className="font-body-md text-on-surface-variant">Try a different location or search term</p>
            </motion.div>
          )}

          {!loading && results.length > 0 && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex justify-between items-end mb-6">
                <h2 className="font-h2 text-primary">{results.length} places found</h2>
                <span className="bg-secondary-fixed text-on-secondary-fixed font-label-sm px-3 py-1 rounded-full">{location}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {results.map((place, index) => (
                  <PlaceCard key={place.fsq_id} place={place} onViewDetails={setSelectedPlace} isLarge={index % 3 === 0} />
                ))}
              </div>
            </motion.div>
          )}

          {!searched && !loading && (
            <motion.div key="prompt" className="bg-tertiary-fixed border border-tertiary-fixed-dim rounded-xl p-6 flex flex-col md:flex-row gap-6 items-center md:items-start shadow-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-tertiary shrink-0">
                <span className="material-symbols-outlined text-[32px]">travel_explore</span>
              </div>
              <div className="text-center md:text-left">
                <h3 className="font-h3 text-tertiary mb-2">Where do you want to go?</h3>
                <p className="font-body-md text-on-tertiary-fixed-variant">Enter a city or destination above to discover top-rated places, read real traveler reviews, and save your favorites to build your perfect itinerary.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Place Detail Modal */}
      <AnimatePresence>
        {selectedPlace && (
          <PlaceDetailModal place={selectedPlace} onClose={() => setSelectedPlace(null)} />
        )}
      </AnimatePresence>
    </main>
  );
}
