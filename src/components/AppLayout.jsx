import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import LocationGate from './LocationGate';
import useAppStore from '../store/useAppStore';

export default function AppLayout() {
  const navigate = useNavigate();

  return (
    <LocationGate>
      <div className="bg-background text-on-background min-h-screen font-body-md antialiased pb-24 md:pb-0 pt-16 md:pt-24">
        {/* TopAppBar */}
        <header className="fixed top-0 left-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-sky-100/20 shadow-sm dark:shadow-none flex justify-between items-center h-16 px-6">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <img alt="TravelBuddy Logo" className="w-8 h-8 rounded-full object-cover" src="https://lh3.googleusercontent.com/aida/ADBb0uimay9OdR8BS3RLJOOHCFSIztlojritt1VMYdAQmYZhHsYnxsu44hwSknjmnUfnVR2_f1f2duMRTPuXqRAZ1U4slFjuoNXu9q5HJwGaOyhggJW8SdHVFJqPKvQANsHT2Dpj-vV6PpASjImJGAqPSz56ucX5bTJmmIq6pK91aGVOAmuHJiJtTbOoqdF762y9fR17vZ2k5b1g_c78XY53VGEaxPWDnGHIoLXFsl6yVhGa71FgwNQDSyhPMIslUSfQCO53lRFOBriHqA" />
            <span className="text-xl font-bold text-slate-800 dark:text-slate-100 font-['Inter'] tracking-tight">TravelBuddy</span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <NavLink to="/planner" className={({isActive}) => `px-3 py-2 rounded-lg font-label-md text-label-md transition-colors active:scale-95 duration-200 ${isActive ? 'text-slate-900 dark:text-white font-bold bg-slate-100 dark:bg-slate-800' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'}`}>Itinerary</NavLink>
            <NavLink to="/discovery" className={({isActive}) => `px-3 py-2 rounded-lg font-label-md text-label-md transition-colors active:scale-95 duration-200 ${isActive ? 'text-slate-900 dark:text-white font-bold bg-slate-100 dark:bg-slate-800' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'}`}>Explore</NavLink>
            <NavLink to="/saved" className={({isActive}) => `px-3 py-2 rounded-lg font-label-md text-label-md transition-colors active:scale-95 duration-200 ${isActive ? 'text-slate-900 dark:text-white font-bold bg-slate-100 dark:bg-slate-800' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'}`}>Saved</NavLink>
            <NavLink to="/profile" className={({isActive}) => `px-3 py-2 rounded-lg font-label-md text-label-md transition-colors active:scale-95 duration-200 ${isActive ? 'text-slate-900 dark:text-white font-bold bg-slate-100 dark:bg-slate-800' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'}`}>Profile</NavLink>
          </nav>
          
          <button className="text-slate-800 dark:text-slate-100 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-colors active:scale-95 duration-200 p-2 rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined">notifications</span>
          </button>
        </header>

        <Outlet />

        {/* BottomNavBar */}
        <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-lg border-t border-sky-100/20 shadow-[0_-4px_24px_rgba(47,65,86,0.04)] h-20 flex justify-around items-center px-4 pb-safe">
          <NavLink to="/planner" className={({isActive}) => `flex flex-col items-center justify-center px-3 py-1.5 active:scale-90 duration-150 ${isActive ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 rounded-xl' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}>
            <span className="material-symbols-outlined mb-1">event_note</span>
            <span className="font-['Inter'] text-[10px] font-medium">Itinerary</span>
          </NavLink>
          <NavLink to="/discovery" className={({isActive}) => `flex flex-col items-center justify-center px-3 py-1.5 active:scale-90 duration-150 ${isActive ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 rounded-xl' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}>
            <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>explore</span>
            <span className="font-['Inter'] text-[10px] font-medium">Explore</span>
          </NavLink>
          <NavLink to="/dashboard" className={({isActive}) => `flex flex-col items-center justify-center px-3 py-1.5 active:scale-90 duration-150 ${isActive ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 rounded-xl' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}>
            <span className="material-symbols-outlined mb-1">home</span>
            <span className="font-['Inter'] text-[10px] font-medium">Home</span>
          </NavLink>
          <NavLink to="/profile" className={({isActive}) => `flex flex-col items-center justify-center px-3 py-1.5 active:scale-90 duration-150 ${isActive ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 rounded-xl' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}>
            <span className="material-symbols-outlined mb-1">person</span>
            <span className="font-['Inter'] text-[10px] font-medium">Profile</span>
          </NavLink>
        </nav>
      </div>
    </LocationGate>
  );
}
