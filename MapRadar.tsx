import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Issue, SectorRisk } from '../types';
import { Compass, Crosshair, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapRadarProps {
  onMapClick?: (lat: number, lng: number, address: string) => void;
  selectedLat?: number | null;
  selectedLng?: number | null;
  digitalTwinMode?: boolean;
  setDigitalTwinMode?: (val: boolean) => void;
  mapTheme?: 'dark' | 'light';
}

const CITIES = [
  { name: "Indore", state: "Madhya Pradesh", pin: "452001", lat: 22.7196, lng: 75.8577 },
  { name: "Mumbai", state: "Maharashtra", pin: "400001", lat: 19.0760, lng: 72.8777 },
  { name: "New Delhi", state: "Delhi", pin: "110001", lat: 28.6139, lng: 77.2090 },
  { name: "Bengaluru", state: "Karnataka", pin: "560001", lat: 12.9716, lng: 77.5946 }
];

export const MapRadar: React.FC<MapRadarProps> = ({ 
  onMapClick, 
  selectedLat, 
  selectedLng,
  digitalTwinMode = false,
  setDigitalTwinMode,
  mapTheme = 'dark'
}) => {
  const { 
    issues, 
    sectors, 
    selectedIssueId, 
    setSelectedIssueId, 
    userProfile,
    updateProfile,
    detectedCoords
  } = useApp();

  const [activeCityName, setActiveCityName] = useState<string>("Indore");
  const [hoveredIssue, setHoveredIssue] = useState<Issue | null>(null);
  const [hoveredSector, setHoveredSector] = useState<SectorRisk | null>(null);
  const [geoLocked, setGeoLocked] = useState(false);

  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Keep ref of values for leaflet click events to avoid re-binding click handler
  const userProfileRef = useRef(userProfile);
  useEffect(() => {
    userProfileRef.current = userProfile;
  }, [userProfile]);

  // Geocoding and address generation helper when user taps the map
  const handleMapClickEvent = (clickLat: number, clickLng: number) => {
    if (!onMapClick) return;

    const activeCity = userProfileRef.current?.city || "Indore";
    const activeState = userProfileRef.current?.state || "Madhya Pradesh";
    const activePIN = userProfileRef.current?.postalCode || "452001";

    let neighborhoodName = "Central Sector";
    if (activeCity === "Bengaluru") {
      if (clickLat > 12.98) neighborhoodName = "Malleswaram Grid";
      else if (clickLat < 12.94) neighborhoodName = "Jayanagar Sector";
      else if (clickLng < 77.57) neighborhoodName = "Rajajinagar Zone";
      else if (clickLng > 77.61) neighborhoodName = "Indiranagar Sub-Grid";
      else neighborhoodName = "Ashok Nagar";
    } else if (activeCity === "Mumbai") {
      if (clickLat > 19.06) neighborhoodName = "Bandra West";
      else if (clickLat < 18.96) neighborhoodName = "Colaba Sector";
      else if (clickLng < 72.84) neighborhoodName = "Andheri Grid";
      else if (clickLng > 72.86) neighborhoodName = "Dharavi Zone";
      else neighborhoodName = "Nariman Point";
    } else if (activeCity === "New Delhi") {
      if (clickLat > 28.62) neighborhoodName = "Connaught Circus";
      else if (clickLat < 28.58) neighborhoodName = "Saket Sector";
      else if (clickLng < 77.20) neighborhoodName = "Dwarka Grid";
      else if (clickLng > 77.24) neighborhoodName = "Karol Bagh";
      else neighborhoodName = "Chanakyapuri";
    } else if (activeCity === "Indore") {
      if (clickLat > 22.74) neighborhoodName = "Vijay Nagar";
      else if (clickLat < 22.70) neighborhoodName = "Rajendra Nagar";
      else if (clickLng < 75.84) neighborhoodName = "Sudama Nagar";
      else if (clickLng > 75.87) neighborhoodName = "Palasia Sector";
      else neighborhoodName = "Chhappan Grid";
    }

    const streetNumber = Math.floor(Math.random() * 80) + 10;
    const simulatedAddress = `${streetNumber}, 4th Main Rd, ${neighborhoodName}, ${activeCity}, ${activeState} - ${activePIN}`;

    onMapClick(
      parseFloat(clickLat.toFixed(5)),
      parseFloat(clickLng.toFixed(5)),
      simulatedAddress
    );
  };

  // 1. Initialize Map Instance
  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
      const defaultCity = CITIES.find(c => c.name.toLowerCase() === (userProfile?.city || "indore").toLowerCase()) || CITIES[0];
      
      const map = L.map(mapRef.current, {
        center: [defaultCity.lat, defaultCity.lng],
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
      });

      // CartoDB Dynamic tile layer according to starting theme
      const tileLayer = L.tileLayer(
        mapTheme === 'light' 
          ? 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
          : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', 
        { maxZoom: 20 }
      ).addTo(map);
      tileLayerRef.current = tileLayer;

      const layerGroup = L.layerGroup().addTo(map);
      layerGroupRef.current = layerGroup;
      mapInstanceRef.current = map;

      // Register map click listener
      map.on('click', (e: L.LeafletMouseEvent) => {
        handleMapClickEvent(e.latlng.lat, e.latlng.lng);
      });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  // Sync Map Theme changes dynamically
  useEffect(() => {
    if (tileLayerRef.current) {
      const newUrl = mapTheme === 'light'
        ? 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
      tileLayerRef.current.setUrl(newUrl);
    }
  }, [mapTheme]);

  // 2. Synchronize Map Center with Active City Choice
  useEffect(() => {
    if (userProfile?.city) {
      const match = CITIES.find(c => c.name.toLowerCase() === userProfile.city.toLowerCase());
      if (match) {
        setActiveCityName(match.name);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([match.lat, match.lng], 13);
        }
      }
    }
  }, [userProfile?.city]);

  // 3. User Geolocation Auto-Locking on Login Success
  useEffect(() => {
    if (userProfile?.isLoggedIn && !geoLocked && mapInstanceRef.current) {
      setGeoLocked(true);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const userLat = position.coords.latitude;
            const userLng = position.coords.longitude;
            if (mapInstanceRef.current) {
              mapInstanceRef.current.setView([userLat, userLng], 15, {
                animate: true,
                duration: 2.0
              });
            }
          },
          (error) => {
            console.warn('Native geolocation failed or blocked:', error);
          },
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }
    }
  }, [userProfile?.isLoggedIn, geoLocked]);

  // 4. Center Camera smoothly when an Issue is selected or placed pin is highlighted
  useEffect(() => {
    if (mapInstanceRef.current) {
      if (selectedIssueId) {
        const issue = issues.find(i => i.id === selectedIssueId);
        if (issue) {
          mapInstanceRef.current.setView([issue.location.lat, issue.location.lng], 15, {
            animate: true,
            duration: 1.5
          });
        }
      } else if (selectedLat && selectedLng) {
        mapInstanceRef.current.setView([selectedLat, selectedLng], 15, {
          animate: true,
          duration: 1.5
        });
      }
    }
  }, [selectedIssueId, selectedLat, selectedLng, issues]);

  // 5. Render/Update Map Markers dynamically based on Map Modes and States
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (digitalTwinMode) {
      // Heatmap glowing zones represent predictive sector risks
      sectors.forEach((sector) => {
        const isHighRisk = sector.failureRiskPercent >= 70;
        
        // Outer glowing safety boundary circle
        const sectorCircle = L.circle([sector.lat, sector.lng], {
          radius: sector.radius * 2,
          color: isHighRisk ? '#f43f5e' : '#f59e0b',
          fillColor: isHighRisk ? '#f43f5e' : '#f59e0b',
          fillOpacity: 0.12,
          weight: 1.2,
          dashArray: '6, 4'
        });

        // Glowing center dot
        const centerDot = L.circleMarker([sector.lat, sector.lng], {
          radius: 7,
          color: '#ffffff',
          fillColor: isHighRisk ? '#f43f5e' : '#f59e0b',
          fillOpacity: 1,
          weight: 1.5
        });

        // Hover events
        const setHoverOn = () => setHoveredSector(sector);
        const setHoverOff = () => setHoveredSector(null);

        sectorCircle.on('mouseover', setHoverOn).on('mouseout', setHoverOff);
        centerDot.on('mouseover', setHoverOn).on('mouseout', setHoverOff);

        sectorCircle.addTo(layerGroup);
        centerDot.addTo(layerGroup);
      });
    } else {
      // Normal interactive crowdsourced infrastructure issues
      issues.forEach((issue) => {
        const isCritical = issue.riskLevel === 'CRITICAL';
        const isSelected = issue.id === selectedIssueId;
        const isResolved = issue.status === 'Resolved';

        let markerColorClass = 'bg-sky-500';
        let shadowColorClass = 'rgba(14, 165, 233, 0.7)';
        
        if (isCritical) {
          markerColorClass = 'bg-rose-500';
          shadowColorClass = 'rgba(244, 63, 94, 0.9)';
        } else if (issue.riskLevel === 'HIGH') {
          markerColorClass = 'bg-amber-500';
          shadowColorClass = 'rgba(245, 158, 11, 0.85)';
        } else if (isResolved) {
          markerColorClass = 'bg-slate-500 border-slate-600';
          shadowColorClass = 'rgba(148, 163, 184, 0.45)';
        }

        // Custom premium divIcon html
        const customHtml = `
          <div class="relative flex items-center justify-center">
            ${(isCritical || issue.upvotes > 50) ? `
              <div class="absolute w-12 h-12 rounded-full bg-current opacity-25 animate-ping" style="color: ${isCritical ? '#f43f5e' : '#eab308'}; animation-duration: 2.8s;"></div>
            ` : ''}
            <div class="w-8 h-8 rounded-full flex items-center justify-center border-2 border-white/45 backdrop-blur-sm transition-all duration-300 ${isSelected ? 'scale-125 border-dashed border-emerald-400' : 'hover:scale-115'}" style="box-shadow: 0 0 14px ${shadowColorClass}; background: rgba(8, 13, 24, 0.7)">
              <div class="w-3.5 h-3.5 rounded-full ${markerColorClass} border border-white"></div>
            </div>
          </div>
        `;

        const icon = L.divIcon({
          html: customHtml,
          className: 'custom-leaflet-marker',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker([issue.location.lat, issue.location.lng], { icon });
        
        marker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          setSelectedIssueId(issue.id);
        });

        marker.on('mouseover', () => setHoveredIssue(issue));
        marker.on('mouseout', () => setHoveredIssue(null));

        marker.addTo(layerGroup);
      });

      // Temporary map click placement pin
      if (selectedLat && selectedLng) {
        const tempHtml = `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-10 h-10 rounded-full bg-emerald-400 opacity-25 animate-ping" style="animation-duration: 2s;"></div>
            <div class="w-8 h-8 rounded-full flex items-center justify-center border-2 border-emerald-400 bg-slate-950/80" style="box-shadow: 0 0 12px rgba(52, 211, 153, 0.85);">
              <div class="w-3.5 h-3.5 rounded-full bg-emerald-400 border border-white"></div>
            </div>
          </div>
        `;
        const tempIcon = L.divIcon({
          html: tempHtml,
          className: 'temp-leaflet-marker',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });
        const tempMarker = L.marker([selectedLat, selectedLng], { icon: tempIcon });
        tempMarker.addTo(layerGroup);
      }
    }
  }, [issues, sectors, selectedIssueId, selectedLat, selectedLng, digitalTwinMode]);

  // 6. Map resize listener to prevent layout distortion on resizing
  useEffect(() => {
    const handleResize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleCityChange = (cityName: string) => {
    setActiveCityName(cityName);
    const cityObj = CITIES.find(c => c.name === cityName);
    if (cityObj) {
      updateProfile({
        city: cityObj.name,
        state: cityObj.state,
        postalCode: cityObj.pin
      });
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setView([cityObj.lat, cityObj.lng], 13, { animate: true });
      }
    }
  };

  const handleRecenterOnUser = () => {
    if (navigator.geolocation && mapInstanceRef.current) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          mapInstanceRef.current?.setView([position.coords.latitude, position.coords.longitude], 15, {
            animate: true,
            duration: 1.5
          });
        },
        (error) => {
          console.warn('Recenter failed:', error);
          // Fallback to active city center
          const cityObj = CITIES.find(c => c.name === activeCityName);
          if (cityObj) {
            mapInstanceRef.current?.setView([cityObj.lat, cityObj.lng], 13, { animate: true });
          }
        }
      );
    }
  };

  return (
    <div id="collaborative-map-radar" className="relative w-full h-full bg-[#0B1220] md:rounded-none md:border-0 border-0 overflow-hidden flex flex-col select-none group/map">
      
      {/* Stylesheet injector to force map vector styling dynamically */}
      <style>{`
        .leaflet-container {
          width: 100% !important;
          height: 100% !important;
          background: ${mapTheme === 'light' ? '#F8FAFC' : '#0B1220'} !important;
          outline: none;
        }
        .leaflet-tile {
          ${mapTheme === 'dark' 
            ? 'filter: brightness(0.65) contrast(1.4) saturate(0.9) hue-rotate(200deg) !important; opacity: 0.85;' 
            : 'filter: none !important;'}
        }
        .leaflet-pane svg path {
          stroke: ${mapTheme === 'light' ? '#CBD5E1' : '#334155'} !important;
          stroke-width: 1.5 !important;
        }
        .custom-leaflet-marker, .temp-leaflet-marker {
          background: none !important;
          border: none !important;
        }
        .leaflet-pane {
          z-index: 1 !important;
        }
        .leaflet-top, .leaflet-bottom {
          z-index: 10 !important;
        }
      `}</style>

      {/* ENHANCE DARK MODE MAP VISIBILITY OVERLAY */}
      {mapTheme === 'dark' && (
        <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center overflow-hidden">
          {/* Concentric grid rings and alignment radar vectors */}
          <svg className="absolute w-[140%] h-[140%] opacity-70 animate-pulse" style={{ animationDuration: '8s' }} viewBox="0 0 1000 1000">
            <defs>
              <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(20, 184, 166, 0.08)" />
                <stop offset="60%" stopColor="rgba(20, 184, 166, 0.02)" />
                <stop offset="100%" stopColor="rgba(20, 184, 166, 0)" />
              </radialGradient>
            </defs>
            
            {/* Ambient radar sweep background */}
            <circle cx="500" cy="500" r="450" fill="url(#radar-glow)" />

            {/* Concentric grid coordinate rings */}
            <circle cx="500" cy="500" r="120" fill="none" stroke="rgba(20, 184, 166, 0.25)" strokeWidth="1.2" strokeDasharray="4 6" />
            <circle cx="500" cy="500" r="240" fill="none" stroke="rgba(20, 184, 166, 0.25)" strokeWidth="1.5" />
            <circle cx="500" cy="500" r="360" fill="none" stroke="rgba(20, 184, 166, 0.25)" strokeWidth="1.2" strokeDasharray="6 8" />
            <circle cx="500" cy="500" r="450" fill="none" stroke="rgba(20, 184, 166, 0.25)" strokeWidth="2.0" />

            {/* Radar alignment vectors */}
            <line x1="50" y1="500" x2="950" y2="500" stroke="rgba(20, 184, 166, 0.25)" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="500" y1="50" x2="500" y2="950" stroke="rgba(20, 184, 166, 0.25)" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="182" y1="182" x2="818" y2="818" stroke="rgba(20, 184, 166, 0.15)" strokeWidth="1.0" strokeDasharray="2 4" />
            <line x1="182" y1="818" x2="818" y2="182" stroke="rgba(20, 184, 166, 0.15)" strokeWidth="1.0" strokeDasharray="2 4" />

            {/* Coordinate markings */}
            <text x="505" y="145" fill="rgba(20, 184, 166, 0.45)" className="font-mono text-[9px] tracking-wider">LAT ZONE: +22.7410</text>
            <text x="505" y="865" fill="rgba(20, 184, 166, 0.45)" className="font-mono text-[9px] tracking-wider">LAT ZONE: -22.7030</text>
            <text x="145" y="495" fill="rgba(20, 184, 166, 0.45)" className="font-mono text-[9px] tracking-wider">LNG ZONE: -75.8420</text>
            <text x="855" y="495" fill="rgba(20, 184, 166, 0.45)" className="font-mono text-[9px] tracking-wider">LNG ZONE: +75.8750</text>
          </svg>

          {/* High-visibility bone-white landmark points (e.g. MG Road, Vijay Nagar) */}
          <div className="absolute inset-0 pointer-events-none font-mono text-[9px] font-extrabold tracking-widest">
            {activeCityName === 'Indore' && (
              <>
                <div className="absolute top-[25%] left-[65%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>VIJAY NAGAR</span>
                </div>
                <div className="absolute top-[55%] left-[75%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>PALASIA SECTOR</span>
                </div>
                <div className="absolute top-[75%] left-[25%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>SUDAMA NAGAR</span>
                </div>
                <div className="absolute top-[48%] left-[45%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>CHHAPPAN GRID</span>
                </div>
              </>
            )}
            {activeCityName === 'Bengaluru' && (
              <>
                <div className="absolute top-[35%] left-[68%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>MG ROAD</span>
                </div>
                <div className="absolute top-[25%] left-[30%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>MALLESWARAM GRID</span>
                </div>
                <div className="absolute top-[70%] left-[40%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>JAYANAGAR SECTOR</span>
                </div>
              </>
            )}
            {activeCityName === 'Mumbai' && (
              <>
                <div className="absolute top-[25%] left-[35%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>BANDRA WEST</span>
                </div>
                <div className="absolute top-[80%] left-[50%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>COLABA SECTOR</span>
                </div>
              </>
            )}
            {activeCityName === 'New Delhi' && (
              <>
                <div className="absolute top-[40%] left-[50%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>CONNAUGHT CIRCUS</span>
                </div>
                <div className="absolute top-[75%] left-[60%] text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] flex flex-col items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]"></span>
                  <span>SAKET SECTOR</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Top Map Header Controls */}
      <div className="absolute top-4 left-4 z-20 justify-center items-center pointer-events-none flex">
        <div className="bg-slate-950/80 backdrop-blur-md border border-slate-800/50 rounded-full px-4 py-1.5 flex items-center space-x-2 shadow-lg pointer-events-auto">
          <Compass className="w-3.5 h-3.5 text-emerald-400" />
          <select
            value={activeCityName}
            onChange={(e) => handleCityChange(e.target.value)}
            className="bg-transparent text-slate-200 text-xs font-sans font-bold uppercase tracking-wider focus:outline-none border-none cursor-pointer py-0.5"
          >
            {CITIES.map((c) => (
              <option key={c.name} value={c.name} className="bg-slate-950 text-slate-200">
                Hub: {c.name.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Elegant Floating Right Hand Controls shifted down to accommodate top-right floating theme button */}
      <div className="absolute top-20 right-4 z-20 flex flex-col space-y-2 pointer-events-auto">
        <button 
          onClick={() => mapInstanceRef.current?.zoomIn()}
          className="w-8 h-8 rounded-lg bg-slate-950/85 backdrop-blur border border-slate-800/80 flex items-center justify-center text-slate-300 hover:text-white hover:border-emerald-500/50 transition-all shadow-lg text-lg font-bold animate-none"
          title="Zoom In"
        >
          +
        </button>
        <button 
          onClick={() => mapInstanceRef.current?.zoomOut()}
          className="w-8 h-8 rounded-lg bg-slate-950/85 backdrop-blur border border-slate-800/80 flex items-center justify-center text-slate-300 hover:text-white hover:border-emerald-500/50 transition-all shadow-lg text-lg font-bold animate-none"
          title="Zoom Out"
        >
          −
        </button>
        <button
          onClick={handleRecenterOnUser}
          className="w-8 h-8 rounded-lg bg-slate-950/85 backdrop-blur border border-slate-800/80 flex items-center justify-center text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 transition-all shadow-lg"
          title="My Location / Recenter"
        >
          <Crosshair className="w-4 h-4" />
        </button>
      </div>

      {/* Geospatial Map Container (Direct Mount Target) */}
      <div 
        ref={mapRef} 
        id="leaflet-map-element" 
        className="w-full h-full cursor-crosshair bg-[#0B1220]"
      />

      {/* Custom Info Tooltip Overlays (Issues or Sector on hover) */}
      <div className="hidden md:block absolute bottom-4 right-4 z-10 pointer-events-none">
        <AnimatePresence>
          {hoveredIssue && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="max-w-xs bg-slate-950/95 backdrop-blur border border-slate-800 rounded-xl p-3.5 shadow-2xl pointer-events-auto"
            >
              <div className="flex items-start justify-between">
                <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-mono font-bold ${
                  hoveredIssue.riskLevel === 'CRITICAL' 
                    ? 'bg-rose-500/20 text-rose-400' 
                    : hoveredIssue.riskLevel === 'HIGH'
                      ? 'bg-amber-500/20 text-amber-400'
                      : hoveredIssue.status === 'Resolved'
                        ? 'bg-slate-500/20 text-slate-400'
                        : 'bg-sky-500/20 text-sky-400'
                }`}>
                  {hoveredIssue.riskLevel} - {hoveredIssue.status}
                </span>
                <span className="text-[9px] font-mono text-slate-500">Upvotes: {hoveredIssue.upvotes}</span>
              </div>
              <h5 className="font-sans font-bold text-xs text-white mt-1.5 line-clamp-1">{hoveredIssue.title}</h5>
              <p className="font-sans text-[10px] text-slate-400 line-clamp-2 mt-0.5">{hoveredIssue.description}</p>
              <div className="mt-2 text-[9px] font-mono text-slate-500 border-t border-slate-800/80 pt-1.5 truncate">
                📍 {hoveredIssue.location.address}
              </div>
            </motion.div>
          )}

          {hoveredSector && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="max-w-xs bg-slate-950/95 backdrop-blur border border-slate-800 rounded-xl p-3.5 shadow-2xl pointer-events-auto text-slate-200"
            >
              <div className="flex items-center justify-between">
                <h5 className="font-sans font-bold text-xs text-emerald-400">{hoveredSector.name}</h5>
                <span className="text-[10px] font-mono font-bold text-rose-400">{hoveredSector.failureRiskPercent}% Fail Prob.</span>
              </div>
              <div className="space-y-1.5 mt-2">
                <p className="text-[10px] text-slate-400"><strong className="text-slate-300">Dominant Danger:</strong> {hoveredSector.primaryRiskType}</p>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${hoveredSector.failureRiskPercent >= 70 ? 'bg-rose-500' : 'bg-amber-500'}`}
                    style={{ width: `${hoveredSector.failureRiskPercent}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
