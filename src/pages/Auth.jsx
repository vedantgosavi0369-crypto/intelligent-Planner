import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { AlertCircle } from 'lucide-react';

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: 10,
  border: '1.5px solid #c4c6cd',
  background: '#ffffff',
  fontSize: 15,
  color: '#1d1b19',
  outline: 'none',
  transition: 'border-color 0.2s',
  boxSizing: 'border-box',
  fontFamily: 'Inter, sans-serif',
};

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (err) { setError(err.message); setGoogleLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      if (mode === 'signup') {
        const { data, error: err } = await supabase.auth.signUp({
          email, password,
          options: { data: { display_name: name } },
        });
        if (err) throw err;
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            display_name: name,
            travel_style: {},
            created_at: new Date().toISOString(),
          });
          navigate('/onboarding');
        } else {
          setSuccess('Check your email to confirm your account!');
        }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, sans-serif', backgroundColor: '#fef8f4' }}>

      {/* ── Left Panel: Form ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem', position: 'relative', overflow: 'hidden' }}>
        {/* Background blobs */}
        <div style={{ position: 'absolute', top: '-10rem', left: '-5rem', width: '24rem', height: '24rem', borderRadius: '50%', background: '#c1e8fc', opacity: 0.4, filter: 'blur(100px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-5rem', right: '-5rem', width: '24rem', height: '24rem', borderRadius: '50%', background: '#d1e4ff', opacity: 0.25, filter: 'blur(100px)', pointerEvents: 'none' }} />

        <motion.div
          style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 420 }}
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45 }}
        >
          {/* Card */}
          <div style={{
            background: 'rgba(255,255,255,0.88)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(165,204,223,0.4)',
            boxShadow: '0 16px 48px rgba(47,65,86,0.12)',
            borderRadius: 20,
            padding: '2.5rem',
          }}>
            {/* Logo */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1.75rem' }}>
              <div style={{ width: 68, height: 68, borderRadius: '50%', overflow: 'hidden', border: '1.5px solid rgba(165,204,223,0.4)', marginBottom: '0.875rem', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img alt="TravelBuddy Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} src="https://lh3.googleusercontent.com/aida/ADBb0uimay9OdR8BS3RLJOOHCFSIztlojritt1VMYdAQmYZhHsYnxsu44hwSknjmnUfnVR2_f1f2duMRTPuXqRAZ1U4slFjuoNXu9q5HJwGaOyhggJW8SdHVFJqPKvQANsHT2Dpj-vV6PpASjImJGAqPSz56ucX5bTJmmIq6pK91aGVOAmuHJiJtTbOoqdF762y9fR17vZ2k5b1g_c78XY53VGEaxPWDnGHIoLXFsl6yVhGa71FgwNQDSyhPMIslUSfQCO53lRFOBriHqA" />
              </div>
              <h1 style={{ fontSize: 26, fontWeight: 700, color: '#182b3f', textAlign: 'center', margin: 0 }}>TravelBuddy</h1>
              <p style={{ fontSize: 14, color: '#44474c', textAlign: 'center', marginTop: 5, marginBottom: 0 }}>Your premium travel concierge.</p>
            </div>

            {/* Mode Tabs */}
            <div style={{ display: 'flex', background: '#f3ede9', borderRadius: 12, padding: 4, marginBottom: '1.5rem' }}>
              {['login', 'signup'].map(m => (
                <button key={m} type="button" onClick={() => { setMode(m); setError(''); setSuccess(''); }} style={{
                  flex: 1, padding: '9px 0', borderRadius: 9, border: 'none', cursor: 'pointer',
                  fontWeight: 600, fontSize: 14, fontFamily: 'Inter, sans-serif', transition: 'all 0.2s',
                  background: mode === m ? '#fff' : 'transparent',
                  color: mode === m ? '#182b3f' : '#74777d',
                  boxShadow: mode === m ? '0 2px 8px rgba(47,65,86,0.1)' : 'none',
                }}>
                  {m === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <AnimatePresence mode="wait">
                {mode === 'signup' && (
                  <motion.div key="name-field" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 6, overflow: 'hidden' }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: '#1d1b19' }} htmlFor="name">Display Name</label>
                    <input id="name" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required style={inputStyle} />
                  </motion.div>
                )}
              </AnimatePresence>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#1d1b19' }} htmlFor="email">Email Address</label>
                <input id="email" type="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} required style={inputStyle} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#1d1b19' }} htmlFor="password">Password</label>
                  {mode === 'login' && <button type="button" style={{ fontSize: 12, color: '#3d6374', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Forgot password?</button>}
                </div>
                <input id="password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} style={inputStyle} />
              </div>

              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ba1a1a', fontSize: 13 }}>
                  <AlertCircle size={14} /> {error}
                </motion.div>
              )}
              {success && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ color: '#3d6374', fontSize: 13 }}>
                  {success}
                </motion.div>
              )}

              <button type="submit" disabled={loading} style={{
                width: '100%', padding: '13px 0', borderRadius: 12, border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                background: '#182b3f', color: '#fff', fontWeight: 700, fontSize: 15,
                fontFamily: 'Inter, sans-serif',
                display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8,
                opacity: loading ? 0.7 : 1, transition: 'all 0.2s', marginTop: 4,
              }}>
                {loading ? 'Processing...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
                {!loading && <span className="material-symbols-outlined" style={{ fontSize: 18 }}>login</span>}
              </button>
            </form>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0' }}>
              <div style={{ flex: 1, height: 1, background: '#c4c6cd', opacity: 0.5 }} />
              <span style={{ margin: '0 12px', fontSize: 11, color: '#74777d', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>or continue with</span>
              <div style={{ flex: 1, height: 1, background: '#c4c6cd', opacity: 0.5 }} />
            </div>

            {/* Google Button */}
            <button type="button" onClick={handleGoogleSignIn} disabled={googleLoading} style={{
              width: '100%', padding: '12px 0', borderRadius: 12,
              border: '1.5px solid #3d6374', background: '#fff',
              color: '#3d6374', fontWeight: 600, fontSize: 14,
              fontFamily: 'Inter, sans-serif', cursor: 'pointer',
              display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10,
              transition: 'all 0.2s', opacity: googleLoading ? 0.7 : 1,
            }}>
              {googleLoading ? 'Connecting...' : <><GoogleIcon /> Continue with Google</>}
            </button>

            {/* Switch mode */}
            <p style={{ textAlign: 'center', fontSize: 13, color: '#44474c', marginTop: '1.25rem', marginBottom: 0 }}>
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }} style={{ color: '#182b3f', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 13 }}>
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </motion.div>
      </div>

      {/* ── Right Panel: Hero Image (lg+) ── */}
      <div className="hidden lg:block" style={{ width: '45%', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
        <img
          alt="Travel Inspiration"
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(254,248,244,0.55) 0%, transparent 35%)' }} />
        {/* Quote */}
        <div style={{ position: 'absolute', bottom: '3rem', left: '2rem', right: '2rem', background: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(14px)', borderRadius: 18, padding: '1.5rem', border: '1px solid rgba(255,255,255,0.28)' }}>
          <p style={{ color: '#fff', fontSize: 19, fontWeight: 700, margin: 0, lineHeight: 1.45, textShadow: '0 1px 6px rgba(0,0,0,0.35)' }}>
            "The world is a book, and those who do not travel read only one page."
          </p>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 10, marginBottom: 0 }}>— Saint Augustine</p>
        </div>
      </div>
    </div>
  );
}
