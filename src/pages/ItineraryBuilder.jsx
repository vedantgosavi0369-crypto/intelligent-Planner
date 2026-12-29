import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { supabase } from '../lib/supabase';
import useAppStore from '../store/useAppStore';
import { optimizeWaypointOrder } from '../lib/routing';

const TRANSPORT_MODES = [
  { key: 'driving', icon: 'directions_car', label: 'Drive' },
  { key: 'walking', icon: 'directions_walk', label: 'Walk' },
  { key: 'transit', icon: 'directions_transit', label: 'Transit' },
];

function TripModal({ onClose, onCreated }) {
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, fetchTrips } = useAppStore();

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.from('trips').insert({
      user_id: user.id,
      title,
      destination,
      start_date: startDate,
      end_date: endDate,
      is_public: false,
    }).select().single();

    if (!error && data) {
      await fetchTrips();
      onCreated(data);
    }
    setLoading(false);
    onClose();
  };

  return (
    <motion.div className="fixed inset-0 z-[100] bg-primary/60 backdrop-blur-sm flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="bg-surface-container-lowest w-full max-w-lg rounded-2xl shadow-2xl p-6"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-h2 text-primary">Create New Trip</h2>
          <button className="p-2 rounded-full hover:bg-surface-container transition-colors text-on-surface-variant" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-primary">Trip Title</label>
            <input className="bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md focus:border-secondary focus:outline-none" placeholder="e.g., Golden Triangle India" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-primary">Destination</label>
            <input className="bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md focus:border-secondary focus:outline-none" placeholder="e.g., Rajasthan, India" value={destination} onChange={e => setDestination(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-primary">Start Date</label>
              <input className="bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md focus:border-secondary focus:outline-none" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-primary">End Date</label>
              <input className="bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md focus:border-secondary focus:outline-none" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
            </div>
          </div>
          <button type="submit" className="mt-2 bg-primary text-on-primary rounded-lg px-6 py-2.5 font-label-md hover:bg-primary-container transition-colors flex justify-center items-center gap-2" disabled={loading}>
            {loading ? <span className="material-symbols-outlined animate-spin">refresh</span> : <span className="material-symbols-outlined text-[18px]">add</span>}
            Create Trip
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

function AddWaypointModal({ tripId, onClose, onAdded, savedPlaces }) {
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [duration, setDuration] = useState(60);
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.from('waypoints').insert({
      trip_id: tripId,
      place_name: name,
      estimated_duration: `${duration} minutes`,
      status: 'planned',
      visit_order: Date.now(),
      lat: parseFloat(lat) || null,
      lon: parseFloat(lon) || null,
    }).select().single();

    if (!error && data) onAdded(data);
    setLoading(false);
    onClose();
  };

  const fillFromSaved = (place) => {
    setName(place.name);
    const geo = place.geocodes?.main;
    if (geo) { setLat(geo.latitude); setLon(geo.longitude); }
  };

  return (
    <motion.div className="fixed inset-0 z-[100] bg-primary/60 backdrop-blur-sm flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="bg-surface-container-lowest w-full max-w-lg rounded-2xl shadow-2xl p-6"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-h2 text-primary">Add Stop</h2>
          <button className="p-2 rounded-full hover:bg-surface-container transition-colors text-on-surface-variant" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {savedPlaces.length > 0 && (
          <div className="mb-6 border-b border-surface-dim pb-4">
            <p className="font-label-sm text-on-surface-variant flex items-center gap-1 mb-2">
              <span className="material-symbols-outlined text-[14px]">favorite</span>
              Add from saved places:
            </p>
            <div className="flex flex-wrap gap-2">
              {savedPlaces.map(p => (
                <button
                  key={p.fsq_id}
                  className="bg-surface-container hover:bg-surface-variant text-on-surface text-[12px] font-medium px-3 py-1.5 rounded-md transition-colors"
                  onClick={() => fillFromSaved(p)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleAdd} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-primary">Place Name</label>
            <input className="bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md focus:border-secondary focus:outline-none" placeholder="e.g., Eiffel Tower" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-primary">Lat (opt)</label>
              <input className="bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md focus:border-secondary focus:outline-none" type="number" step="any" value={lat} onChange={e => setLat(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-primary">Lon (opt)</label>
              <input className="bg-surface border border-outline-variant rounded-lg px-4 py-2 font-body-md focus:border-secondary focus:outline-none" type="number" step="any" value={lon} onChange={e => setLon(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-col gap-1 mt-2">
            <label className="font-label-md text-primary">Duration (min): {duration}</label>
            <input type="range" min={15} max={480} step={15} value={duration} onChange={e => setDuration(Number(e.target.value))} className="w-full accent-secondary" />
            <div className="flex justify-between text-[11px] text-on-surface-variant mt-1">
              <span>15 min</span><span>8 hrs</span>
            </div>
          </div>
          <button type="submit" className="mt-2 bg-primary text-on-primary rounded-lg px-6 py-2.5 font-label-md hover:bg-primary-container transition-colors flex justify-center items-center gap-2" disabled={loading}>
            {loading ? <span className="material-symbols-outlined animate-spin">refresh</span> : <span className="material-symbols-outlined text-[18px]">add</span>}
            Add Stop
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function ItineraryBuilder() {
  const { user, trips, activeTrip, setActiveTrip, fetchTrips, waypoints, setWaypoints, savedPlaces } = useAppStore();
  const [showTripModal, setShowTripModal] = useState(false);
  const [showWpModal, setShowWpModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transport, setTransport] = useState('driving');
  const [optimizing, setOptimizing] = useState(false);

  useEffect(() => {
    fetchTrips();
  }, []);

  useEffect(() => {
    if (activeTrip) loadWaypoints(activeTrip.id);
  }, [activeTrip]);

  const loadWaypoints = async (tripId) => {
    setLoading(true);
    const { data } = await supabase
      .from('waypoints')
      .select('*')
      .eq('trip_id', tripId)
      .order('visit_order', { ascending: true });
    setWaypoints(data || []);
    setLoading(false);
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    const items = Array.from(waypoints);
    const [reordered] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reordered);
    const updated = items.map((wp, i) => ({ ...wp, visit_order: i + 1 }));
    setWaypoints(updated);

    await Promise.all(updated.map(wp => supabase.from('waypoints').update({ visit_order: wp.visit_order }).eq('id', wp.id)));
  };

  const handleDeleteWp = async (id) => {
    await supabase.from('waypoints').delete().eq('id', id);
    setWaypoints(waypoints.filter(w => w.id !== id));
  };

  const handleToggleVisited = async (wp) => {
    const newStatus = wp.status === 'visited' ? 'planned' : 'visited';
    await supabase.from('waypoints').update({ status: newStatus }).eq('id', wp.id);
    setWaypoints(waypoints.map(w => w.id === wp.id ? { ...w, status: newStatus } : w));
  };

  const handleOptimize = async () => {
    if (waypoints.length < 3) return;
    setOptimizing(true);
    const wpsWithCoords = waypoints.filter(w => w.lat && w.lon);
    if (wpsWithCoords.length < 2) { setOptimizing(false); return; }

    const optimized = optimizeWaypointOrder(wpsWithCoords);
    const updatedFull = [
      ...optimized.map((wp, i) => ({ ...wp, visit_order: i + 1 })),
      ...waypoints.filter(w => !w.lat || !w.lon).map((wp, i) => ({ ...wp, visit_order: optimized.length + i + 1 })),
    ];
    setWaypoints(updatedFull);
    await Promise.all(updatedFull.map(wp => supabase.from('waypoints').update({ visit_order: wp.visit_order }).eq('id', wp.id)));
    setOptimizing(false);
  };

  const handleWaypointAdded = (wp) => {
    setWaypoints([...waypoints, wp]);
  };

  const visited = waypoints.filter(w => w.status === 'visited').length;

  return (
    <main className="flex-1 flex flex-col md:flex-row h-[calc(100vh-4rem)] relative overflow-hidden">
      
      {/* Left Panel: Itinerary Builder / Trip Selector */}
      <section className="w-full md:w-[45%] lg:w-[40%] h-full bg-surface-container-lowest border-r border-surface-dim flex flex-col overflow-y-auto pb-24 md:pb-0 z-10 shadow-[4px_0_24px_rgba(47,65,86,0.04)] relative">
        {!activeTrip ? (
          <div className="p-6 flex flex-col gap-4">
            <div className="flex justify-between items-center mb-4 border-b border-surface-dim pb-3">
              <h3 className="font-h3 text-primary">Your Trips</h3>
              <button className="bg-primary-container text-on-primary-container hover:bg-primary-container/90 px-3 py-1.5 rounded-lg font-label-sm transition-colors flex items-center gap-1" onClick={() => setShowTripModal(true)}>
                <span className="material-symbols-outlined text-[16px]">add</span> New
              </button>
            </div>
            
            <div className="flex flex-col gap-2">
              {trips.length === 0 ? (
                <p className="text-on-surface-variant font-body-sm text-center py-8">No trips yet. Create one!</p>
              ) : (
                trips.map(trip => (
                  <button
                    key={trip.id}
                    className="text-left p-4 rounded-xl transition-colors border bg-surface border-surface-dim hover:bg-surface-container"
                    onClick={() => setActiveTrip(trip)}
                  >
                    <div className="font-h3 text-[16px] mb-1 line-clamp-1">{trip.title}</div>
                    <div className="font-body-sm flex items-center gap-1 mb-2 text-on-surface-variant">
                      <span className="material-symbols-outlined text-[14px]">location_on</span> {trip.destination}
                    </div>
                    <div className="font-label-sm flex items-center gap-1 text-outline">
                      <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                      {new Date(trip.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Itinerary Header */}
            <div className="p-6 border-b border-surface-dim bg-surface-container-lowest sticky top-0 z-20">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="font-h2 text-on-surface">{activeTrip.title}</h1>
                  <p className="font-body-sm text-on-surface-variant mt-1">
                    {new Date(activeTrip.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(activeTrip.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="bg-surface-container hover:bg-surface-container-high text-on-surface p-2 rounded-lg transition-colors" onClick={() => setActiveTrip(null)}>
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                  <button className="bg-primary-container text-on-primary-container hover:bg-primary-container/90 px-4 py-2 rounded-lg font-label-md transition-colors flex items-center gap-2" onClick={() => setShowWpModal(true)}>
                    <span className="material-symbols-outlined text-[18px]">add</span> Stop
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-container-low p-3 rounded-xl border border-surface-dim mt-4">
                <div className="flex bg-surface-container-lowest border border-surface-dim rounded-lg overflow-hidden">
                  {TRANSPORT_MODES.map(({ key, icon, label }) => (
                    <button
                      key={key}
                      title={label}
                      className={`p-2 transition-colors flex items-center justify-center ${transport === key ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface'}`}
                      onClick={() => setTransport(key)}
                    >
                      <span className="material-symbols-outlined text-[18px]">{icon}</span>
                    </button>
                  ))}
                </div>
                <button className="bg-surface-container-lowest border border-surface-dim hover:bg-surface-container text-on-surface px-3 py-2 rounded-lg font-label-sm transition-colors flex items-center gap-1" onClick={handleOptimize} disabled={optimizing || waypoints.length < 3}>
                  {optimizing ? <span className="material-symbols-outlined animate-spin text-[16px]">refresh</span> : <span className="material-symbols-outlined text-[16px]">bolt</span>}
                  Optimize Route
                </button>
              </div>
            </div>

            {/* Timeline List */}
            <div className="p-6 relative flex-1">
              {waypoints.length > 0 && <div className="absolute left-[42px] top-8 bottom-8 w-0.5 bg-secondary/20"></div>}
              
              {loading ? (
                <div className="flex justify-center py-12">
                  <span className="material-symbols-outlined animate-spin text-primary text-3xl">refresh</span>
                </div>
              ) : waypoints.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center text-outline">
                  <span className="material-symbols-outlined text-5xl mb-4 opacity-50">format_list_bulleted</span>
                  <h3 className="font-h3 text-on-surface-variant mb-2">No stops yet</h3>
                  <p className="font-body-sm">Add your first waypoint to start building the itinerary.</p>
                </div>
              ) : (
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="waypoints">
                    {(provided) => (
                      <div className="flex flex-col gap-4 relative z-10" {...provided.droppableProps} ref={provided.innerRef}>
                        {waypoints.map((wp, index) => (
                          <Draggable key={wp.id} draggableId={wp.id} index={index}>
                            {(provided, snapshot) => (
                              <motion.div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className={`flex items-start gap-4 group ${snapshot.isDragging ? 'z-50 opacity-90 scale-[1.02]' : ''}`}
                                layout
                              >
                                <div className="flex flex-col items-center min-w-[48px] pt-2">
                                  <span className="font-label-sm text-on-surface">{`0${(9 + index) % 24}:00`.slice(-5)}</span>
                                  <div className={`w-4 h-4 rounded-full border-4 border-surface-container-lowest mt-2 shadow-sm z-10 ${wp.status === 'visited' ? 'bg-secondary' : 'bg-primary'}`}></div>
                                </div>
                                
                                <div className={`flex-1 bg-white/80 backdrop-blur-xl border shadow-[0_4px_24px_rgba(47,65,86,0.04)] rounded-xl p-4 flex gap-3 transition-colors ${wp.status === 'visited' ? 'border-secondary/30 bg-secondary/5' : 'border-surface-dim hover:border-inverse-primary'}`}>
                                  <div {...provided.dragHandleProps} className="pt-1 text-surface-dim hover:text-on-surface cursor-grab active:cursor-grabbing">
                                    <span className="material-symbols-outlined text-[20px]">drag_indicator</span>
                                  </div>
                                  
                                  <div className="flex-1 flex justify-between items-start">
                                    <div>
                                      <span className="inline-block px-2 py-0.5 bg-primary-fixed text-on-primary-fixed text-[10px] font-bold rounded-md uppercase tracking-wider mb-2">Stop {index + 1}</span>
                                      <h3 className={`font-h3 text-[16px] mb-1 ${wp.status === 'visited' ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>{wp.place_name}</h3>
                                      {wp.estimated_duration && (
                                        <div className="font-body-sm text-on-surface-variant flex items-center gap-1">
                                          <span className="material-symbols-outlined text-[14px]">schedule</span> {wp.estimated_duration}
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex gap-1 items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button 
                                        className={`p-1.5 rounded-full transition-colors ${wp.status === 'visited' ? 'text-secondary hover:bg-secondary/10' : 'text-outline hover:bg-surface-variant'}`}
                                        onClick={() => handleToggleVisited(wp)}
                                        title={wp.status === 'visited' ? "Mark unvisited" : "Mark visited"}
                                      >
                                        <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: wp.status === 'visited' ? "'FILL' 1" : "'FILL' 0" }}>check_circle</span>
                                      </button>
                                      <button 
                                        className="p-1.5 rounded-full text-error/70 hover:text-error hover:bg-error/10 transition-colors"
                                        onClick={() => handleDeleteWp(wp.id)}
                                      >
                                        <span className="material-symbols-outlined text-[20px]">delete</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              )}
            </div>
          </>
        )}
      </section>

      {/* Right Panel: Map Canvas */}
      <section className="hidden md:block md:w-[55%] lg:w-[60%] h-full bg-surface relative">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center map-style opacity-70"></div>
        <div className="absolute top-6 right-6 flex flex-col gap-2">
          <button className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-xl shadow-sm border border-surface-dim flex items-center justify-center text-on-surface hover:bg-white transition-colors">
            <span className="material-symbols-outlined">layers</span>
          </button>
          <button className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-xl shadow-sm border border-surface-dim flex items-center justify-center text-on-surface hover:bg-white transition-colors">
            <span className="material-symbols-outlined">my_location</span>
          </button>
        </div>
        {activeTrip && (
          <div className="absolute bottom-6 right-6 bg-white/80 backdrop-blur-xl border border-surface-dim shadow-[0_12px_32px_rgba(47,65,86,0.08)] rounded-2xl p-4 flex items-center gap-4">
            <div className="text-center">
              <span className="material-symbols-outlined text-secondary text-[32px]">partly_cloudy_day</span>
            </div>
            <div>
              <p className="font-label-md text-on-surface text-[16px]">{activeTrip.destination}</p>
              <p className="font-h3 text-on-surface">22°C</p>
            </div>
          </div>
        )}
      </section>

      <AnimatePresence>
        {showTripModal && <TripModal onClose={() => setShowTripModal(false)} onCreated={(t) => { setActiveTrip(t); fetchTrips(); }} />}
        {showWpModal && activeTrip && <AddWaypointModal tripId={activeTrip.id} onClose={() => setShowWpModal(false)} onAdded={handleWaypointAdded} savedPlaces={savedPlaces} />}
      </AnimatePresence>
    </main>
  );
}
