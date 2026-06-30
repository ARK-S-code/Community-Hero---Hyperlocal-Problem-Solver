import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Award, Zap, Shield, Trophy, CheckCircle, Clock, RefreshCw, Star, Info, Play, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const DailyTasksView: React.FC = () => {
  const { 
    userProfile, 
    dailyMilestones, 
    toggleMilestone, 
    timeRemaining, 
    resetDailyMilestones, 
    completeMilestone 
  } = useApp();

  // Simulated state for interactive training simulator modal
  const [showSimulator, setShowSimulator] = useState(false);
  const [simulationStep, setSimulationStep] = useState(1);
  const [simulationLog, setSimulationLog] = useState<string[]>([]);
  const [simulatorSuccess, setSimulatorSuccess] = useState(false);

  // SVG Progress Ring calculations
  const maxPoints = 500;
  const percentage = Math.min(100, (userProfile.points / maxPoints) * 100);

  // Simulated launch simulator function
  const runSimulation = () => {
    setShowSimulator(true);
    setSimulationStep(1);
    setSimulatorSuccess(false);
    setSimulationLog(["🛡️ SECURE CIVIC SIMULATOR DETECTED...", "📡 Connecting with District 5 Sensor Hub..."]);

    const logs = [
      "⚠️ HAZARD DETECTED: Soil moisture anomaly on Mission St Sub-quadrant-D.",
      "🔍 ANALYSIS: Cross-referencing sewer acoustic telemetry with water flow data...",
      "🔬 DETERMINATION: Active sewer back-pressure leak confirmed. Triage level set to HIGH.",
      "📝 GENERATING COMPLIANCE NOTICE: Drafting legal escalation brief for Dept of Public Works...",
      "🔒 STRIPPING EXIF METADATA: Activating Whistleblower shield for safety...",
      "✅ PROTOCOL RESOLVED: Dynamic incident logged into the municipal queue!"
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < logs.length) {
        setSimulationLog(prev => [...prev, logs[i]]);
        setSimulationStep(prev => prev + 1);
        i++;
      } else {
        clearInterval(interval);
        setSimulatorSuccess(true);
        completeMilestone("m-4");
      }
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header section with Timer */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-lg font-sans font-extrabold text-zinc-100 flex items-center gap-2">
            <Zap className="w-5 h-5 text-indigo-400 fill-indigo-500 animate-pulse" />
            Daily Challenges
          </h2>
          <p className="text-xs text-zinc-400">Complete tasks to earn Influence XP, climb Hero Tiers, and clear city zones</p>
        </div>
        <div className="flex items-center text-rose-400 space-x-2 text-xs font-mono font-bold bg-rose-950/40 px-3.5 py-1.5 rounded border border-rose-900/50">
          <Clock className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
          <span>Resetting in: {timeRemaining}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Progress & Tier Status Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">Milestone Level</h3>
            
            <div className="flex items-center space-x-4">
              <div className="relative flex-shrink-0">
                {/* Visual Progress ring */}
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    className="stroke-zinc-800 fill-none"
                    strokeWidth="6"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    className="stroke-indigo-500 fill-none"
                    strokeWidth="6"
                    strokeDasharray="263.8" // 2 * PI * 42 ≈ 263.8
                    strokeDashoffset={263.8 - (263.8 * percentage) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                {/* Avatar */}
                <div className="absolute inset-0 m-auto w-16 h-16 rounded-full overflow-hidden border-2 border-zinc-900 shadow-xl">
                  <img referrerPolicy="no-referrer" src={userProfile.avatarUrl} alt={userProfile.name} className="w-full h-full object-cover" />
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase">Current Standing</span>
                <h4 className="text-base font-sans font-extrabold text-zinc-100 flex items-center gap-1.5">
                  {userProfile.tier}
                  <Shield className="w-4 h-4 text-indigo-400" />
                </h4>
                <p className="text-xs text-zinc-400 mt-1">User: <span className="text-zinc-200 font-bold">{userProfile.name}</span></p>
                <p className="text-[10px] font-mono text-zinc-500 mt-0.5">Primary Sector: {userProfile.postalCode}</p>
              </div>
            </div>

            {/* Score metrics */}
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-zinc-800/60">
              <div className="bg-zinc-950 p-3 rounded border border-zinc-850">
                <span className="text-[9px] font-mono text-zinc-500 uppercase block">Total points</span>
                <p className="text-lg font-sans font-extrabold text-indigo-400 mt-0.5">{userProfile.points} XP</p>
              </div>
              <div className="bg-zinc-950 p-3 rounded border border-zinc-850">
                <span className="text-[9px] font-mono text-zinc-500 uppercase block">XP to Max Tier</span>
                <p className="text-lg font-sans font-extrabold text-zinc-300 mt-0.5">{Math.max(0, 500 - userProfile.points)} XP</p>
              </div>
            </div>
          </div>

          {/* Citizen Training Box */}
          <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-lg p-5 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl" />
            
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-indigo-400 font-bold tracking-widest uppercase">STATION PROTOCOL SIMULATION</span>
              <span className="text-[9px] font-mono bg-indigo-900/50 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800/30">SIM-LINK</span>
            </div>

            <h4 className="text-sm font-sans font-extrabold text-zinc-100">Citizen Safety Training Simulator</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Verify local sensor logs, soil hydration readings, and power cable impedance. Completing the safety simulation awards +30 XP instantly.
            </p>

            <button
              onClick={runSimulation}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold text-xs uppercase tracking-wider rounded shadow transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.99]"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Launch Safety Simulation (+30 XP)</span>
            </button>
          </div>
        </div>

        {/* Right Side: Interactive Checklist */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
              <Award className="w-4 h-4 text-indigo-400" />
              Impact Tasks Checklist
            </h3>
            <span className="text-[10px] font-mono text-zinc-500">Tap to toggle completion manually</span>
          </div>

          <div className="space-y-3">
            {dailyMilestones.map((milestone) => (
              <div 
                key={milestone.id}
                onClick={() => toggleMilestone(milestone.id)}
                className={`flex items-start justify-between p-4 rounded-lg border transition-all duration-200 cursor-pointer ${
                  milestone.completed 
                    ? 'bg-emerald-950/20 border-emerald-900/30 text-zinc-500 line-through' 
                    : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-200'
                }`}
              >
                <div className="flex items-start space-x-3.5 min-w-0">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                      milestone.completed 
                        ? 'bg-emerald-600 border-emerald-700 text-white' 
                        : 'border-zinc-700 bg-zinc-950 hover:border-zinc-500'
                    }`}>
                      {milestone.completed && <CheckCircle className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-sans">{milestone.title}</h4>
                    <p className="text-[10px] font-mono text-zinc-500 mt-1 flex items-center gap-1">
                      <span>Status:</span>
                      <span className={milestone.completed ? 'text-emerald-400' : 'text-amber-500'}>
                        {milestone.completed ? 'Completed' : 'Pending Verification'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className={`text-[10px] font-mono font-extrabold px-2 py-1 rounded ${
                    milestone.completed ? 'bg-zinc-900 text-zinc-500' : 'bg-emerald-950/30 border border-emerald-900/50 text-emerald-400'
                  }`}>
                    +{milestone.pointsReward} XP
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Force midnight reset button */}
          <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-lg p-4 flex flex-col sm:flex-row gap-3 justify-between items-center mt-6">
            <div className="flex items-start space-x-2.5">
              <Info className="w-5 h-5 text-zinc-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">Sandbox Control</span>
                <p className="text-[10px] text-zinc-500 font-sans mt-0.5">Simulate midnight clock rollover to refresh all daily checklists instantly</p>
              </div>
            </div>
            
            <button 
              onClick={resetDailyMilestones}
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-mono font-bold text-xs border border-zinc-850 rounded flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Midnight Rollover</span>
            </button>
          </div>
        </div>
      </div>

      {/* Simulator Overlay Modal */}
      <AnimatePresence>
        {showSimulator && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col max-h-[85vh] shadow-2xl"
            >
              {/* Simulator Header */}
              <div className="px-6 py-4 border-b border-zinc-850 bg-zinc-950/60 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-indigo-400 animate-pulse fill-indigo-400" />
                  <div>
                    <h3 className="font-sans font-bold text-xs text-zinc-100 uppercase">Citizen Safety Simulator</h3>
                    <p className="text-[9px] font-mono text-zinc-500">Node Channel: D5-SimLink-Secure</p>
                  </div>
                </div>
                {!simulatorSuccess && (
                  <button 
                    onClick={() => setShowSimulator(false)}
                    className="text-xs text-zinc-500 hover:text-zinc-300 font-mono"
                  >
                    ABORT
                  </button>
                )}
              </div>

              {/* Simulation Terminal Logs */}
              <div className="flex-1 p-6 overflow-y-auto bg-zinc-950/80 font-mono text-[11px] text-zinc-300 space-y-2 min-h-64 select-none scrollbar-none">
                {simulationLog.map((log, index) => (
                  <div key={index} className="leading-relaxed">
                    <span className="text-indigo-400">steward@sim-link:~#</span> {log}
                  </div>
                ))}
                {!simulatorSuccess && (
                  <div className="flex items-center space-x-1.5 animate-pulse text-indigo-400 mt-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Executing simulation parameters...</span>
                  </div>
                )}
              </div>

              {/* Success Footer */}
              <div className="px-6 py-4 border-t border-zinc-850 bg-zinc-950/40 flex items-center justify-between">
                <span className="text-[10px] font-mono text-zinc-500">Status: {simulatorSuccess ? 'COMPLETE' : 'RUNNING'}</span>
                
                {simulatorSuccess ? (
                  <button
                    onClick={() => setShowSimulator(false)}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold text-xs uppercase tracking-wider rounded shadow transition-all cursor-pointer"
                  >
                    Acknowledge Training (+30 XP)
                  </button>
                ) : (
                  <span className="text-[10px] text-zinc-400 animate-pulse font-mono font-bold">PLEASE HOLD...</span>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
