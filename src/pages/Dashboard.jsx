import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../store/useAppStore';

export default function Dashboard() {
  const { profile, trips, fetchTrips, setActiveTrip, savedPlaces } = useAppStore();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      await fetchTrips();
      setLoading(false);
    };
    load();
  }, []);

  const activeTrips = trips.filter(t => new Date(t.end_date) >= new Date());
  
  const handleTripClick = (trip) => {
    setActiveTrip(trip);
    navigate('/planner');
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <span className="material-symbols-outlined animate-spin text-primary text-4xl">refresh</span>
      <span className="text-on-surface-variant">Loading your dashboard...</span>
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto px-margin md:px-xl py-xl">
      {/* Search Hero Section */}
      <section className="mb-2xl">
        <h1 className="font-h1 text-h1 text-primary mb-md">Where to next, {profile?.display_name?.split(' ')[0] || 'Traveler'}?</h1>
        <div className="relative glass-card rounded-xl p-sm flex items-center gap-sm">
          <span className="material-symbols-outlined text-secondary ml-sm">search</span>
          <input 
            className="w-full bg-transparent border-none focus:ring-0 text-on-surface font-body-lg text-body-lg placeholder:text-outline-variant py-2 outline-none" 
            placeholder="Search destinations, flights, hotels..." 
            type="text" 
          />
          <button 
            className="bg-primary text-on-primary rounded-lg px-lg py-sm font-label-md text-label-md hover:bg-primary-container transition-colors"
            onClick={() => navigate('/discovery')}
          >
            Search
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
        {/* Main Content Area */}
        <div className="md:col-span-8 flex flex-col gap-2xl">
          
          {/* Your Next Trip Status Card */}
          <section>
            <div className="flex justify-between items-end mb-lg">
              <h2 className="font-h2 text-h2 text-primary">Your Next Trip</h2>
              <button 
                className="font-label-md text-label-md text-secondary hover:text-primary transition-colors flex items-center gap-xs"
                onClick={() => navigate('/planner')}
              >
                View Itinerary <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>
            
            {activeTrips.length === 0 ? (
              <div className="glass-card rounded-xl p-xl flex flex-col items-center justify-center text-center gap-md">
                <span className="material-symbols-outlined text-6xl text-outline-variant">travel_explore</span>
                <h3 className="font-h3 text-h3 text-primary">No upcoming trips</h3>
                <p className="font-body-md text-on-surface-variant">Create your first trip to get started!</p>
                <button 
                  className="mt-sm bg-primary text-on-primary rounded-lg px-lg py-3 font-label-md text-label-md hover:bg-primary-container transition-colors flex items-center gap-2"
                  onClick={() => navigate('/planner')}
                >
                  <span className="material-symbols-outlined">add</span> Plan a Trip
                </button>
              </div>
            ) : (
              <div 
                className="glass-card rounded-xl overflow-hidden relative group cursor-pointer"
                onClick={() => handleTripClick(activeTrips[0])}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-tertiary-fixed to-primary-fixed opacity-40 z-0"></div>
                <div className="relative z-10 p-xl flex flex-col md:flex-row gap-xl items-center">
                  <div className="w-full md:w-1/3 aspect-square rounded-lg overflow-hidden shrink-0 bg-slate-200">
                    <img 
                      alt="Trip Destination" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      src="https://lh3.googleusercontent.com/aida/ADBb0ugJL8C93PEcroHr2tGX2lqJ6ZDu-YSG51WgIa3at2y2sBcNz--G14rsVffAgWVFbV9BnmsKN3hgxwX5PGDMLfzToH7f6bCSh2HagmBIlJitCRk7Ebom-q3Z5Io6_EC-6wO_Q5IEZtrh6AT9_Er6_tD5_dKVoX605lKy8SUJlfQbV66BEaX3wvPoereHo8mNqUgyZTLx94poo5xOmIMwzCdviroIeQ2A8SJzlXP42cL8xjlDBOEB-XGGK8UyfBXdfv0c--26ziByaw" 
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between w-full h-full">
                    <div>
                      <div className="flex items-center gap-sm mb-sm">
                        <span className="bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm px-2 py-1 rounded-md uppercase tracking-wider">Upcoming</span>
                        <span className="text-surface-tint font-body-sm text-body-sm flex items-center gap-xs">
                          <span className="material-symbols-outlined text-sm">schedule</span> {new Date(activeTrips[0].start_date).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-h3 text-h3 text-primary mb-xs">{activeTrips[0].title}</h3>
                      <p className="text-on-surface-variant font-body-md text-body-md mb-lg">
                        {activeTrips[0].destination} • {activeTrips[0].waypoints?.length || 0} stops
                      </p>
                    </div>
                    
                    {activeTrips[0].waypoints?.length > 0 && (
                      <div className="space-y-sm">
                        <div className="flex items-center gap-md">
                          <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-primary text-sm">location_on</span>
                          </div>
                          <div className="flex-1">
                            <p className="font-label-sm text-label-sm text-outline">First Stop</p>
                            <p className="font-body-sm text-body-sm text-on-surface font-medium line-clamp-1">{activeTrips[0].waypoints[0].name}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Suggested For You Bento Grid */}
          <section>
            <h2 className="font-h2 text-h2 text-primary mb-lg">Suggested for You</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div 
                className="glass-card rounded-xl overflow-hidden relative group md:col-span-2 min-h-[280px] cursor-pointer"
                onClick={() => navigate('/discovery')}
              >
                <img alt="Alps Skiing" className="absolute inset-0 w-full h-full object-cover z-0 group-hover:scale-105 transition-transform duration-700" src="https://lh3.googleusercontent.com/aida/ADBb0ug-VlYJMYk-SBeCj0UtN7EqQ45oBde8Yg2gLRcl0h2i6sMnqgjMC3AzFo0E3xfFcqHluD6ldRJyvO_3Zp-ijQx9xd9eIJvO0SIQ-omaAf0p9MScWggqXCb5YsSoGQN7T5cy-FcRA4OYjnxlmBwTVJMd0rIz9lFRXFVu_rAgz3GJ0OejHUaJvLRJQ7tAvm2yDDdeiOC9ZU5gyZ8bExqKizJ9mN8ydYN7C9zhb_CWzAvF6_MUWE9vuqW7xnPjj_gKdu20-UJRW3C4PQ" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent z-10"></div>
                <div className="absolute bottom-0 left-0 w-full p-xl z-20 text-white">
                  <span className="bg-white/20 backdrop-blur-md text-white font-label-sm text-label-sm px-2 py-1 rounded-md mb-sm inline-block border border-white/30">Winter Getaways</span>
                  <h3 className="font-h3 text-h3 mb-xs text-white">Swiss Alps Escapes</h3>
                  <p className="font-body-sm text-body-sm text-white/80 max-w-md">Discover premium ski resorts and cozy chalets for your next winter adventure.</p>
                </div>
              </div>
              
              <div className="glass-card rounded-xl p-lg flex flex-col justify-between hover:-translate-y-1 transition-transform cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-secondary-fixed flex items-center justify-center mb-md text-secondary">
                  <span className="material-symbols-outlined">restaurant</span>
                </div>
                <div>
                  <h4 className="font-label-md text-label-md text-primary mb-xs">Culinary Tours</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Explore local flavors globally.</p>
                </div>
              </div>
              
              <div className="glass-card rounded-xl p-lg flex flex-col justify-between hover:-translate-y-1 transition-transform cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-tertiary-fixed flex items-center justify-center mb-md text-tertiary">
                  <span className="material-symbols-outlined">spa</span>
                </div>
                <div>
                  <h4 className="font-label-md text-label-md text-primary mb-xs">Wellness Retreats</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Recharge in secluded nature resorts.</p>
                </div>
              </div>
            </div>
          </section>

        </div>

        {/* Sidebar */}
        <aside className="md:col-span-4 flex flex-col gap-xl">
          
          {/* Quick Actions */}
          <div className="glass-card rounded-xl p-lg">
            <h3 className="font-label-md text-label-md text-primary mb-md uppercase tracking-wider">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-sm">
              <button 
                className="flex flex-col items-center justify-center gap-sm p-md rounded-lg hover:bg-surface-container transition-colors border border-outline-variant/30"
                onClick={() => navigate('/planner')}
              >
                <span className="material-symbols-outlined text-secondary">add_circle</span>
                <span className="font-label-sm text-label-sm text-on-surface">New Trip</span>
              </button>
              <button 
                className="flex flex-col items-center justify-center gap-sm p-md rounded-lg hover:bg-surface-container transition-colors border border-outline-variant/30"
                onClick={() => navigate('/discovery')}
              >
                <span className="material-symbols-outlined text-secondary">explore</span>
                <span className="font-label-sm text-label-sm text-on-surface">Discover</span>
              </button>
            </div>
          </div>

          {/* Stats Widget */}
          <div className="glass-card rounded-xl p-lg bg-gradient-to-br from-surface-container-lowest to-surface-container-low">
            <h3 className="font-label-md text-label-md text-primary mb-md uppercase tracking-wider">Your Travel Stats</h3>
            <div className="space-y-md">
              <div className="flex justify-between items-center border-b border-outline-variant/30 pb-sm">
                <span className="text-on-surface-variant text-body-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">flight</span> Total Trips
                </span>
                <span className="font-h3 text-primary">{trips.length}</span>
              </div>
              <div className="flex justify-between items-center border-b border-outline-variant/30 pb-sm">
                <span className="text-on-surface-variant text-body-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">bookmark</span> Saved Places
                </span>
                <span className="font-h3 text-secondary">{savedPlaces.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant text-body-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">place</span> Places Explored
                </span>
                <span className="font-h3 text-tertiary">
                  {trips.reduce((acc, t) => acc + (t.waypoints?.length || 0), 0)}
                </span>
              </div>
            </div>
          </div>

        </aside>
      </div>
    </main>
  );
}
