import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import useAppStore from '../store/useAppStore';

const travelStyles = [
  { key: 'urban', label: 'Urban Explorer', icon: 'location_city', desc: 'Museums, cafes, and city pulse.', bgIcon: 'apartment' },
  { key: 'nature', label: 'Nature Enthusiast', icon: 'forest', desc: 'Hiking, wildlife, and scenic views.', bgIcon: 'landscape' },
  { key: 'culture', label: 'Culture Seeker', icon: 'history_edu', desc: 'Local traditions, food, and history.', bgIcon: 'museum' },
  { key: 'adventure', label: 'Adventure', icon: 'hiking', desc: 'Hiking, trekking & outdoor thrills.', bgIcon: 'terrain' },
  { key: 'food', label: 'Food & Gastronomy', icon: 'restaurant', desc: 'Local cuisine & culinary tours.', bgIcon: 'ramen_dining' },
];

const budgets = [
  { key: 'budget', label: 'Budget', icon: 'payments', symbol: '$' },
  { key: 'mid', label: 'Mid-range', icon: 'payments', symbol: '$$' },
  { key: 'luxury', label: 'Luxury', icon: 'payments', symbol: '$$$' },
];

const activityLevels = [
  { key: 'low', label: 'Relaxed', icon: 'chair' },
  { key: 'medium', label: 'Moderate', icon: 'directions_walk' },
  { key: 'high', label: 'Intense', icon: 'hiking' },
];

export default function Onboarding() {
  const [selectedStyles, setSelectedStyles] = useState(['urban']);
  const [budget, setBudget] = useState('mid');
  const [activity, setActivity] = useState('medium');
  const [loading, setLoading] = useState(false);
  const { user, setProfile } = useAppStore();
  const navigate = useNavigate();

  const toggleStyle = (key) => {
    setSelectedStyles(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleFinish = async () => {
    setLoading(true);
    const travelStyle = {};
    travelStyles.forEach(ts => {
      travelStyle[ts.key] = selectedStyles.includes(ts.key) ? 5 : 0;
    });
    travelStyle.budget = budget;
    travelStyle.activity = activity;

    const profileData = {
      id: user.id,
      display_name: user.user_metadata?.display_name || user.email?.split('@')[0],
      travel_style: travelStyle,
      created_at: new Date().toISOString(),
    };

    await supabase.from('profiles').upsert(profileData);
    setProfile(profileData);
    navigate('/dashboard');
  };

  return (
    <div className="bg-primary text-on-primary min-h-screen flex flex-col font-body-md antialiased selection:bg-secondary-container selection:text-on-secondary-container">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-blue-100/30 dark:border-slate-800/50 shadow-sm flex justify-between items-center px-6 py-3">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center text-on-surface-variant hover:bg-slate-100/50 transition-colors active:scale-95 duration-200">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tighter">TravelBuddy</h1>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow pt-[80px] pb-margin px-margin lg:px-2xl flex flex-col items-center justify-center relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary-container via-primary to-primary"></div>
        
        <div className="relative z-10 w-full max-w-5xl flex flex-col gap-2xl">
          <header className="text-center flex flex-col gap-sm">
            <h2 className="font-h1 text-h1 text-on-primary">Define Your Journey</h2>
            <p className="font-body-lg text-body-lg text-primary-fixed-dim max-w-2xl mx-auto">Select a persona that best fits your travel style, then fine-tune your preferences to help us craft your perfect itinerary.</p>
          </header>

          {/* Bento Grid for Personas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {travelStyles.map((style) => (
              <label key={style.key} className="group relative flex flex-col bg-surface/90 backdrop-blur-xl rounded-xl border border-secondary-container/30 shadow-[0px_12px_32px_rgba(47,65,86,0.08)] overflow-hidden cursor-pointer hover:border-secondary-container transition-colors duration-300">
                <input 
                  className="peer sr-only" 
                  name="persona" 
                  type="checkbox" 
                  value={style.key}
                  checked={selectedStyles.includes(style.key)}
                  onChange={() => toggleStyle(style.key)}
                />
                <div className="absolute inset-0 bg-secondary-container/0 peer-checked:bg-secondary-container/10 transition-colors z-0 pointer-events-none"></div>
                
                <div className="absolute top-4 right-4 z-20 w-6 h-6 rounded-full border-2 border-outline-variant peer-checked:border-secondary peer-checked:bg-secondary flex items-center justify-center transition-all">
                  <span className="material-symbols-outlined text-on-secondary text-[16px] opacity-0 peer-checked:opacity-100" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                </div>
                
                <div className="relative h-48 w-full overflow-hidden z-10">
                  <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent z-10"></div>
                  <div className="w-full h-full bg-surface-tint opacity-50 flex items-center justify-center">
                    <span className="material-symbols-outlined text-surface text-[64px] opacity-50">{style.bgIcon}</span>
                  </div>
                </div>
                
                <div className="p-md flex flex-col gap-md relative z-10 bg-surface flex-grow">
                  <div>
                    <div className="flex items-center gap-xs mb-xs">
                      <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>{style.icon}</span>
                      <h3 className="font-h3 text-h3 text-on-surface">{style.label}</h3>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{style.desc}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>

          {/* Global Preferences Area */}
          <div className="bg-surface/90 backdrop-blur-xl rounded-xl border border-secondary-container/30 shadow-[0px_12px_32px_rgba(47,65,86,0.08)] p-xl flex flex-col lg:flex-row gap-xl items-start">
            <div className="flex-1 w-full flex flex-col gap-md">
              <h4 className="font-label-md text-label-md text-on-surface uppercase tracking-wider text-secondary">Budget Level</h4>
              <div className="flex flex-wrap gap-sm">
                {budgets.map(b => (
                  <label key={b.key} className="cursor-pointer">
                    <input 
                      className="peer sr-only" 
                      name="budget" 
                      type="radio" 
                      value={b.key}
                      checked={budget === b.key}
                      onChange={() => setBudget(b.key)}
                    />
                    <span className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-outline-variant bg-surface text-on-surface font-label-md text-label-md peer-checked:bg-secondary-fixed peer-checked:border-secondary-fixed peer-checked:text-on-secondary-fixed hover:bg-surface-variant transition-colors">
                      <span className="material-symbols-outlined text-[18px] mr-1">{b.icon}</span> {b.label} {b.symbol && `(${b.symbol})`}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="hidden lg:block w-px h-20 bg-outline-variant/30"></div>
            
            <div className="flex-1 w-full flex flex-col gap-md">
              <h4 className="font-label-md text-label-md text-on-surface uppercase tracking-wider text-secondary">Activity Level</h4>
              <div className="flex flex-wrap gap-sm">
                {activityLevels.map(al => (
                  <label key={al.key} className="cursor-pointer">
                    <input 
                      className="peer sr-only" 
                      name="activity" 
                      type="radio" 
                      value={al.key}
                      checked={activity === al.key}
                      onChange={() => setActivity(al.key)}
                    />
                    <span className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-outline-variant bg-surface text-on-surface font-label-md text-label-md peer-checked:bg-secondary-fixed peer-checked:border-secondary-fixed peer-checked:text-on-secondary-fixed hover:bg-surface-variant transition-colors">
                      <span className="material-symbols-outlined text-[18px] mr-1">{al.icon}</span> {al.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Action Area */}
          <div className="flex justify-center mt-xl">
            <button 
              className="bg-primary-container text-on-primary font-label-md text-label-md px-xl py-4 rounded-lg shadow-sm hover:bg-tertiary-container transition-colors duration-200 active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleFinish}
              disabled={loading || selectedStyles.length === 0}
            >
              {loading ? 'Saving...' : 'Finalize My Profile'}
              {!loading && <span className="material-symbols-outlined" style={{ fontVariationSettings: "'wght' 600" }}>arrow_forward</span>}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
