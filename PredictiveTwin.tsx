import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Activity, ShieldAlert, TrendingUp, Zap, HelpCircle, HardDrive, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PredictiveTwin: React.FC = () => {
  const { sectors } = useApp();
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStep, setScanStep] = useState('');
  const [selectedSector, setSelectedSector] = useState(sectors[0]);

  const triggerGridScan = () => {
    setScanning(true);
    setScanProgress(0);
    setScanStep('Initiating laser raster of underground assets...');

    const steps = [
      { p: 15, msg: "Broadcasting sonar telemetry to Presidio Water Trunk B..." },
      { p: 35, msg: "Measuring underground pipe cavitation metrics..." },
      { p: 55, msg: "Retrieving grid load impedance records for Mission Sub-Grid A..." },
      { p: 75, msg: "Validating sensor feedback matching historical climate datasets..." },
      { p: 90, msg: "Computing failure probability using Gemini 1.5 Predictive model..." },
      { p: 100, msg: "Heatmap updated. Next prognostics cached successfully!" }
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        setScanProgress(steps[stepIdx].p);
        setScanStep(steps[stepIdx].msg);
        stepIdx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setScanning(false);
        }, 800);
      }
    }, 600);
  };

  const historicalTrends = [
    { type: "Micro-voltage drop triggers", count: 142, trend: "+14% vs last mo", status: "Critical Overload" },
    { type: "Recurrent hydraulic pressure warnings", count: 88, trend: "+32% vs last mo", status: "Severe Cavitation" },
    { type: "Blind-spot collision records", count: 64, trend: "-5% vs last mo", status: "Improving" },
    { type: "Localized drainage back-pressure leaks", count: 41, trend: "+8% vs last mo", status: "Impaired Outlet" }
  ];

  return (
    <div id="predictive-twin-panel" className="bg-zinc-950/80 rounded-lg border border-zinc-800 p-5 space-y-5 backdrop-blur">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-800 pb-4 gap-4">
        <div>
          <h3 className="font-sans font-bold text-zinc-100 flex items-center gap-1.5">
            <TrendingUp className="w-5 h-5 text-indigo-500" />
            Infrastructure Risk Twin Matrix
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">Heat-map forecasting and 30-day municipal failure prognosis</p>
        </div>

        {/* Scan Trigger Button */}
        <button
          onClick={triggerGridScan}
          disabled={scanning}
          className={`px-4 py-2 rounded text-xs font-mono font-bold uppercase tracking-wider border flex items-center gap-2 transition-all cursor-pointer ${
            scanning 
              ? 'bg-zinc-900 border-zinc-800 text-zinc-500' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-700 shadow-lg active:scale-[0.99]'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
          <span>{scanning ? 'SCANNING SECTOR GRID...' : 'Trigger Laser Scanning'}</span>
        </button>
      </div>

      {/* Interactive Scan Overlay overlay */}
      <AnimatePresence>
        {scanning && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-zinc-900/55 text-emerald-400 rounded p-3.5 font-mono text-[11px] space-y-3 border border-zinc-800"
          >
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5 animate-pulse">
                <Activity className="w-4 h-4 animate-spin text-emerald-400" />
                ACTIVE DEEP INFRASTRUCTURE RADAR SWEEP
              </span>
              <span>{scanProgress}%</span>
            </div>
            {/* ProgressBar */}
            <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
              <motion.div 
                className="bg-emerald-400 h-full rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: `${scanProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <p className="text-zinc-400 italic text-[10px]">{scanStep}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid: Sector selector & Prognosis logs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Side: Interactive Sectors selector */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-zinc-400 uppercase">Interactive Grid Sectors</span>
            <span className="text-[10px] font-sans text-zinc-500">Select sector to view details</span>
          </div>

          <div className="space-y-2.5">
            {sectors.map((sector) => {
              const isHigh = sector.failureRiskPercent >= 70;
              const isSelected = selectedSector.sectorId === sector.sectorId;

              return (
                <div
                  key={sector.sectorId}
                  onClick={() => setSelectedSector(sector)}
                  className={`p-3.5 rounded border transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-zinc-900 text-white border-zinc-700 shadow-md' 
                      : 'bg-zinc-900/20 border-zinc-800/80 hover:bg-zinc-900/40 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold font-sans">{sector.name}</h4>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      isHigh 
                        ? isSelected ? 'bg-rose-600 text-white' : 'bg-rose-950/50 border border-rose-900/50 text-rose-400'
                        : isSelected ? 'bg-amber-600 text-zinc-950' : 'bg-amber-950/50 border border-amber-900/50 text-amber-400'
                    }`}>
                      {sector.failureRiskPercent}% RISK
                    </span>
                  </div>

                  <p className={`text-[10px] mt-1.5 line-clamp-1 ${isSelected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                    📍 Risk Sector: {sector.primaryRiskType}
                  </p>

                  <div className="flex items-center justify-between mt-3 text-[10px] font-mono">
                    <span className={isSelected ? 'text-indigo-400' : 'text-indigo-500'}>
                      Historical Reports: {sector.historicalReportsCount}
                    </span>
                    <span className={isSelected ? 'text-zinc-400' : 'text-zinc-500'}>
                      Radius: {sector.radius}m
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Prognostic Failure Log for Selected Sector */}
        <div className="bg-zinc-900/30 border border-zinc-800 rounded p-4 space-y-3.5">
          <div className="flex items-center space-x-2 border-b border-zinc-800/80 pb-3">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <div>
              <h4 className="text-xs font-mono font-bold text-zinc-100">30-DAY FAULT PROGNOSIS REPORT</h4>
              <p className="text-[10px] text-zinc-400 font-sans mt-0.5">Sector: {selectedSector.name}</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-zinc-900 border border-zinc-800/80 p-3 rounded">
              <div>
                <span className="text-[9px] font-mono text-zinc-500">PRIMARY RISK TYPE</span>
                <p className="font-sans font-bold text-zinc-100 mt-0.5">{selectedSector.primaryRiskType}</p>
              </div>
              <div>
                <span className="text-[9px] font-mono text-zinc-500">NEXT THREAT PEAK</span>
                <p className="font-sans font-bold text-rose-400 mt-0.5">July 15 - July 18, 2026</p>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[9px] font-mono text-zinc-500 uppercase">Digital Twin Algorithmic Forecast logs</span>
              
              <div className="space-y-2 text-[10.5px] leading-relaxed text-zinc-400">
                <div className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0" />
                  <p>
                    <strong className="text-zinc-200">Historical Correlation:</strong> Over {selectedSector.historicalReportsCount} verified localized incident reports match this sector coordinate.
                  </p>
                </div>
                
                <div className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0" />
                  <p>
                    <strong className="text-zinc-200">Infrastructure Age:</strong> Pipelines/substations in this quadrant have exceeded design service life limits, leading to mechanical stress thresholds.
                  </p>
                </div>

                <div className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0" />
                  <p>
                    <strong className="text-zinc-200">Failure Action Trigger:</strong> Immediate protective reinforcement is advised. Upgrades to conduit thickness or relay controller processors before peak summer cooling/heating loads hit are highly recommended.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-indigo-950/30 border border-indigo-900/50 rounded p-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-indigo-400 animate-pulse" />
                <span className="text-[10px] font-mono text-indigo-400 font-bold">Prognosis Severity Level</span>
              </div>
              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                selectedSector.failureRiskPercent >= 70 
                  ? 'bg-rose-950/50 border border-rose-900/50 text-rose-400' 
                  : 'bg-amber-950/50 border border-amber-900/50 text-amber-400'
              }`}>
                {selectedSector.failureRiskPercent >= 70 ? 'CRITICAL SHUTDOWN RISK' : 'ELEVATED ALERT'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Report Clusters */}
      <div className="border-t border-zinc-800/80 pt-5 space-y-3.5">
        <span className="text-xs font-mono font-bold text-zinc-400 uppercase block">Historical Incident Cluster Analytics</span>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {historicalTrends.map((trend, i) => (
            <div key={i} className="bg-zinc-900/30 border border-zinc-800 p-3.5 rounded space-y-1">
              <span className="text-[10px] font-sans text-zinc-400 line-clamp-1">{trend.type}</span>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-sans font-bold text-zinc-100">{trend.count}</span>
                <span className="text-[9px] font-mono font-semibold text-rose-400">{trend.trend}</span>
              </div>
              <span className="inline-flex items-center text-[9px] font-mono text-indigo-400 font-bold bg-indigo-950/40 border border-indigo-900/50 px-1.5 py-0.5 rounded mt-1">
                {trend.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
