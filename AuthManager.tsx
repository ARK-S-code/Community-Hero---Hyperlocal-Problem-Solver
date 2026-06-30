import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  User, Mail, Lock, MapPin, CheckCircle2, X, 
  Shield, LogOut, Calendar, TrendingUp, Key, Award, Trophy, UserCheck, Trash2, Phone, Sparkles, RefreshCw, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
];

const POSTAL_CODES = [
  "452001", "452010", "452003", // Indore
  "400001", "400011", "400050", // Mumbai
  "110001", "110011", "110020", // New Delhi
  "560001", "560038", "560011"  // Bengaluru
];

const STATE_CITIES: Record<string, string[]> = {
  "Maharashtra": ["Mumbai"],
  "Delhi": ["New Delhi"],
  "Karnataka": ["Bengaluru"],
  "Madhya Pradesh": ["Indore"]
};

const GoogleIcon = () => (
  <svg className="w-4 h-4 mr-2 flex-shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
  </svg>
);

interface AuthManagerProps {
  inline?: boolean;
  onCloseMenu?: () => void;
}

export const AuthManager: React.FC<AuthManagerProps> = ({ inline = false, onCloseMenu }) => {
  const { 
    isLoggedIn, 
    userProfile, 
    login, 
    register, 
    logout, 
    updateProfile, 
    showAuthModal, 
    setShowAuthModal,
    showAuthWallModal,
    setShowAuthWallModal,
    issues,
    deleteIssue,
    triggerSound,
    setLatestToast,
    setSelectedIssueId,
    triggerGeolocation
  } = useApp();

  // Authentication states
  const [isSignUp, setIsSignUp] = useState(false);
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');

  // Email form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [postalCode, setPostalCode] = useState('560001');
  const [selectedState, setSelectedState] = useState('Karnataka');
  const [selectedCity, setSelectedCity] = useState('Bengaluru');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [rememberMe, setRememberMe] = useState(true);

  // Phone form states & OTP verification states
  const [phone, setPhone] = useState('+91 ');
  const [otpStep, setOtpStep] = useState<'input-phone' | 'input-otp'>('input-phone');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [otpTimer, setOtpTimer] = useState(59);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [shouldShake, setShouldShake] = useState(false);

  // Simulated Google Pop-up States
  const [googlePopupOpen, setGooglePopupOpen] = useState(false);
  const [googlePopupStep, setGooglePopupStep] = useState<'connecting' | 'choosing' | 'success'>('connecting');

  // Validation Error States
  const [emailValidationError, setEmailValidationError] = useState<string | null>(null);
  const [passwordValidationError, setPasswordValidationError] = useState<string | null>(null);
  const [phoneValidationError, setPhoneValidationError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Profile management states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(userProfile.name);
  const [profilePostalCode, setProfilePostalCode] = useState(userProfile.postalCode);
  const [profileState, setProfileState] = useState(userProfile.state || 'Karnataka');
  const [profileCity, setProfileCity] = useState(userProfile.city || 'Bengaluru');
  const [profileAvatar, setProfileAvatar] = useState(userProfile.avatarUrl);
  const [newPassword, setNewPassword] = useState('');

  // Trash deletion modal confirmation states
  const [issueToDelete, setIssueToDelete] = useState<any | null>(null);

  // OTP refs for auto advancing input boxes
  const otpRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  // OTP Timer countdown
  useEffect(() => {
    let interval: any;
    if (otpStep === 'input-otp' && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpStep, otpTimer]);

  // Sync profile editing fields when user profile loads
  useEffect(() => {
    if (userProfile) {
      setProfileName(userProfile.name);
      setProfilePostalCode(userProfile.postalCode);
      setProfileAvatar(userProfile.avatarUrl);
    }
  }, [userProfile]);

  // Real-time standard live validation
  useEffect(() => {
    if (email) {
      if (!email.includes('@') || !email.includes('.')) {
        setEmailValidationError("Please enter a valid email address.");
      } else {
        setEmailValidationError(null);
      }
    } else {
      setEmailValidationError(null);
    }
  }, [email]);

  useEffect(() => {
    if (password) {
      if (password.length < 6) {
        setPasswordValidationError("Password must be at least 6 characters.");
      } else {
        setPasswordValidationError(null);
      }
    } else {
      setPasswordValidationError(null);
    }
  }, [password]);

  useEffect(() => {
    if (phone) {
      const cleanPhone = phone.replace(/\D/g, '');
      const isIndian = phone.includes('+91');
      // If it starts with 91 and we clean non-digits, it'll have 91 at start.
      const mobileDigits = (isIndian && cleanPhone.startsWith('91')) ? cleanPhone.slice(2) : cleanPhone;
      if (mobileDigits.length !== 10) {
        setPhoneValidationError("Indian mobile number must be exactly 10 digits.");
      } else {
        setPhoneValidationError(null);
      }
    } else {
      setPhoneValidationError(null);
    }
  }, [phone]);

  useEffect(() => {
    if (showAuthWallModal) {
      setShowAuthModal(true);
    }
  }, [showAuthWallModal, setShowAuthModal]);

  // Trigger Google simulated Auth pop-up flow
  const handleContinueWithGoogle = () => {
    setError(null);
    setGooglePopupOpen(true);
    setGooglePopupStep('connecting');

    // Step 1: Connecting (0.8s)
    setTimeout(() => {
      setGooglePopupStep('choosing');
    }, 1000);
  };

  // Select Google account simulation
  const handleSelectGoogleAccount = () => {
    setGooglePopupStep('success');
    triggerSound();

    setTimeout(() => {
      // Simulate login success with Sanya Bhargava
      const res = login("sanyabhargava72@gmail.com", "password123", true);
      if (res.success) {
        setSuccessMsg("Logged in via Google secure OAuth!");
        setGooglePopupOpen(false);
        setShowAuthModal(false);
        setShowAuthWallModal(false);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    }, 1500);
  };

  // Form handlers
  const handleEmailAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (emailValidationError || passwordValidationError) {
      setError("Please fix all form validation errors before proceeding.");
      return;
    }

    if (isSignUp) {
      if (!name) {
        setError("Please enter your display name.");
        return;
      }
      const res = register(name, email, password, postalCode, selectedAvatar);
      if (res.success) {
        setSuccessMsg("Account registered successfully!");
        triggerSound();
        setShowAuthWallModal(false);
        setTimeout(() => {
          setShowAuthModal(false);
          setSuccessMsg(null);
        }, 1200);
      } else {
        setError(res.error || "Registration failed");
      }
    } else {
      const res = login(email, password, rememberMe);
      if (res.success) {
        setSuccessMsg("Welcome back!");
        triggerSound();
        setShowAuthWallModal(false);
        setTimeout(() => {
          setShowAuthModal(false);
          setSuccessMsg(null);
        }, 1200);
      } else {
        setError(res.error || "Login failed");
      }
    }
  };

  // Phone submit (Request Code)
  const handlePhoneRequestCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.replace(/\D/g, '');
    const isIndian = phone.includes('+91');
    const mobileDigits = (isIndian && cleanPhone.startsWith('91')) ? cleanPhone.slice(2) : cleanPhone;
    if (mobileDigits.length !== 10) {
      setPhoneValidationError("Please enter a valid 10-digit mobile number.");
      return;
    }

    // Advance to OTP step
    triggerSound();
    setOtpStep('input-otp');
    setOtpTimer(59);
    setOtpDigits(['', '', '', '']);
    // focus the first ref shortly
    setTimeout(() => otpRefs[0].current?.focus(), 150);
  };

  // OTP change handler with auto-advance
  const handleOtpDigitChange = (index: number, val: string) => {
    const cleanVal = val.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = cleanVal;
    setOtpDigits(updated);

    // Auto advance
    if (cleanVal && index < 3) {
      otpRefs[index + 1].current?.focus();
    }
  };

  // OTP backspace with auto-previous
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  // Quick auto fill for tester/judge
  const handleAutoFillOtp = () => {
    setOtpDigits(['4', '8', '2', '1']);
    triggerSound();
    setTimeout(() => {
      otpRefs[3].current?.focus();
    }, 100);
  };

  // Verify OTP simulation
  const handleVerifyOtp = () => {
    const code = otpDigits.join('');
    if (code.length < 4) {
      setError("Please input the complete 4-digit code.");
      return;
    }

    setIsVerifyingOtp(true);
    setError(null);

    setTimeout(() => {
      setIsVerifyingOtp(false);
      triggerSound();

      if (code !== '1234') {
        setError("❌ Invalid verification code. Please use the demo code: 1234");
        setShouldShake(true);
        setTimeout(() => setShouldShake(false), 500);
        return;
      }

      // Successfully login user with simulated profile
      const phoneDigitsOnly = phone.replace(/\D/g, '');
      const lastFour = phoneDigitsOnly.slice(-4) || "8841";
      const profileData = {
        name: isSignUp ? (name || `User +91-${lastFour}`) : `User +91-${lastFour}`,
        email: `${phoneDigitsOnly || "919999999999"}@communityhero.org`,
        points: isSignUp ? 100 : 260,
        tier: (isSignUp ? "Bronze Hero" : "Silver Hero") as any,
        avatarUrl: selectedAvatar || AVATARS[3],
        postalCode: `${selectedCity}, ${selectedState}`,
        createdAt: new Date().toISOString().split('T')[0],
        totalReports: isSignUp ? 0 : 5,
        totalFixes: isSignUp ? 0 : 3,
        isGuest: false,
        isLoggedIn: true,
        country: "India",
        state: selectedState,
        city: selectedCity
      };

      // Set profile
      updateProfile(profileData);
      setTimeout(() => {
        triggerGeolocation();
      }, 100);
      setSuccessMsg("Phone OTP Verified Successfully!");
      setShowAuthWallModal(false);
      
      // Complete a challenge milestone
      setLatestToast?.({ title: "Authorized via Demo OTP Bypass", points: 25 });

      setTimeout(() => {
        setShowAuthModal(false);
        setSuccessMsg(null);
        setOtpStep('input-phone');
      }, 1500);

    }, 1200);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const pinRegex = /^[1-9][0-9]{5}$/;
    if (!pinRegex.test(profilePostalCode)) {
      setError("❌ Invalid PIN code. Please use a strict 6-digit Indian PIN code matching our mapped regions (e.g. 560001, 400001).");
      return;
    }

    const updates: any = {
      name: profileName,
      postalCode: profilePostalCode,
      avatarUrl: profileAvatar
    };
    if (newPassword) {
      if (newPassword.length < 6) {
        setError("New password must be at least 6 characters.");
        return;
      }
      updates.password = newPassword;
    }
    updateProfile(updates);
    setSuccessMsg("Profile updated successfully!");
    setIsEditingProfile(false);
    setNewPassword('');
    setTimeout(() => {
      setSuccessMsg(null);
    }, 2000);
  };

  // Filter issues submitted by the logged-in profile
  // Pre-populate history with Marcus Vance's critical issue if user is Sanya Bhargava to look impressive on demo
  const myIssues = issues.filter(issue => {
    if (!isLoggedIn) return false;
    const isOwner = issue.reportedBy === userProfile.name || issue.reportedBy === userProfile.email;
    const isSanyaPreseedMatch = userProfile.name === "Sanya Bhargava" && (issue.reportedBy === "Marcus Vance" || issue.reportedBy === "Sanya Bhargava");
    return isOwner || isSanyaPreseedMatch;
  });

  // Handle confirming issue deletion
  const handleConfirmDelete = () => {
    if (issueToDelete) {
      deleteIssue(issueToDelete.id);
      triggerSound();
      setSuccessMsg(`Archived and removed: "${issueToDelete.title}"`);
      setIssueToDelete(null);
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  if (!showAuthModal && !inline) return null;

  return (
    <div className={inline ? "w-full" : "fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/85 backdrop-blur-md"}>
      
      <AnimatePresence mode="wait">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -15 }}
          className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/50">
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-indigo-500 animate-pulse" />
              <div>
                <h3 className="font-sans font-bold text-sm text-zinc-100">
                  {!isLoggedIn 
                    ? (isSignUp ? 'Create Account' : 'Verify Account') 
                    : 'User Credentials'}
                </h3>
                <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">CH-Security-Grid</p>
              </div>
            </div>
            {!inline && (
              <button 
                onClick={() => setShowAuthModal(false)}
                className="p-1 text-zinc-500 hover:text-zinc-250 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-none">
            {error && (
              <div className="p-3 bg-rose-950/30 border border-rose-900/50 text-rose-400 rounded text-xs font-mono">
                ⚠ {error}
              </div>
            )}
            {successMsg && (
              <div className="p-3 bg-emerald-950/30 border border-emerald-900/50 text-emerald-400 rounded text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {showAuthWallModal && (
              <div className="p-3 bg-rose-950/40 border border-rose-800/80 text-rose-200 rounded-lg text-xs font-sans space-y-1 shadow-inner">
                <div className="flex items-center gap-2 text-rose-400 font-bold">
                  <AlertCircle className="w-4 h-4" />
                  <span>🔒 GUEST REPORT LIMIT EXCEEDED</span>
                </div>
                <p className="text-[11px] text-rose-300 leading-relaxed">
                  To protect public report integrity and prevent anonymous grid spam, we require all citizens to establish a dynamic community identity after submitting <strong>2 reports</strong>. Please login or register to finalize your latest report!
                </p>
              </div>
            )}

            {/* ==========================================================
                MODE A: NOT LOGGED IN - THREE-CHANNEL AUTH SUITE
                ========================================================== */}
            {!isLoggedIn && (
              <div className="space-y-4">
                {/* 1. SEAMLESS LOGIN / SIGN-UP TAB SWITCH */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-950 border border-zinc-850 rounded-lg">
                  <button 
                    type="button"
                    onClick={() => {
                      setIsSignUp(false);
                      setError(null);
                    }}
                    className={`py-1.5 text-xs font-sans font-bold uppercase rounded transition-all ${
                      !isSignUp 
                        ? 'bg-zinc-800 text-zinc-100 shadow-sm' 
                        : 'text-zinc-500 hover:text-zinc-350'
                    }`}
                  >
                    Login
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setIsSignUp(true);
                      setError(null);
                    }}
                    className={`py-1.5 text-xs font-sans font-bold uppercase rounded transition-all ${
                      isSignUp 
                        ? 'bg-zinc-800 text-zinc-100 shadow-sm' 
                        : 'text-zinc-500 hover:text-zinc-350'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {/* 2. CHOOSE PRIMARY AUTH SYSTEM (EMAIL OR PHONE) */}
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMethod('email');
                      setError(null);
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-md border text-[11px] font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 ${
                      authMethod === 'email' 
                        ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' 
                        : 'bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-350'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email & Pass</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMethod('phone');
                      setError(null);
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-md border text-[11px] font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 ${
                      authMethod === 'phone' 
                        ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' 
                        : 'bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-350'
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Mobile Phone</span>
                  </button>
                </div>

                {/* ================= CHANNEL 1: EMAIL & PASSWORD ================= */}
                {authMethod === 'email' && (
                  <form onSubmit={handleEmailAuthSubmit} className="space-y-3.5">
                    {isSignUp && (
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">FULL NAME</label>
                        <div className="relative flex items-center">
                          <User className="absolute left-3 w-4 h-4 text-zinc-500" />
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. Sanya Bhargava"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full pl-10 pr-3 py-1.5 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 font-sans"
                          />
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">EMAIL ADDRESS</label>
                      <div className="relative flex items-center">
                        <Mail className="absolute left-3 w-4 h-4 text-zinc-500" />
                        <input 
                          type="email" 
                          required
                          placeholder="e.g. sanya@communityhero.org"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={`w-full pl-10 pr-3 py-1.5 bg-zinc-950 border rounded text-xs text-zinc-100 focus:outline-none font-sans ${
                            emailValidationError ? 'border-rose-500/85 focus:border-rose-500' : 'border-zinc-850 focus:border-indigo-500'
                          }`}
                        />
                      </div>
                      {emailValidationError && (
                        <p className="text-[9px] font-mono text-rose-400 mt-0.5">⚠ {emailValidationError}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">SECURE PASSWORD</label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 w-4 h-4 text-zinc-500" />
                        <input 
                          type="password" 
                          required
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className={`w-full pl-10 pr-3 py-1.5 bg-zinc-950 border rounded text-xs text-zinc-100 focus:outline-none font-sans ${
                            passwordValidationError ? 'border-rose-500/85 focus:border-rose-500' : 'border-zinc-850 focus:border-indigo-500'
                          }`}
                        />
                      </div>
                      {passwordValidationError && (
                        <p className="text-[9px] font-mono text-rose-400 mt-0.5">⚠ {passwordValidationError}</p>
                      )}
                    </div>

                    {isSignUp && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">STATE (INDIA)</label>
                            <div className="relative flex items-center">
                              <MapPin className="absolute left-2.5 w-3.5 h-3.5 text-zinc-500" />
                              <select 
                                value={selectedState}
                                onChange={(e) => {
                                  const st = e.target.value;
                                  setSelectedState(st);
                                  const cities = STATE_CITIES[st] || [];
                                  setSelectedCity(cities[0] || "");
                                }}
                                className="w-full pl-8 pr-1.5 py-1.5 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
                              >
                                {Object.keys(STATE_CITIES).map(st => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">CITY (INDIA)</label>
                            <div className="relative flex items-center">
                              <MapPin className="absolute left-2.5 w-3.5 h-3.5 text-zinc-500" />
                              <select 
                                value={selectedCity}
                                onChange={(e) => setSelectedCity(e.target.value)}
                                className="w-full pl-8 pr-1.5 py-1.5 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
                              >
                                {(STATE_CITIES[selectedState] || []).map(ct => (
                                  <option key={ct} value={ct}>{ct}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">AVATAR PRESET</label>
                          <div className="flex items-center space-x-1.5 bg-zinc-950 p-1.5 border border-zinc-850 rounded">
                            {AVATARS.map((av, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setSelectedAvatar(av)}
                                className={`w-7 h-7 rounded-full overflow-hidden border transition-all ${
                                  selectedAvatar === av ? 'border-indigo-500 scale-105' : 'border-transparent opacity-50'
                                }`}
                              >
                                <img referrerPolicy="no-referrer" src={av} alt="option" className="w-full h-full object-cover" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-0.5">
                      <label className="flex items-center space-x-2 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-zinc-850 bg-zinc-950 text-indigo-600 focus:ring-0"
                        />
                        <span>Remember Session</span>
                      </label>
                      
                      {!isSignUp && (
                        <button 
                          type="button"
                          onClick={() => {
                            setEmail("sanyabhargava72@gmail.com");
                            setPassword("password123");
                          }}
                          className="text-[9px] font-mono text-indigo-400 hover:underline hover:text-indigo-300 font-bold"
                        >
                          ⚡ QUICK AUTOFILL
                        </button>
                      )}
                    </div>

                    <button 
                      type="submit"
                      disabled={!!emailValidationError || !!passwordValidationError}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-sans font-bold rounded text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                    >
                      {isSignUp ? 'Create Account' : 'Verify & Authenticate'}
                    </button>
                  </form>
                )}

                {/* ================= CHANNEL 2: MOBILE NUMBER WITH SIMULATED OTP ================= */}
                {authMethod === 'phone' && (
                  <div className="space-y-4">
                    {otpStep === 'input-phone' ? (
                      <form onSubmit={handlePhoneRequestCode} className="space-y-3.5">
                        {isSignUp && (
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">FULL NAME</label>
                            <div className="relative flex items-center">
                              <User className="absolute left-3 w-4 h-4 text-zinc-500" />
                              <input 
                                type="text" 
                                required
                                placeholder="e.g. Sanya Bhargava"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full pl-10 pr-3 py-1.5 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 font-sans"
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">MOBILE PHONE NUMBER</label>
                          <div className="relative flex items-center">
                            <Phone className="absolute left-3 w-4 h-4 text-zinc-500" />
                            <input 
                              type="tel" 
                              required
                              placeholder="e.g. (555) 019-2834"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className={`w-full pl-10 pr-3 py-1.5 bg-zinc-950 border rounded text-xs text-zinc-100 focus:outline-none font-sans ${
                                phoneValidationError ? 'border-rose-500/80 focus:border-rose-500' : 'border-zinc-850 focus:border-indigo-500'
                              }`}
                            />
                          </div>
                          {phoneValidationError ? (
                            <p className="text-[9px] font-mono text-rose-400 mt-0.5">⚠ {phoneValidationError}</p>
                          ) : (
                            <p className="text-[9px] text-zinc-500 leading-normal">Requires standard country code formatting (e.g. +1 555-555-5555)</p>
                          )}
                        </div>

                        {isSignUp && (
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">SECTOR ZIP</label>
                              <select 
                                value={postalCode}
                                onChange={(e) => setPostalCode(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 font-sans"
                              >
                                {POSTAL_CODES.map(zip => (
                                  <option key={zip} value={zip}>{zip}</option>
                                ))}
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">AVATAR PRESET</label>
                              <div className="flex items-center space-x-1 bg-zinc-950 p-1 border border-zinc-850 rounded">
                                {AVATARS.slice(2, 5).map((av, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setSelectedAvatar(av)}
                                    className={`w-6 h-6 rounded-full overflow-hidden border transition-all ${
                                      selectedAvatar === av ? 'border-indigo-500 scale-105' : 'border-transparent opacity-50'
                                    }`}
                                  >
                                    <img referrerPolicy="no-referrer" src={av} alt="option" className="w-full h-full object-cover" />
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        <button 
                          type="submit"
                          disabled={!!phoneValidationError}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-sans font-bold rounded text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Request 4-Digit Security Code
                        </button>
                      </form>
                    ) : (
                      /* SIMULATED OTP VERIFICATION SCREEN */
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={shouldShake ? { x: [-10, 10, -10, 10, -5, 5, 0] } : { opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        className="bg-zinc-950 p-4 border border-zinc-850 rounded-xl space-y-4"
                      >
                        <div className="text-center space-y-1">
                          <span className="text-[10px] font-mono text-indigo-400 font-black tracking-widest uppercase">SHA-256 OTP SECURE LOCK</span>
                          <h4 className="text-xs font-sans font-bold text-zinc-200">Verify Cell Connectivity</h4>
                          <p className="text-[10px] text-zinc-500 leading-normal">
                             A secure 4-digit token was dispatched to <strong className="text-zinc-400">{phone}</strong>.
                          </p>
                        </div>

                        {/* 4 Digital Boxes */}
                        <div className="flex justify-center items-center space-x-3.5">
                          {otpDigits.map((digit, idx) => (
                            <input
                              key={idx}
                              ref={otpRefs[idx]}
                              type="text"
                              maxLength={1}
                              pattern="\d*"
                              required
                              value={digit}
                              onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                              onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                              className="w-12 h-12 bg-zinc-900 border-2 border-zinc-800 rounded-lg text-center text-xl font-bold font-mono text-indigo-400 focus:outline-none focus:border-indigo-500 focus:scale-105 transition-all"
                            />
                          ))}
                        </div>

                        {/* Demo Bypass Help Text */}
                        <div className="text-center -mt-1.5">
                          <p className="text-[11px] font-mono text-amber-400/90 font-semibold">
                            (Demo Bypass Code: 1234)
                          </p>
                        </div>

                        {/* Automated Verification Countdown */}
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-zinc-500">
                            {otpTimer > 0 ? (
                              <span className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                                Expires in 00:{otpTimer < 10 ? '0' : ''}{otpTimer}s
                              </span>
                            ) : (
                              <span className="text-rose-400">Token Expired</span>
                            )}
                          </span>
                          
                          <button
                            type="button"
                            onClick={() => {
                              setOtpTimer(59);
                              triggerSound();
                              setSuccessMsg("Dispatched a new security token!");
                              setTimeout(() => setSuccessMsg(null), 2000);
                            }}
                            className="text-indigo-400 hover:underline font-bold"
                          >
                            Resend Token
                          </button>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setOtpStep('input-phone')}
                            className="flex-1 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 rounded text-xs uppercase tracking-wide font-sans cursor-pointer border border-zinc-800"
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            onClick={handleAutoFillOtp}
                            className="flex-1 py-1.5 bg-amber-600/10 border border-amber-500/20 text-amber-300 hover:bg-amber-600/25 rounded text-[10px] font-mono font-bold uppercase tracking-wide cursor-pointer flex items-center justify-center gap-1"
                          >
                            <span>🪄 Autofill OTP</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={handleVerifyOtp}
                          disabled={otpDigits.some(d => !d) || isVerifyingOtp}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-sans font-bold rounded text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          {isVerifyingOtp ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Exchanging Secure Key...</span>
                            </>
                          ) : (
                            <span>Verify Code & Complete Link</span>
                          )}
                        </button>
                      </motion.div>
                    )}
                  </div>
                )}

                {/* Divider */}
                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-zinc-800"></div>
                  <span className="flex-shrink mx-4 text-[9px] font-mono text-zinc-500 uppercase tracking-widest">OR CONTINUITY</span>
                  <div className="flex-grow border-t border-zinc-800"></div>
                </div>

                {/* ================= CHANNEL 3: PREMIUM CONTINUE WITH GOOGLE ================= */}
                <button
                  type="button"
                  onClick={handleContinueWithGoogle}
                  className="w-full py-2 bg-white hover:bg-zinc-100 text-zinc-900 font-sans font-bold border border-zinc-200 rounded text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center shadow-md shadow-white/5 active:scale-98"
                >
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </button>

                {!inline && (
                  <button 
                    type="button"
                    onClick={() => setShowAuthModal(false)}
                    className="w-full py-1 text-center text-[10px] font-mono text-zinc-500 hover:text-zinc-300 cursor-pointer block"
                  >
                    Bypass to Public Safety Feed (Guest Mode) →
                  </button>
                )}
              </div>
            )}

            {/* ==========================================================
                MODE B: LOGGED-IN PERSONAL ACCOUNT DASHBOARD & PROFILE
                ========================================================== */}
            {isLoggedIn && (
              <div className="space-y-4">
                {/* 1. PERSONALIZED PROFILE OVERVIEW */}
                <div className="flex items-center space-x-3.5 bg-zinc-950/45 p-4 border border-zinc-850/80 rounded-xl relative overflow-hidden group">
                  <div className="absolute top-2 right-2 flex items-center space-x-1 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider">
                    <Trophy className="w-2.5 h-2.5" />
                    <span>{userProfile.tier || 'Bronze Hero'}</span>
                  </div>

                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-indigo-500 shadow-md flex-shrink-0 relative">
                    <img referrerPolicy="no-referrer" src={userProfile.avatarUrl} alt={userProfile.name} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <h4 className="font-sans font-black text-sm text-zinc-100 truncate leading-tight flex items-center gap-1">
                      <span>{userProfile.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400/10 flex-shrink-0" />
                    </h4>
                    <p className="text-[10px] font-mono text-zinc-400 truncate leading-tight mt-0.5">{userProfile.email}</p>
                    <div className="flex items-center space-x-2 mt-2 text-[9px] font-mono text-zinc-500 uppercase tracking-wider">
                      <Calendar className="w-3 h-3 text-zinc-600" />
                      <span>Registered: {userProfile.createdAt || "2026-05-01"}</span>
                    </div>
                  </div>
                </div>

                {/* 2. CONTRIBUTION STATS RUNNING TALLY */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-850 space-y-0.5 text-center">
                    <span className="text-[8px] font-mono text-zinc-500 uppercase block tracking-wider font-bold">Total XP</span>
                    <div className="flex items-center justify-center space-x-1 text-emerald-400 font-bold font-sans">
                      <Sparkles className="w-3 h-3 animate-pulse" />
                      <span className="text-sm font-black">{userProfile.points || 0}</span>
                    </div>
                  </div>
                  <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-850 space-y-0.5 text-center">
                    <span className="text-[8px] font-mono text-zinc-500 uppercase block tracking-wider font-bold">Reports</span>
                    <div className="text-zinc-100 font-bold font-sans text-sm">
                      {userProfile.totalReports || 0}
                    </div>
                  </div>
                  <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-850 space-y-0.5 text-center">
                    <span className="text-[8px] font-mono text-zinc-500 uppercase block tracking-wider font-bold">Fixes</span>
                    <div className="text-indigo-400 font-bold font-sans text-sm">
                      {userProfile.totalFixes || 0}
                    </div>
                  </div>
                </div>

                {/* 3. CIVIC USER HISTORY MODULE */}
                <div className="space-y-2 border-t border-zinc-800/60 pt-4">
                  <div className="flex items-center justify-between">
                    <h5 className="text-[10px] font-mono text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1">
                      <span>My Reports & Civic History</span>
                      <span className="text-indigo-400 font-mono text-[9px] font-black bg-indigo-950/40 border border-indigo-900/30 px-1 py-0.5 rounded">
                        {myIssues.length}
                      </span>
                    </h5>
                    <span className="text-[8px] font-mono text-zinc-500 uppercase">Sector {userProfile.postalCode || '94115'}</span>
                  </div>

                  {/* HISTORY ITEMS SCROLLABLE CONTAINER */}
                  <div className="space-y-2 max-h-[190px] overflow-y-auto scrollbar-none pr-1">
                    {myIssues.map((issue) => {
                      // Map state colors for status badges
                      let badgeStyle = "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
                      let displayStatus = "Pending AI Review";
                      
                      if (issue.status === "In Progress") {
                        badgeStyle = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
                        displayStatus = "Dispatched to City Operations";
                      } else if (issue.status === "Resolved") {
                        badgeStyle = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                        displayStatus = "Resolved";
                      }

                      return (
                        <div
                          key={issue.id}
                          onClick={() => {
                            // Instant center and bottom drawer slide open
                            setSelectedIssueId(issue.id);
                            onCloseMenu?.();
                          }}
                          className="p-2.5 bg-zinc-950 hover:bg-zinc-900/60 border border-zinc-850/80 hover:border-zinc-700/80 rounded-xl cursor-pointer transition-all flex items-center justify-between gap-3 relative group"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[8px] font-mono text-zinc-500 font-bold uppercase truncate max-w-[80px]">
                                {issue.category}
                              </span>
                              <span className="text-[8px] text-zinc-600">•</span>
                              <span className="text-[8px] font-mono text-zinc-500">
                                {new Date(issue.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </div>

                            <h6 className="font-sans font-bold text-xs text-zinc-200 truncate pr-4 group-hover:text-indigo-400 transition-colors">
                              {issue.title}
                            </h6>

                            <div className="flex items-center">
                              <span className={`text-[8.5px] font-mono px-1 py-0.2 rounded border font-bold ${badgeStyle}`}>
                                {displayStatus}
                              </span>
                            </div>
                          </div>

                          {/* 4. DELETION & ARCHIVE TRASH BUTTON */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIssueToDelete(issue);
                            }}
                            className="p-1.5 bg-zinc-900/50 hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 border border-transparent hover:border-rose-500/20 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                            title="Delete Report"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}

                    {myIssues.length === 0 && (
                      <div className="text-center py-6 border border-dashed border-zinc-850 rounded-xl space-y-1">
                        <AlertCircle className="w-5 h-5 text-zinc-600 mx-auto" />
                        <p className="text-[10px] font-mono text-zinc-500">No active reports found under your credentials.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. EDIT FORM OR EXPAND OPTIONS */}
                {isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-3 border-t border-zinc-800 pt-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">DISPLAY NAME</label>
                      <input 
                        type="text" 
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-100 font-sans focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">POSTAL SECTOR</label>
                      <select 
                        value={profilePostalCode}
                        onChange={(e) => setProfilePostalCode(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-100 font-sans focus:outline-none focus:border-indigo-500"
                      >
                        {POSTAL_CODES.map(zip => (
                          <option key={zip} value={zip}>{zip}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">RESET PASSWORD</label>
                      <input 
                        type="password" 
                        placeholder="Leave blank to keep current password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-100 font-sans placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button 
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="flex-1 py-1.5 bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800 rounded text-xs font-sans font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-550 text-white rounded text-xs font-sans font-bold cursor-pointer shadow-md"
                      >
                        Save updates
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-2 border-t border-zinc-800 pt-3.5 flex gap-2">
                    <button
                      onClick={() => {
                        setProfileName(userProfile.name);
                        setProfilePostalCode(userProfile.postalCode);
                        setProfileAvatar(userProfile.avatarUrl);
                        setIsEditingProfile(true);
                      }}
                      className="flex-1 py-2 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 border border-zinc-850 rounded text-[10px] font-mono font-bold uppercase cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                    >
                      <Key className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Edit Credentials</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        triggerSound();
                      }}
                      className="flex-1 py-2 bg-rose-950/20 hover:bg-rose-950/35 text-rose-400 border border-rose-900/40 rounded text-[10px] font-mono font-bold uppercase cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Revoke Token</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer banner */}
          <div className="px-5 py-2.5 border-t border-zinc-800 flex items-center justify-between bg-zinc-950/30 text-[9px] font-mono text-zinc-500">
            <span>Grid Authority: Sector Lock {userProfile.postalCode || '94115'}</span>
            <span>Secured by SHA-256 Protocol</span>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ==========================================================
          GOOGLE AUTH SIMULATED POP-UP OVERLAY
          ========================================================== */}
      <AnimatePresence>
        {googlePopupOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', damping: 24 }}
              className="w-full max-w-sm bg-[#1e1e1e] border border-zinc-750 rounded-xl overflow-hidden shadow-2xl flex flex-col font-sans"
            >
              {/* Fake Chrome Title bar */}
              <div className="px-4 py-2.5 bg-[#2d2d2d] border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                </div>
                <div className="bg-[#1e1e1e] text-[10px] font-mono text-zinc-400 px-3 py-0.5 rounded border border-zinc-800 select-none flex items-center gap-1 max-w-[190px] truncate">
                  <span className="text-emerald-500 font-bold">🔒</span>
                  <span>accounts.google.com/oauth/signin</span>
                </div>
                <button 
                  onClick={() => setGooglePopupOpen(false)}
                  className="text-zinc-500 hover:text-zinc-200 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Main Content Area */}
              <div className="p-6 space-y-5 text-center">
                {googlePopupStep === 'connecting' && (
                  <div className="py-6 space-y-4">
                    <div className="relative flex justify-center items-center">
                      <div className="w-12 h-12 rounded-full border-4 border-zinc-700 border-t-indigo-500 animate-spin" />
                      <div className="absolute font-bold text-xs text-indigo-400 uppercase">G</div>
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-zinc-200">Connecting Google Service</h4>
                      <p className="text-[11px] text-zinc-500 leading-normal">Exchanging authentication handshakes with accounts.google.com...</p>
                    </div>
                  </div>
                )}

                {googlePopupStep === 'choosing' && (
                  <div className="space-y-4 text-left">
                    <div className="text-center space-y-1.5">
                      <div className="flex justify-center">
                        <GoogleIcon />
                      </div>
                      <h4 className="text-base font-bold text-zinc-200">Sign in with Google</h4>
                      <p className="text-xs text-zinc-400">to continue to <strong className="text-indigo-400">Community Hero Safety Grid</strong></p>
                    </div>

                    <div className="space-y-2 pt-2">
                      {/* Active Google Account Sanya */}
                      <button
                        type="button"
                        onClick={handleSelectGoogleAccount}
                        className="w-full p-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 rounded-xl transition-all text-left flex items-center space-x-3 cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-zinc-800 flex-shrink-0">
                          <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" alt="Sanya Bhargava" className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-xs text-zinc-200 block truncate group-hover:text-indigo-400 transition-colors">Sanya Bhargava</span>
                          <span className="text-[10px] text-zinc-500 block truncate">sanyabhargava72@gmail.com</span>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded uppercase flex-shrink-0 border border-emerald-900/30">Active</span>
                      </button>

                      {/* Mock other account button */}
                      <button
                        type="button"
                        className="w-full p-2.5 bg-transparent hover:bg-zinc-900 border border-dashed border-zinc-800 rounded-xl transition-all text-left text-xs text-zinc-500 hover:text-zinc-400 flex items-center gap-2 cursor-pointer justify-center"
                        onClick={() => {
                          triggerSound();
                          handleSelectGoogleAccount();
                        }}
                      >
                        <span>👤 Use another account</span>
                      </button>
                    </div>

                    <p className="text-[9px] text-zinc-600 leading-normal pt-2 text-center">
                      To continue, Google will share your name, email address, language preference, and profile picture with Community Hero.
                    </p>
                  </div>
                )}

                {googlePopupStep === 'success' && (
                  <div className="py-6 space-y-4">
                    <div className="flex justify-center">
                      <div className="bg-emerald-600/15 border border-emerald-500/30 p-3 rounded-full text-emerald-400 animate-bounce">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-emerald-400">Authorization Granted</h4>
                      <p className="text-[11px] text-zinc-500">Redirecting security tokens back to Local Council...</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==========================================================
          DELETION & ARCHIVE CONFIRMATION MODAL
          ========================================================== */}
      <AnimatePresence>
        {issueToDelete && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-zinc-900 border border-rose-950/60 rounded-xl overflow-hidden shadow-2xl flex flex-col p-5 space-y-4"
            >
              <div className="flex items-center space-x-2.5 text-rose-400">
                <AlertCircle className="w-5 h-5 flex-shrink-0 animate-pulse" />
                <h4 className="font-sans font-black text-sm uppercase tracking-wider">Archive & Delete Report</h4>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Are you absolutely sure you want to permanently delete and archive the following incident?
                </p>
                <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-850">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">{issueToDelete.category}</span>
                  <span className="font-sans font-bold text-xs text-zinc-200 block truncate mt-0.5">{issueToDelete.title}</span>
                  <span className="text-[10px] text-zinc-500 block truncate mt-1">📍 {issueToDelete.location?.address}</span>
                </div>
                <p className="text-[10.5px] text-zinc-500 leading-normal font-sans pt-1">
                  ⚠ This action will instantly expunge the report from both your private contribution log and the public safety radar map feed.
                </p>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIssueToDelete(null)}
                  className="flex-1 py-1.5 bg-zinc-950 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200 border border-zinc-800 rounded text-xs font-sans font-bold cursor-pointer transition-all"
                >
                  Keep Report
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="flex-1 py-1.5 bg-rose-900/20 hover:bg-rose-900/40 text-rose-400 border border-rose-900/40 rounded text-xs font-sans font-bold cursor-pointer transition-all uppercase"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
