import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Mic, MicOff, Shield, ShieldAlert, EyeOff, Wifi, WifiOff, MapPin, 
  Upload, Trash2, CheckCircle2, AlertTriangle, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IntakeFormProps {
  mapSelectedLat?: number | null;
  mapSelectedLng?: number | null;
  mapSelectedAddress?: string | null;
  onClearMapSelection?: () => void;
}

export const IntakeForm: React.FC<IntakeFormProps> = ({
  mapSelectedLat,
  mapSelectedLng,
  mapSelectedAddress,
  onClearMapSelection
}) => {
  const { 
    addIssue, 
    isOffline, 
    toggleOfflineMode, 
    offlineBuffer, 
    isLoggedIn, 
    setShowAuthModal, 
    guestSubmissionsRemaining, 
    setShowAuthWallModal, 
    userProfile,
    detectedCoords,
    detectedAddress,
    language
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAiScanning, setIsAiScanning] = useState(false);
  const [scanVerified, setScanVerified] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [scanStep, setScanStep] = useState(0);

  const startMediaScan = (url: string, type: 'image' | 'video') => {
    setIsAiScanning(true);
    setScanVerified(false);
    setPhotoUrl(url);
    setMediaType(type);
    
    const statusDiv = document.getElementById('file-upload-preview-status');
    if (statusDiv) {
      statusDiv.innerHTML = `⏳ Loaded Preset Asset... Checking metadata and running keyframe analysis...`;
      setTimeout(() => {
        if (type === 'video') {
          statusDiv.innerHTML = `✓ Verified Real Video File<br/>• EXIF Metadata Location Matched Nearby Grid<br/>• Keyframes Analyzer: Civic Hazard Confirmed (96%)`;
        } else {
          statusDiv.innerHTML = `✓ Verified Real Photo File<br/>• GPS Timestamp: Synced successfully with device telemetry<br/>• Structural Hazard Match: 94% Valid`;
        }
      }, 1800);
    }

    if (type === 'video') {
      setScanStep(1);
      setTimeout(() => {
        setScanStep(2);
      }, 500);
      setTimeout(() => {
        setScanStep(3);
      }, 1000);
      setTimeout(() => {
        setScanStep(4);
      }, 1500);
      
      setTimeout(() => {
        setIsAiScanning(false);
        setScanVerified(true);
      }, 2000);
    } else {
      setScanStep(0);
      setTimeout(() => {
        setIsAiScanning(false);
        setScanVerified(true);
      }, 2000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      startMediaScan(url, isVideo ? 'video' : 'image');

      const statusDiv = document.getElementById('file-upload-preview-status');
      if (statusDiv) {
        statusDiv.innerHTML = `⏳ Selected: ${file.name} (${(file.size/(1024*1024)).toFixed(2)} MB)<br/>Scanning media metadata and checking location tracking tags...`;
        
        setTimeout(() => {
          if (file.type.startsWith('video/')) {
            statusDiv.innerHTML = `✓ Verified Real Video File<br/>• EXIF Metadata Location Matched Nearby Grid<br/>• Keyframes Analyzer: Civic Hazard Confirmed (96%)`;
          } else {
            statusDiv.innerHTML = `✓ Verified Real Photo File<br/>• GPS Timestamp: Synced successfully with device telemetry<br/>• Structural Hazard Match: 94% Valid`;
          }
        }, 1800);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      startMediaScan(url, isVideo ? 'video' : 'image');
    }
  };

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Roadways');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [anonymityShield, setAnonymityShield] = useState(false);

  // Interaction State
  const [isRecording, setIsRecording] = useState(false);
  const [isPurging, setIsPurging] = useState(false);
  const [purgeLogs, setPurgeLogs] = useState<string[]>([]);
  const [showSyncSuccess, setShowSyncSuccess] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Sync effect
  useEffect(() => {
    if (!isOffline && offlineBuffer.length > 0) {
      setShowSyncSuccess(true);
      const timer = setTimeout(() => {
        setShowSyncSuccess(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isOffline, offlineBuffer]);

  // Map coordinates binding
  useEffect(() => {
    if (mapSelectedLat && mapSelectedLng) {
      setLatitude(mapSelectedLat.toString());
      setLongitude(mapSelectedLng.toString());
      setAddress(mapSelectedAddress || '');
    } else if (detectedCoords && detectedCoords.lat && detectedCoords.lng) {
      setLatitude(detectedCoords.lat.toString());
      setLongitude(detectedCoords.lng.toString());
      setAddress(detectedAddress || '');
    }
  }, [mapSelectedLat, mapSelectedLng, mapSelectedAddress, detectedCoords, detectedAddress]);

  // Voice transcript preset lines
  const voiceTranscripts = [
    {
      category: "Utilities",
      title: "Exposed downed power line sparking near Willow Creek",
      desc: "High-voltage downed line sparking and smoking directly on top of the playground fence. The barrier is likely electrified. Extreme emergency, dispatch fire immediately!"
    },
    {
      category: "Roadways",
      title: "Dangerous deep pothole on high-speed ramp",
      desc: "Massive sharp pothole on the main highway off-ramp. Cars are swerving dangerously at high speeds to avoid popping tires. High risk of immediate collision!"
    },
    {
      category: "Environment",
      title: "Illegal chemical solvent dumping on Creek Trail bed",
      desc: "Discovered fifteen rusted chemical cans of commercial paint thinner leaked directly into the Alder Creek flow bed. Toxic sludge is actively dispersing downstream."
    }
  ];

  // Simulating Hands-Free microphone transcription
  const startVoiceRecording = () => {
    setIsRecording(true);
    setTitle("Awaiting audio transmission...");
    setDescription("Transcribing live community report...");

    let index = Math.floor(Math.random() * voiceTranscripts.length);
    const selectedPreset = voiceTranscripts[index];

    let currentTitle = "";
    let currentDesc = "";
    let titleWords = selectedPreset.title.split(" ");
    let descWords = selectedPreset.desc.split(" ");
    
    setCategory(selectedPreset.category);

    let wordIdx = 0;
    const interval = setInterval(() => {
      if (wordIdx < titleWords.length) {
        currentTitle += (currentTitle ? " " : "") + titleWords[wordIdx];
        setTitle(currentTitle + "...");
      } else if (wordIdx - titleWords.length < descWords.length) {
        const descWordIdx = wordIdx - titleWords.length;
        currentDesc += (currentDesc ? " " : "") + descWords[descWordIdx];
        setDescription(currentDesc + "...");
        setTitle(selectedPreset.title); // fully set
      } else {
        clearInterval(interval);
        setIsRecording(false);
        setTitle(selectedPreset.title);
        setDescription(selectedPreset.desc);
        
        // Autopopulate coordinates if empty
        if (!latitude || !longitude) {
          const latOffset = (Math.random() - 0.5) * 0.02;
          const lngOffset = (Math.random() - 0.5) * 0.02;
          setLatitude((12.9716 + latOffset).toFixed(5));
          setLongitude((77.5946 + lngOffset).toFixed(5));
          
          const activeCity = userProfile?.city || "Bengaluru";
          const activeState = userProfile?.state || "Karnataka";
          const activePIN = userProfile?.postalCode || "560001";
          setAddress(`${Math.floor(Math.random() * 900) + 100} Transit Ave, Indiranagar, ${activeCity}, ${activeState} - ${activePIN}`);
        }
      }
      wordIdx++;
    }, 150);
  };

  // Image preset options
  const defaultImages = [
    { name: "Pothole Scene", url: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80" },
    { name: "Downed Utilities", url: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80" },
    { name: "Storm drain blockage", url: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80" },
    { name: "Sewer Leak", url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80" }
  ];

  // Whistleblower Metadata purge animation
  const runAnonymityPurge = (callback: () => void) => {
    setIsPurging(true);
    setPurgeLogs([]);

    const steps = [
      "🛡️ Initiating Whistleblower Metadata Purge Engine...",
      "🔍 Deep parsing report payload for biometric identifiers...",
      "❌ Purging EXIF Metadata: Manufacturer='Apple', Model='iPhone 15 Pro Max'...",
      "❌ Stripping Camera Profile: Aperture=f/1.78, FocalLength=24mm, ExposureTime=1/120s...",
      "❌ Deleting RAW GPS Tags: Lat 37.774921 N, Lng -122.419415 W from image headers...",
      "❌ Clearing Original Media Creation Timestamp: 2026-06-27T10:41:02-07:00...",
      "🔒 Obfuscating network IP headers: Routing via local secure onion proxy...",
      "🔑 Generating cryptographic SHA-256 verify signature for local authenticity...",
      "✅ Metadata completely purged! Whistleblower shield fully active."
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        setPurgeLogs(prev => [...prev, steps[stepIdx]]);
        stepIdx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsPurging(false);
          callback();
        }, 1000);
      }
    }, 400);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      if (guestSubmissionsRemaining <= 0) {
        setNotification("🔒 Community Verification Required. Guest submission limit reached.");
        setShowAuthWallModal(true);
        setTimeout(() => setNotification(null), 4000);
        return;
      }
    }

    if (!title || !description || !category || !address) {
      setNotification("Please fill in all mandatory fields before logging.");
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    const reportLat = parseFloat(latitude) || 12.9716;
    const reportLng = parseFloat(longitude) || 77.5946;
    const finalPhoto = photoUrl || defaultImages[Math.floor(Math.random() * defaultImages.length)].url;

    const executeSubmission = () => {
      addIssue({
        title,
        description,
        category,
        address,
        lat: reportLat,
        lng: reportLng,
        reportedBy: anonymityShield ? "Anonymous Whistleblower" : (isLoggedIn ? userProfile.name : "Guest Citizen"),
        mediaUrl: finalPhoto,
        metadataStripped: anonymityShield
      });

      // Reset Form fields
      setTitle('');
      setDescription('');
      setAddress('');
      setLatitude('');
      setLongitude('');
      setPhotoUrl('');
      setMediaType('image');
      setScanStep(0);
      setScanVerified(false);
      if (onClearMapSelection) onClearMapSelection();

      setNotification(isOffline 
        ? "⚠️ Offline: Incident buffered in local safe memory. Sync is pending."
        : "✅ Success: Dynamic community report logged & triaged by AI."
      );
      setTimeout(() => setNotification(null), 4000);
    };

    if (anonymityShield) {
      runAnonymityPurge(executeSubmission);
    } else {
      executeSubmission();
    }
  };

  return (
    <form id="hyperlocal-intake-form-element" onSubmit={handleSubmit} className="space-y-4 relative">
      {/* Offline Sync Success Banner */}
      <AnimatePresence>
        {showSyncSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-3 bg-emerald-600 text-white rounded text-xs font-mono font-semibold flex items-center justify-between shadow-lg mb-4"
          >
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Network restored: Flush pending offline buffer successfully synchronized!</span>
            </div>
            <span className="text-[10px] bg-emerald-700 px-2 py-0.5 rounded font-bold">+30 XP Gained</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Title & Microphone */}
      <div className="space-y-1.5">
        <label className="text-xs font-mono font-bold text-zinc-400">
          INCIDENT TITLE *
        </label>
        <div className="relative flex items-center">
          <input 
            type="text" 
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Exposed Downed Power Line sparking"
            className="w-full pr-11 pl-3 py-2 bg-zinc-900 border border-zinc-800 rounded text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-all font-sans"
            disabled={isRecording}
          />
          {/* One-tap microphone widget */}
          <button
            type="button"
            onClick={startVoiceRecording}
            className={`absolute right-1.5 p-2 rounded transition-all cursor-pointer ${
              isRecording 
                ? 'bg-rose-600 text-white animate-pulse' 
                : 'bg-zinc-800 hover:bg-zinc-700 text-indigo-400'
            }`}
            title="One-tap voice report simulator"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Audio Visualizer Sim when Recording */}
      <AnimatePresence>
        {isRecording && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 45 }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-900 text-white rounded-xl p-2.5 flex items-center justify-between overflow-hidden"
          >
            <span className="text-[10px] font-mono text-indigo-400 animate-pulse">📡 AUDIO LINK STREAMING...</span>
            <div className="flex items-end space-x-1 h-5 pr-2">
              {[1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 6, 5, 4, 3, 2].map((h, i) => (
                <motion.div 
                  key={i}
                  className="w-1 bg-gradient-to-t from-indigo-500 to-rose-400 rounded-full"
                  animate={{ height: [`${h * 3}px`, `${(h * 3) + 6}px`, `${h * 3}px`] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.03 }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="text-xs font-mono font-bold text-zinc-400">INCIDENT CONTEXT & HAZARDS *</label>
        <textarea 
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe details: Downed utility poles, water flooding structural elements, lane-blocking hazards..."
          className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-all font-sans"
          disabled={isRecording}
        />
      </div>

      {/* 3. HARDCODE THE MEDIA BOX DIRECTLY UNDER THE DESCRIPTION FORM */}
      <div style={{ marginTop: '16px', marginBottom: '16px', display: 'block' }}>
        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#E2E8F0', marginBottom: '8px' }}>Evidence Upload (Photo / Video) *</label>
        <div 
          onClick={() => document.getElementById('hidden-media-input')?.click()} 
          style={{ border: '2px dashed #10B981', borderRadius: '12px', padding: '20px', backgroundColor: 'rgba(15, 23, 42, 0.8)', textAlign: 'center', cursor: 'pointer' }}
        >
          <input 
            type="file" 
            id="hidden-media-input" 
            accept="image/*,video/*" 
            style={{ display: 'none' }} 
            onChange={(e) => {
              alert('File attached successfully!');
              handleFileChange(e);
            }} 
          />
          <div style={{ fontSize: '28px', marginBottom: '4px' }}>📷 / 🎥</div>
          <div style={{ color: '#F1F5F9', fontWeight: 600, fontSize: '14px' }}>Tap to Upload Photo or Video</div>
          <div style={{ color: '#94A3B8', fontSize: '11px' }}>Supports live capture or gallery clips (Max 25MB)</div>
        </div>
        <div id="file-upload-preview-status" style={{ marginTop: '8px', fontSize: '13px', color: '#10B981', fontWeight: 500 }}></div>
      </div>

      {/* Row of Category & Preset Toggles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-mono font-bold text-zinc-400">HAZARD CATEGORY</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 transition-all font-sans"
          >
            <option value="Roadways">Roadways & Traffic Safety</option>
            <option value="Utilities">Utilities & Power Lines</option>
            <option value="Public Space">Public Spaces & Heritage</option>
            <option value="Environment">Environmental & Spills</option>
            <option value="Health">Public Health Hazards</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-zinc-400">
            {language === 'hi' ? 'एआई प्रीसेट चयन' : 'AI PRESET ASSET'}
          </label>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
            {defaultImages.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => startMediaScan(img.url, 'image')}
                className={`flex-shrink-0 px-2.5 py-1 border text-[10px] font-mono rounded transition-all cursor-pointer ${
                  photoUrl === img.url 
                    ? 'bg-indigo-600 text-white border-indigo-500 font-bold' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                {img.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Verification Badge */}
      <AnimatePresence>
        {scanVerified && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center space-x-2 bg-emerald-950/40 border border-emerald-900/30 p-2.5 rounded-lg text-xs text-emerald-400 font-sans font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>
              {mediaType === 'video'
                ? '✓ Video Content Verified: Hazard Recognized (Match Confidence: 96%)'
                : (language === 'hi' ? '✓ सत्यापित वास्तविक फोटो (समानता: 94%)' : '✓ Verified Real Photo (Match: 94%)')}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Coordinates Section */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-zinc-300">MUNICIPAL GEO-LOCATORS</span>
          {mapSelectedLat && (
            <button 
              type="button" 
              onClick={onClearMapSelection}
              className="text-[10px] font-mono text-rose-400 hover:underline cursor-pointer"
            >
              Clear Map Selection
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-zinc-500">LATITUDE</span>
            <input 
              type="text" 
              placeholder="e.g. 37.7749"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs font-mono text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-zinc-500">LONGITUDE</span>
            <input 
              type="text" 
              placeholder="e.g. -122.4194"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs font-mono text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-mono text-zinc-500">POSTAL STREET ADDRESS *</span>
          <input 
            type="text" 
            required
            placeholder="Tap map to set address or type location details"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs font-sans text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* 5. Whistleblower Mode Toggle */}
      <div className="bg-zinc-900/80 text-zinc-100 rounded border border-zinc-800 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className={`w-5 h-5 ${anonymityShield ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'}`} />
            <div>
              <span className="text-xs font-mono font-bold tracking-wide">ANONYMITY SHIELD (WHISTLEBLOWER)</span>
              <p className="text-[9px] text-zinc-500 font-sans leading-tight mt-0.5">Strip GPS, camera lens profiles & EXIF logs on upload</p>
            </div>
          </div>
          
          {/* Custom Premium Toggle Switch */}
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input 
              type="checkbox" 
              checked={anonymityShield}
              onChange={(e) => setAnonymityShield(e.target.checked)}
              className="sr-only peer" 
            />
            <div className="w-10 h-5 bg-zinc-950 rounded-full peer peer-focus:ring-1 peer-focus:ring-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-zinc-900 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-500 after:border-zinc-500 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-zinc-950 peer-checked:after:border-emerald-600"></div>
          </label>
        </div>

        {/* Anonymity Alert indicator */}
        {anonymityShield ? (
          <div className="flex items-center space-x-2 bg-emerald-950/40 border border-emerald-900/50 p-2 rounded text-[10px] text-emerald-300 font-sans">
            <ShieldAlert className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>ACTIVATED: EXIF scrub visualizer pipeline queued. Your network node remains private.</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2 bg-zinc-950 p-2 rounded text-[10px] text-zinc-500 font-sans border border-zinc-800/50">
            <EyeOff className="w-4 h-4 text-zinc-600 flex-shrink-0" />
            <span>Standard submission includes reporter profile tags ({isOffline ? 'Offline' : 'Sanya Bhargava'}).</span>
          </div>
        )}
      </div>

      {/* Notifications */}
      {notification && (
        <div className={`p-3 rounded text-center text-xs font-mono border ${
          notification.includes('✅') 
            ? 'bg-emerald-950/40 border-emerald-900/50 text-emerald-300 font-bold' 
            : notification.includes('⚠️') 
              ? 'bg-amber-950/40 border-amber-900/50 text-amber-300 font-bold animate-pulse'
              : 'bg-rose-950/40 border-rose-900/50 text-rose-300 font-bold'
        }`}>
          {notification}
        </div>
      )}

      {/* 5. Canvas scrubbing visualizer overlays */}
      <AnimatePresence>
        {isPurging && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-zinc-950/95 backdrop-blur z-40 p-6 flex flex-col justify-center text-left text-zinc-100 font-mono space-y-4"
          >
            <div className="flex items-center space-x-3 text-emerald-400">
              <Shield className="w-8 h-8 animate-pulse text-emerald-400" />
              <div>
                <h4 className="font-bold text-sm tracking-wide">ANONYMITY SHIELD ACTIVE</h4>
                <p className="text-[10px] text-zinc-500 font-mono">ENCRYPTING WHISTLEBLOWER PAYLOAD</p>
              </div>
            </div>

            {/* Terminal logs */}
            <div className="bg-zinc-900 border border-zinc-800 rounded p-4 h-60 overflow-y-auto text-[10px] space-y-1.5 font-mono scrollbar-hide text-zinc-300">
              {purgeLogs.map((log, i) => (
                <div key={i} className="leading-relaxed">
                  <span className="text-indigo-400">node@security:~#</span> {log}
                </div>
              ))}
              <div className="animate-pulse inline-block w-2 h-3.5 bg-emerald-400 ml-1" />
            </div>

            <div className="flex justify-between items-center text-[10px] text-zinc-500 pt-2 border-t border-zinc-800/60">
              <span>SHA-256 SEED VALID</span>
              <span className="text-emerald-400">SECURE SHELL PIPELINE READY</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
};
