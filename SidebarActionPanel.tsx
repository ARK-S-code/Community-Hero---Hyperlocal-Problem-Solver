import React from 'react';
import { useApp } from '../context/AppContext';
import { Award, Zap, Shield, Trophy, CheckCircle, Clock, RefreshCw, Star } from 'lucide-react';
import { motion } from 'motion/react';

export const SidebarActionPanel: React.FC = () => {
  const { userProfile, dailyMilestones, toggleMilestone, timeRemaining, resetDailyMilestones, completeMilestone, language } = useApp();

  // Tier Colors & Icons mapping
  const getTierDetails = (tier: string) => {
    switch (tier) {
      case 'Bronze Hero':
        return { color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', ringColor: '#d97706', label: 'Bronze Class' };
      case 'Silver Hero':
        return { color: 'text-slate-500', bg: 'bg-slate-50 border-slate-200', ringColor: '#64748b', label: 'Silver Class' };
      case 'Gold Hero':
        return { color: 'text-yellow-500', bg: 'bg-yellow-50 border-yellow-200', ringColor: '#eab308', label: 'Gold Class' };
      case 'Platinum Hero':
        return { color: 'text-cyan-500', bg: 'bg-cyan-50 border-cyan-200', ringColor: '#06b6d4', label: 'Platinum Class' };
      case 'Mythic Hero':
        return { color: 'text-purple-600 bg-purple-50 border-purple-200', ringColor: '#9333ea', label: 'Mythic Legend' };
      default:
        return { color: 'text-emerald-500', bg: 'bg-emerald-50 border-emerald-200', ringColor: '#10b981', label: 'Citizen' };
    }
  };

  const tierDetails = getTierDetails(userProfile.tier);

  // SVG Progress Ring calculations
  // Radius = 45, Circumference = 2 * PI * R ≈ 282.7
  const maxPoints = 500;
  const percentage = Math.min(100, (userProfile.points / maxPoints) * 100);
  const strokeDashoffset = 282.7 - (282.7 * percentage) / 100;

  // Local Leaderboards
  const leaderboards = [
    { rank: 1, zip: "400001 (Mumbai)", points: 4820, active: false },
    { rank: 2, zip: "110001 (New Delhi)", points: 3950, active: false },
    { rank: 3, zip: "452001 (Indore)", points: 3110, active: false },
    { rank: 4, zip: `${userProfile.postalCode || '560001'} (Current)`, points: 2890, active: true }, // Active user's postal code
    { rank: 5, zip: "560038 (Indiranagar)", points: 2150, active: false }
  ];

  return (
    <div id="citizen-action-panel" className="bg-zinc-950/80 rounded-lg border border-zinc-800 p-5 space-y-5 flex flex-col h-full backdrop-blur">
      {/* Profile and Tier Segment */}
      <div className="flex items-center space-x-4 pb-4 border-b border-zinc-800">
        <div className="relative flex-shrink-0">
          {/* Progress Ring */}
          <svg className="w-20 h-20 transform -rotate-90">
            <circle
              cx="40"
              cy="40"
              r="36"
              className="stroke-zinc-800 fill-none"
              strokeWidth="6"
            />
            <motion.circle
              cx="40"
              cy="40"
              r="36"
              className="fill-none"
              stroke={tierDetails.ringColor}
              strokeWidth="6"
              strokeDasharray="226.2" // 2 * PI * 36 ≈ 226.2
              initial={{ strokeDashoffset: 226.2 }}
              animate={{ strokeDashoffset: 226.2 - (226.2 * (userProfile.points % 100)) / 100 }}
              transition={{ duration: 1, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>
          {/* Avatar */}
          <div className="absolute inset-0 m-auto w-14 h-14 rounded-full overflow-hidden border-2 border-zinc-900 shadow-inner">
            <img 
              referrerPolicy="no-referrer"
              src={userProfile.avatarUrl} 
              alt={userProfile.name} 
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center space-x-1.5">
            <h3 className="font-sans font-semibold text-zinc-100 leading-tight">{userProfile.name}</h3>
            <Shield className={`w-4 h-4 ${tierDetails.color}`} />
          </div>
          <p className="text-xs font-mono text-zinc-400 mt-0.5">District 5 Member</p>
          
          <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-medium tracking-wide border bg-zinc-900 text-zinc-300 border-zinc-800">
            {userProfile.tier.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Civic Level & XP Tracking Bar */}
      <div className="bg-zinc-900/50 border border-zinc-850 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-wider block">
              {language === 'hi' ? 'नागरिक स्तर' : 'CIVIC LEVEL'}
            </span>
            <span className="text-sm font-sans font-black text-zinc-100 block mt-0.5">
              {language === 'hi' ? `स्तर ${userProfile.level || 3}: ${userProfile.levelName || 'Neighborhood Guardian'}` : `Level ${userProfile.level || 3}: ${userProfile.levelName || 'Neighborhood Guardian'}`}
            </span>
          </div>
          <div className="bg-indigo-600/10 p-2 rounded-lg border border-indigo-500/30 text-indigo-400">
            <Trophy className="w-5 h-5 fill-indigo-400/25 text-indigo-400 animate-pulse" />
          </div>
        </div>

        {/* Smooth XP Progress Bar */}
        <div className="space-y-1">
          <div className="w-full bg-zinc-950 rounded-full h-3.5 border border-zinc-850 p-0.5 overflow-hidden">
            <motion.div 
              className="bg-indigo-600 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((userProfile.xp || 750) / (userProfile.maxXp || 1000)) * 100}%` }}
              transition={{ type: "spring", stiffness: 60, damping: 15 }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
            <span>{userProfile.xp || 750} / {userProfile.maxXp || 1000} XP</span>
            <span>{Math.floor(((userProfile.xp || 750) / (userProfile.maxXp || 1000)) * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Daily Milestones */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-sans font-semibold text-sm text-zinc-100 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-500" />
            Daily Impact Checklist
          </h4>
          <div className="flex items-center text-rose-400 space-x-1 text-xs font-mono font-semibold bg-rose-950/30 px-2 py-0.5 rounded border border-rose-900/50">
            <Clock className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
            <span>{timeRemaining}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {dailyMilestones.map((milestone) => (
            <div 
              key={milestone.id}
              onClick={() => toggleMilestone(milestone.id)}
              className={`group flex items-start space-x-3 p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                milestone.completed 
                  ? 'bg-emerald-950/20 border-emerald-900/30 text-zinc-500 line-through' 
                  : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 shadow-sm text-zinc-300'
              }`}
            >
              <div className="flex-shrink-0 mt-0.5">
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                  milestone.completed 
                    ? 'bg-emerald-600 border-emerald-700 text-white' 
                    : 'border-zinc-700 group-hover:border-zinc-600 bg-zinc-950'
                }`}>
                  {milestone.completed && <CheckCircle className="w-3 h-3 stroke-[3]" />}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium leading-normal truncate">{milestone.title}</p>
                <span className="inline-flex items-center text-[10px] font-mono mt-1 text-emerald-400 font-semibold">
                  +{milestone.pointsReward} Influence XP
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Citizen Safety Training Simulator Box */}
        <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-lg p-3.5 space-y-2 mt-2">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-sans font-bold text-indigo-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400 animate-pulse" />
              Citizen Safety Training
            </h5>
            <span className="text-[9px] font-mono bg-indigo-900/40 px-1.5 py-0.5 rounded text-indigo-300">Simulator Active</span>
          </div>
          <p className="text-[10px] text-zinc-400 font-sans leading-normal">
            Take a 30-second hazard verification simulation to earn hero credentials and complete daily milestones.
          </p>
          <button
            type="button"
            onClick={() => {
              completeMilestone("m-4");
            }}
            className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-semibold text-xs rounded transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            Launch Safety Training (+30 XP)
          </button>
        </div>

        <button 
          onClick={resetDailyMilestones}
          className="w-full py-1.5 text-center text-[11px] font-mono font-bold text-zinc-400 hover:text-zinc-200 bg-zinc-900 hover:bg-zinc-800 rounded border border-zinc-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          Force Midnight Refresh Simulation
        </button>
      </div>

      {/* Localized Postal Code Leaderboard */}
      <div className="space-y-3 pt-2">
        <h4 className="font-sans font-semibold text-sm text-zinc-100 flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-yellow-500" />
          Postal Code Leaderboard
        </h4>

        <div className="space-y-1.5 bg-zinc-900/50 p-2.5 rounded border border-zinc-800">
          {leaderboards.map((lead) => (
            <div 
              key={lead.rank}
              className={`flex items-center justify-between py-1.5 px-2.5 rounded text-xs transition-all ${
                lead.active 
                  ? 'bg-indigo-600 text-white font-bold shadow-sm scale-[1.02]' 
                  : 'text-zinc-400'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <span className={`font-mono font-bold w-4 text-center ${lead.active ? 'text-white' : 'text-zinc-600'}`}>
                  #{lead.rank}
                </span>
                <span className="font-sans">{lead.zip}</span>
              </div>
              <div className="flex items-center space-x-1 font-mono font-bold">
                <span>{lead.active ? lead.points + (userProfile.points - 240) : lead.points}</span>
                <Star className={`w-3 h-3 ${lead.active ? 'fill-white text-white' : 'text-zinc-500 fill-zinc-500'}`} />
              </div>
            </div>
          ))}
        </div>
        <p className="text-[10px] font-sans text-zinc-500 text-center leading-relaxed">
          Points generated within ZIP sectors count directly towards local area safety rankings. Next sector rewards yield double on Sunday resets.
        </p>
      </div>
    </div>
  );
};
