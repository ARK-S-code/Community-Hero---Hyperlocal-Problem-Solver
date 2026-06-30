import React from 'react';
import { useApp } from '../context/AppContext';
import { Trophy, Shield, Award, Users, Star, ArrowUpRight, Medal } from 'lucide-react';
import { motion } from 'motion/react';

export const LeaderboardsView: React.FC = () => {
  const { userProfile } = useApp();

  // Simulated Neighborhood data
  const neighborhoods = [
    { zip: "560001", name: "Ashok Nagar (Bengaluru)", solved: 142, activeStewards: 89, points: 12450, rank: 1, change: "+12%" },
    { zip: "400001", name: "Fort (Mumbai)", solved: 128, activeStewards: 114, points: 11120, rank: 2, change: "+18%" },
    { zip: "110001", name: "Connaught Place (New Delhi)", solved: 95, activeStewards: 62, points: 8400, rank: 3, change: "+4%" },
    { zip: "452001", name: "Indore G.P.O. (Indore)", solved: 84, activeStewards: 53, points: 7210, rank: 4, change: "+9%" },
    { zip: "560038", name: "Indiranagar (Bengaluru)", solved: 73, activeStewards: 48, points: 6150, rank: 5, change: "+15%" },
  ];

  interface Steward {
    name: string;
    avatar: string;
    points: number;
    tier: string;
    reports: number;
    fixes: number;
    isCurrentUser?: boolean;
  }

  // Top simulated stewards
  const simulatedStewards: Steward[] = [
    { name: "Arthur Pendelton", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80", points: 980, tier: "Platinum Hero", reports: 34, fixes: 28 },
    { name: "Elena Rostova", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80", points: 740, tier: "Platinum Hero", reports: 25, fixes: 19 },
    { name: "Devon Carter", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80", points: 620, tier: "Gold Hero", reports: 21, fixes: 15 },
  ];

  const lowerStewards: Steward[] = [
    { name: "Sarah Jenkins", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80", points: 450, tier: "Gold Hero", reports: 14, fixes: 11 },
    { name: "Officer Bradley", avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&q=80", points: 320, tier: "Silver Hero", reports: 11, fixes: 8 },
  ];

  // Inject current user dynamically based on points
  const allStewards: Steward[] = [
    ...simulatedStewards,
    { 
      name: userProfile.name || "Sanya Bhargava", 
      avatar: userProfile.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80", 
      points: userProfile.points, 
      tier: userProfile.tier, 
      reports: userProfile.totalReports, 
      fixes: userProfile.totalFixes,
      isCurrentUser: true 
    },
    ...lowerStewards
  ].sort((a, b) => b.points - a.points);

  // Hero Tier Thresholds
  const tierThresholds = [
    { name: "Mythic Hero", xp: "1000+ XP", color: "from-purple-500 to-indigo-500", desc: "Supreme guardian of municipal integrity" },
    { name: "Platinum Hero", xp: "601 - 1000 XP", color: "from-sky-400 to-indigo-500", desc: "Distinguished emergency responder & guide" },
    { name: "Gold Hero", xp: "301 - 600 XP", color: "from-amber-400 to-orange-500", desc: "Highly reliable community safety champion" },
    { name: "Silver Hero", xp: "101 - 300 XP", color: "from-slate-300 to-slate-500", desc: "Active local safety monitor and patrol support" },
    { name: "Bronze Hero", xp: "0 - 100 XP", color: "from-amber-700 to-amber-900", desc: "Registered neighborhood civil monitor" }
  ];

  return (
    <div className="space-y-6">
      {/* Overview stats header */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h2 className="text-lg font-sans font-extrabold text-zinc-100 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Leaderboards
          </h2>
          <p className="text-xs text-zinc-400">Competitive coordination to secure municipal quadrants and safety ranks</p>
        </div>
        <div className="flex gap-4">
          <div className="text-right">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Your Standing</span>
            <p className="text-sm font-sans font-extrabold text-indigo-400">{userProfile.tier}</p>
          </div>
          <div className="text-right border-l border-zinc-800 pl-4">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Influence XP</span>
            <p className="text-sm font-sans font-extrabold text-emerald-400">{userProfile.points} XP</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Neighborhood Rankings */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-400" />
              Neighborhood Power Grid
            </h3>
            <span className="text-[10px] font-mono text-zinc-500">Live Solved Stats</span>
          </div>

          <div className="space-y-3">
            {neighborhoods.filter(n => n.name.toLowerCase().includes((userProfile.city || 'Indore').toLowerCase())).map((n, i) => {
              const isUserPostal = n.zip === userProfile.postalCode;
              return (
                <div 
                  key={n.zip}
                  className={`p-3.5 rounded-lg border flex items-center justify-between transition-all ${
                    isUserPostal 
                      ? 'bg-indigo-950/20 border-indigo-500/50 shadow-md shadow-indigo-500/5' 
                      : 'bg-zinc-900/30 border-zinc-800/80 hover:border-zinc-700/60'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-bold ${
                      i === 0 ? 'bg-yellow-500/15 text-yellow-500 border border-yellow-500/30' :
                      i === 1 ? 'bg-slate-400/15 text-slate-300 border border-slate-400/30' :
                      i === 2 ? 'bg-amber-700/15 text-amber-600 border border-amber-700/30' :
                      'bg-zinc-950 text-zinc-400 border border-zinc-800/80'
                    }`}>
                      {i + 1}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold font-sans text-zinc-100 flex items-center gap-1.5">
                        {n.name}
                        {isUserPostal && <span className="bg-indigo-600 text-white text-[8px] font-mono font-bold px-1.5 py-0.5 rounded tracking-wider">YOUR SECTOR</span>}
                      </h4>
                      <p className="text-[10px] font-mono text-zinc-500 mt-0.5">Zip: {n.zip} • {n.activeStewards} Active users</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-sans font-extrabold text-zinc-100">{n.points.toLocaleString()} pts</p>
                    <span className="text-[9px] font-mono text-emerald-400 font-bold">{n.solved} Resolved • {n.change}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Steward Honor Roll Leaderboard */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
              <Medal className="w-4 h-4 text-indigo-400" />
              Leaderboard
            </h3>
            <span className="text-[10px] font-mono text-zinc-500">Global City Standings</span>
          </div>

          <div className="bg-zinc-950/40 border border-zinc-800 rounded-lg p-1.5 space-y-1">
            {allStewards.map((steward, idx) => {
              const rank = idx + 1;
              return (
                <div 
                  key={steward.name}
                  className={`p-3 rounded-md flex items-center justify-between transition-all ${
                    steward.isCurrentUser 
                      ? 'bg-indigo-600/15 border border-indigo-500/40 shadow' 
                      : 'border border-transparent hover:bg-zinc-900/40'
                  }`}
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <span className={`w-5 text-center text-xs font-mono font-bold ${
                      rank === 1 ? 'text-yellow-400' :
                      rank === 2 ? 'text-slate-300' :
                      rank === 3 ? 'text-amber-500' : 'text-zinc-500'
                    }`}>
                      #{rank}
                    </span>

                    <div className="w-9 h-9 rounded-full overflow-hidden border border-zinc-800 flex-shrink-0">
                      <img referrerPolicy="no-referrer" src={steward.avatar} alt={steward.name} className="w-full h-full object-cover" />
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-xs font-bold font-sans text-zinc-100 flex items-center gap-1.5 truncate">
                        {steward.name}
                        {steward.isCurrentUser && <span className="bg-emerald-600 text-white text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase">YOU</span>}
                      </h4>
                      <p className="text-[9px] font-mono text-zinc-500 mt-0.5 uppercase">
                        {steward.tier} • {steward.reports} reports • {steward.fixes} fixes solved
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-mono font-bold text-indigo-400">{steward.points} XP</p>
                    <span className="text-[9px] font-sans text-zinc-500">Rank</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Segment: Hero Tier Progression Explanation */}
      <div className="border-t border-zinc-800/80 pt-6 space-y-4">
        <div>
          <h3 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <Award className="w-4.5 h-4.5 text-indigo-400" />
            Hero Tier Progression Map
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">Solve safety hazards, upvote alerts, and clear training simulators to rise through tiers</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {tierThresholds.map((tier) => {
            const isUserTier = userProfile.tier === tier.name;
            return (
              <div 
                key={tier.name}
                className={`p-4 rounded-lg border text-left flex flex-col justify-between space-y-3 transition-all relative overflow-hidden ${
                  isUserTier 
                    ? 'bg-zinc-900 border-indigo-500 shadow-md' 
                    : 'bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/40'
                }`}
              >
                {/* Visual glow on user tier card */}
                {isUserTier && (
                  <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-indigo-500 rounded-bl" />
                )}

                <div className="space-y-1">
                  <span className={`text-[10px] font-mono font-bold bg-gradient-to-r ${tier.color} bg-clip-text text-transparent`}>
                    {tier.name}
                  </span>
                  <p className="text-[10px] text-zinc-400 leading-snug">{tier.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60 mt-auto">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold">{tier.xp}</span>
                  {isUserTier ? (
                    <span className="text-[8px] font-mono text-emerald-400 font-extrabold uppercase tracking-widest">ACTIVE TIER</span>
                  ) : (
                    <span className="text-[8px] font-mono text-zinc-600 uppercase tracking-widest">LOCKED</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
