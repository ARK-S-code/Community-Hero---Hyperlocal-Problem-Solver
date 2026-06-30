import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { MapRadar } from './components/MapRadar';
import { IntakeForm } from './components/IntakeForm';
import { PredictiveTwin } from './components/PredictiveTwin';
import { HiddenDrawer } from './components/HiddenDrawer';
import { AuthManager } from './components/AuthManager';
import { NavigationOverlay } from './components/NavigationOverlay';
import { 
  Shield, AlertCircle, Sparkles, X, Layers, Compass, Star, Award, Search, Menu, Trophy, LogOut, Phone, Check, RefreshCw, ThumbsUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useId } from 'react';

const STATE_CITIES: Record<string, string[]> = {
  "Madhya Pradesh": ["Indore", "Bhopal", "Gwalior", "Jabalpur"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubli", "Mangaluru"],
  "Delhi": ["New Delhi"]
};

function WelcomePortal() {
  const { updateProfile, language, setLanguage, triggerSound } = useApp();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [selectedState, setSelectedState] = useState('Madhya Pradesh');
  const [selectedCity, setSelectedCity] = useState('Indore');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOTPSent, setIsOTPSent] = useState(false);

  const handleStateChange = (state: string) => {
    setSelectedState(state);
    setSelectedCity(STATE_CITIES[state][0]);
  };

  const handleRequestOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    if (digitsOnly.length !== 10) {
      setError(language === 'hi' ? 'कृपया एक वैध 10-अंकीय मोबाइल नंबर दर्ज करें।' : 'Please enter a valid 10-digit mobile number.');
      return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsOTPSent(true);
      if (triggerSound) triggerSound();
    }, 600);
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (otp !== '1234') {
      setError(language === 'hi' ? "अमान्य OTP! कृपया डेमो मोड सत्यापन के लिए '1234' दर्ज करें।" : "Invalid OTP! Please enter code '1234' for demo authentication.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      // Perform authentication by updating profile
      updateProfile({
        isLoggedIn: true,
        city: selectedCity,
        state: selectedState,
        postalCode: selectedCity === "Indore" ? "452001" : selectedCity === "Mumbai" ? "400001" : selectedCity === "New Delhi" ? "110001" : "560001",
        name: "Sanya Bhargava",
        email: "sanyabhargava72@gmail.com",
        points: 240,
        tier: "Silver Hero",
        level: 3,
        levelName: "Neighborhood Guardian",
        xp: 750,
        maxXp: 1000
      });
    }, 800);
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-[#070b13] flex items-center justify-center p-4 z-[100] overflow-y-auto selection:bg-indigo-600 selection:text-white">
      {/* Grid background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-950/20 via-[#070b13] to-[#05070c] z-0" />
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px] z-0" />

      <div className="relative z-10 max-w-md w-full bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col space-y-6 text-zinc-100">
        
        {/* Branding header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="bg-indigo-600/10 p-3 rounded-full border border-indigo-500/20 text-indigo-400 shadow-[0_0_20px_rgba(79,70,229,0.2)]">
            <Shield className="w-8 h-8 animate-pulse text-indigo-400" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-2xl tracking-wider text-white">COMMUNITY HERO</h1>
            <p className="text-xs font-mono text-indigo-400 uppercase tracking-widest mt-1">Crowdsourced Civil Response Grid</p>
          </div>
        </div>

        {/* Form area */}
        <div className="space-y-4">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl p-3 text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!isOTPSent ? (
            <form onSubmit={handleRequestOTP} className="space-y-4">
              {/* State Pickers */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Select State</label>
                <select
                  value={selectedState}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-medium text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                >
                  {Object.keys(STATE_CITIES).map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              {/* City Picker */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Select City</label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-medium text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                >
                  {STATE_CITIES[selectedState].map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* Phone Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Mobile Number</label>
                <div className="flex rounded-xl overflow-hidden border border-slate-800 bg-slate-950 focus-within:border-indigo-500 transition-colors">
                  <span className="bg-slate-900 border-r border-slate-800 px-3 py-3 text-xs font-mono font-bold text-indigo-400 flex items-center justify-center">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="9999999999"
                    className="flex-1 bg-transparent px-4 py-3 text-xs font-mono font-medium tracking-wider text-white focus:outline-none placeholder-zinc-700 animate-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_4px_15px_rgba(79,70,229,0.3)] hover:shadow-[0_4px_20px_rgba(79,70,229,0.4)] cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (language === 'hi' ? 'अनुरोध भेजा जा रहा है...' : 'Requesting OTP...') : (language === 'hi' ? 'ओटीपी का अनुरोध करें' : 'REQUEST SECURE OTP')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl flex items-center justify-between text-xs font-sans">
                <span className="text-zinc-400">
                  {language === 'hi' ? 'ओटीपी भेजा गया:' : 'OTP Sent to:'} <span className="font-mono text-indigo-400">+91 {phoneNumber}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsOTPSent(false)}
                  className="text-xs text-zinc-400 hover:text-white underline font-medium cursor-pointer"
                >
                  {language === 'hi' ? 'बदलें' : 'Change'}
                </button>
              </div>

              {/* 4-digit OTP Box */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">4-Digit Verification Code</label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 4-digit OTP"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-lg font-mono font-bold tracking-[0.5em] text-white focus:outline-none focus:border-indigo-500 transition-colors placeholder-zinc-700"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_4px_15px_rgba(16,185,129,0.3)] hover:shadow-[0_4px_20px_rgba(16,185,129,0.4)] cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (language === 'hi' ? 'सत्यापन हो रहा है...' : 'Verifying OTP...') : (language === 'hi' ? 'सत्यापन पूर्ण करें' : 'VERIFY & ACCESS GRID')}
              </button>
            </form>
          )}
        </div>

        {/* Demo Mode Bypass Label */}
        <div className="bg-amber-950/45 border border-amber-800/50 rounded-xl p-3.5 space-y-1">
          <p className="text-[10.5px] font-medium leading-relaxed text-amber-200">
            🔒 <strong>Demo Mode Active:</strong> Use any 10-digit phone number and enter code <code className="bg-amber-950 border border-amber-900 px-1 py-0.5 rounded font-mono font-bold text-white">1234</code> to authenticate.
          </p>
        </div>

        {/* Language selector in login card footer */}
        <div className="flex justify-center space-x-1.5 pt-2 border-t border-slate-800">
          <button
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 text-[10px] font-black rounded-full transition-all cursor-pointer ${
              language === 'en' ? 'bg-indigo-600 text-white shadow' : 'text-zinc-500 hover:text-zinc-400'
            }`}
          >
            English
          </button>
          <span className="text-slate-800">|</span>
          <button
            onClick={() => setLanguage('hi')}
            className={`px-2.5 py-1 text-[10px] font-black rounded-full transition-all cursor-pointer ${
              language === 'hi' ? 'bg-indigo-600 text-white shadow font-hindi font-semibold' : 'text-zinc-500 hover:text-zinc-400'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>
    </div>
  );
}

function DashboardContent() {
  const { 
    setSelectedIssueId, 
    selectedIssueId,
    issues,
    upvoteIssue,
    logout,
    updateProfile,
    isOffline,
    offlineBuffer,
    latestToast,
    setLatestToast,
    userProfile,
    isIntakeOpen,
    setIsIntakeOpen,
    language,
    setLanguage,
    xpBannerMessage,
    isNavigationOpen,
    setIsNavigationOpen,
    activeNavigationTab,
    setActiveNavigationTab,
    triggerGeolocation
  } = useApp();

  // Local Intake Coordinate states to link Map with Intake Form
  const [mapLat, setMapLat] = useState<number | null>(null);
  const [mapLng, setMapLng] = useState<number | null>(null);
  const [mapAddress, setMapAddress] = useState<string | null>(null);

  // Dedicated Map Toggle for Predictive Digital Twin overlay
  const [digitalTwinMode, setDigitalTwinMode] = useState(false);

  // Map theme switcher: dark by default, togglable to light
  const [mapTheme, setMapTheme] = useState<'dark' | 'light'>('dark');

  // Toast Auto-dismiss Timer
  useEffect(() => {
    if (latestToast) {
      const timer = setTimeout(() => {
        setLatestToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [latestToast, setLatestToast]);

  // Anti-jump viewport routing / viewport reset on coordinate selections
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [digitalTwinMode, isIntakeOpen]);

  const handleMapClick = (lat: number, lng: number, address: string) => {
    setMapLat(lat);
    setMapLng(lng);
    setMapAddress(address);
    // Auto-open intake panel when coordinates locked on map
    setIsIntakeOpen(true);
  };

  const clearMapSelection = () => {
    setMapLat(null);
    setMapLng(null);
    setMapAddress(null);
  };

  // Local Leaderboards to render in the Left Panel
  const leaderboards = [
    { rank: 1, zip: "400001 (Mumbai)", points: 4820, active: userProfile?.city === "Mumbai" },
    { rank: 2, zip: "110001 (New Delhi)", points: 3950, active: userProfile?.city === "New Delhi" },
    { rank: 3, zip: "452001 (Indore)", points: 3110, active: userProfile?.city === "Indore" },
    { rank: 4, zip: "560001 (Bengaluru)", points: 2890, active: userProfile?.city === "Bengaluru" },
    { rank: 5, zip: "560038 (Indiranagar)", points: 2150, active: false }
  ].sort((a, b) => b.points - a.points).map((item, index) => ({ ...item, rank: index + 1 }));

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#080c14] text-zinc-100 font-sans antialiased selection:bg-emerald-600 selection:text-white">
      
      {/* Sleek floating theme toggle button */}
      <button 
        id="theme-toggle-button"
        onClick={() => setMapTheme(prev => prev === 'dark' ? 'light' : 'dark')}
        className="fixed top-4 right-4 z-50 w-12 h-12 flex items-center justify-center bg-slate-900/90 backdrop-blur-md rounded-full border border-slate-800 text-xl shadow-xl cursor-pointer active:scale-95 transition-all select-none hover:border-emerald-500/40"
        title={mapTheme === 'dark' ? 'Switch to Light Map' : 'Switch to Dark Map'}
      >
        {mapTheme === 'dark' ? '☀️' : '🌙'}
      </button>

      {/* 1. ABSOLUTE FULL-SCREEN MAP VIEWPORT (100% width/height fixed) */}
      <div className="w-full h-screen fixed inset-0 z-0">
        <MapRadar 
          onMapClick={handleMapClick}
          selectedLat={mapLat}
          selectedLng={mapLng}
          digitalTwinMode={digitalTwinMode}
          setDigitalTwinMode={setDigitalTwinMode}
          mapTheme={mapTheme}
        />
      </div>

      {/* Floating Prognostic Twin Overlay inside Full Screen viewport (elegant side widget) */}
      <AnimatePresence>
        {digitalTwinMode && (
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="fixed top-20 right-4 z-40 w-80 max-h-[80vh] overflow-y-auto scrollbar-none shadow-2xl rounded-2xl border border-slate-800 bg-zinc-950/95 backdrop-blur-md p-5"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-900 mb-4">
              <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase tracking-wider">Prognostic Digital Twin</span>
              <button 
                onClick={() => setDigitalTwinMode(false)}
                className="text-zinc-500 hover:text-zinc-300 font-mono text-[9px] font-bold uppercase cursor-pointer"
              >
                [X]
              </button>
            </div>
            <PredictiveTwin />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Floating Incident Intake Overlay Form Card */}
      <AnimatePresence>
        {isIntakeOpen && (
          <>
            {/* Backdrop layer for clean focus */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsIntakeOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 cursor-pointer"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="max-w-md w-[92%] bg-slate-950/95 backdrop-blur-md rounded-t-3xl border border-slate-800 shadow-2xl overflow-hidden"
              style={{ display: 'flex', flexDirection: 'column', height: '85vh', maxHeight: '600px', position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 999, margin: '0 auto', overscrollBehavior: 'contain' }}
              onMouseDown={(e) => e.stopPropagation()}
              onMouseMove={(e) => e.stopPropagation()}
              onMouseUp={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
            >
              {/* TOP: Fixed header area */}
              <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-[#0b1329] z-10 flex-shrink-0">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-sans font-black text-xs uppercase tracking-wider text-white">
                    {language === 'hi' ? 'घटना रिपोर्ट प्रविष्टि' : 'INCIDENT INTAKE'}
                  </h3>
                </div>
                <button 
                  onClick={() => setIsIntakeOpen(false)}
                  className="text-zinc-500 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* MIDDLE (SCROLLABLE CONTAINER) */}
              <div style={{ flex: '1 1 0%', overflowY: 'auto', paddingBottom: '24px' }} className="p-4 space-y-4 scrollbar-none">
                <div className="bg-zinc-950/60 border border-slate-900/60 p-3 rounded-xl space-y-1 text-xs">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold tracking-wider block">
                    {language === 'hi' ? 'लिंक किए गए जीपीएस निर्देशांक' : 'LINKED GPS COORDS'}
                  </span>
                  {mapLat && mapLng ? (
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-300 truncate font-medium">📍 {mapAddress}</span>
                      <button onClick={clearMapSelection} className="text-[10px] font-mono text-rose-400 hover:underline">RESET</button>
                    </div>
                  ) : (
                    <p className="text-[10.5px] text-zinc-500">
                      {language === 'hi' 
                        ? 'स्थान को तुरंत लॉक करने के लिए मानचित्र पर कहीं भी टैप करें।' 
                        : 'Tap anywhere on the background map to lock coordinates instantly.'}
                    </p>
                  )}
                </div>

                <IntakeForm 
                  mapSelectedLat={mapLat}
                  mapSelectedLng={mapLng}
                  mapSelectedAddress={mapAddress}
                  onClearMapSelection={clearMapSelection}
                />
              </div>

              {/* BOTTOM (STICKY FOOTER) */}
              <div style={{ position: 'sticky', bottom: 0, left: 0, right: 0, padding: '16px', background: '#0b1329', borderTop: '1px solid #1e293b', zIndex: 1000 }} className="flex-shrink-0">
                <button
                  type="submit"
                  form="hyperlocal-intake-form-element"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold py-3.5 rounded-full shadow-lg active:scale-[0.99] transition-all text-sm tracking-wide cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>{language === 'hi' ? 'रिपोर्ट सबमिट करें' : 'Submit Incident Report'}</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 3. THE ONE AND ONLY ACTION BUTTON (Bottom Centered) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[85%] max-w-sm">
        <button
          onClick={() => {
            setIsIntakeOpen(!isIntakeOpen);
          }}
          className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-base font-semibold text-center rounded-full shadow-[0_8px_30px_rgba(16,185,129,0.35)] tracking-wide active:scale-98 hover:scale-[1.02] transition-all duration-200 cursor-pointer whitespace-nowrap flex items-center justify-center"
        >
          {language === 'hi' ? 'समस्या की रिपोर्ट करें' : 'Report a Problem'}
        </button>
      </div>

      {/* =========================================================================
          GLOBAL OVERLAYS & TOASTS (Only visible when active)
          ========================================================================= */}
      
      {/* Slide-out details drawer for pins */}
      <HiddenDrawer />

      {/* Navigation overlay slide-out menu (contains top-left 3-line hamburger button) */}
      <NavigationOverlay />

      {/* Steward Authentication registry modal */}
      <AuthManager />

      {/* Animated XP Pop-up */}
      <AnimatePresence>
        {xpBannerMessage && (
          <motion.div
            initial={{ opacity: 0, y: -80, x: "-50%", scale: 0.9 }}
            animate={{ opacity: 1, y: 70, x: "-50%", scale: 1 }}
            exit={{ opacity: 0, y: -20, x: "-50%", scale: 0.95 }}
            className="fixed left-1/2 z-50 max-w-sm w-[90%] bg-zinc-900/95 border border-emerald-500 rounded-xl shadow-[0_0_30px_rgba(16,185,129,0.3)] p-4 flex items-center space-x-3 backdrop-blur"
          >
            <div className="bg-emerald-600/15 p-2 rounded-lg border border-emerald-500/30 text-emerald-400 flex-shrink-0 animate-bounce">
              <Star className="w-5 h-5 text-emerald-400 fill-emerald-400" />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <span className="text-[9px] font-mono text-emerald-400 font-bold tracking-widest uppercase block">PROGRESSION SYSTEM</span>
              <h5 className="font-sans font-bold text-xs text-zinc-100 mt-0.5 leading-snug">{xpBannerMessage}</h5>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success milestone rewards toast */}
      <AnimatePresence>
        {latestToast && (
          <motion.div
            initial={{ opacity: 0, y: -40, x: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 right-6 z-50 max-w-sm bg-zinc-900 border border-indigo-500 rounded-xl shadow-2xl p-4 flex items-start space-x-3 backdrop-blur"
          >
            <div className="bg-indigo-600/15 p-2 rounded-lg border border-indigo-500/30 text-indigo-400 flex-shrink-0 animate-bounce">
              <Sparkles className="w-5 h-5 text-indigo-400 fill-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[9px] font-mono text-indigo-400 font-bold tracking-widest uppercase block">DAILY CHALLENGE CLEARED!</span>
              <h5 className="font-sans font-bold text-xs text-zinc-100 mt-0.5 leading-snug">{latestToast.title}</h5>
              <p className="text-[10px] font-mono text-emerald-400 mt-1 flex items-center gap-1 font-bold font-semibold">
                <span>💰 Reward:</span> +{latestToast.points} Influence XP Awarded
              </p>
            </div>
            <button 
              onClick={() => setLatestToast(null)}
              className="text-zinc-500 hover:text-zinc-300 transition-colors p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

function DashboardContentWrapper() {
  const { userProfile } = useApp();
  if (!userProfile?.isLoggedIn) {
    return <WelcomePortal />;
  }
  return <DashboardContent />;
}

export default function App() {
  return (
    <AppProvider>
      <DashboardContentWrapper />
    </AppProvider>
  );
}
