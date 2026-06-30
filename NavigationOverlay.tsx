import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { LeaderboardsView } from './LeaderboardsView';
import { DailyTasksView } from './DailyTasksView';
import { AuthManager } from './AuthManager';
import { 
  Menu, X, Shield, Award, Trophy, Zap, Newspaper, 
  UserCheck, Search, AlertCircle, Sparkles, MessageSquare, 
  ArrowUpRight, Info, LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const NavigationOverlay: React.FC = () => {
  const { 
    issues,
    userProfile, 
    isLoggedIn,
    upvoteIssue,
    setSelectedIssueId,
    latestToast,
    setLatestToast,
    isOffline,
    offlineBuffer,
    setShowAuthModal,
    language,
    setLanguage,
    isNavigationOpen: isOpen,
    setIsNavigationOpen: setIsOpen,
    activeNavigationTab: activeSubTab,
    setActiveNavigationTab: setActiveSubTab
  } = useApp();

  const [attemptedTab, setAttemptedTab] = useState<'leaderboard' | 'tasks' | 'news' | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = isLoggedIn;

  // Intercept view and redirect to profile if not logged in
  useEffect(() => {
    if (!isAuthenticated && (activeSubTab === 'leaderboard' || activeSubTab === 'tasks' || activeSubTab === 'news')) {
      setAttemptedTab(activeSubTab);
      setActiveSubTab('profile');
    }
  }, [isAuthenticated, activeSubTab]);

  // Seamless transition back after successful authentication
  useEffect(() => {
    if (isAuthenticated && attemptedTab) {
      setActiveSubTab(attemptedTab);
      setAttemptedTab(null);
    }
  }, [isAuthenticated, attemptedTab]);

  // Search & Filters for News Feed inside drawer
  const [newsSearch, setNewsSearch] = useState('');
  const [newsCategory, setNewsCategory] = useState('All');
  const [newsRisk, setNewsRisk] = useState('All');

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  // Viewport scroll reset on opening/closing menu or changing sub-tabs
  useEffect(() => {
    window.scrollTo(0, 0);
    if (drawerRef.current) {
      drawerRef.current.scrollTop = 0;
    }
  }, [isOpen, activeSubTab]);

  // Filter issues based on criteria for Civic News
  const filteredIssues = issues.filter(issue => {
    const activeCityLower = (userProfile?.city || "Indore").toLowerCase();
    const matchesCity = issue.location.address.toLowerCase().includes(activeCityLower);

    const matchesSearch = 
      issue.title.toLowerCase().includes(newsSearch.toLowerCase()) ||
      issue.description.toLowerCase().includes(newsSearch.toLowerCase()) ||
      issue.location.address.toLowerCase().includes(newsSearch.toLowerCase());
      
    const matchesCategory = newsCategory === 'All' || issue.category === newsCategory;
    const matchesRisk = newsRisk === 'All' || issue.riskLevel === newsRisk;

    return matchesCity && matchesSearch && matchesCategory && matchesRisk;
  });

  return (
    <>
      {/* Floating Hamburger Trigger (Elegantly styled top-left dark glass circle) */}
      <button
        id="hamburger-trigger"
        onClick={toggleMenu}
        className="fixed top-4 left-4 z-50 w-12 h-12 flex items-center justify-center bg-slate-900/90 backdrop-blur-md rounded-full border border-slate-800/80 text-white shadow-xl active:scale-95 transition-all focus:outline-none cursor-pointer"
        title="Main Navigation Menu"
      >
        <span className="text-xl leading-none font-bold select-none">{isOpen ? '✕' : '☰'}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Dark Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleMenu}
              className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm cursor-pointer"
            />

            {/* Slide-out Panel (Wide, full height screen scrollable container) */}
            <motion.div
              ref={drawerRef}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="fixed top-0 right-0 bottom-0 z-40 w-full md:w-[520px] bg-zinc-950 border-l border-zinc-900/80 flex flex-col p-6 shadow-2xl overflow-y-auto h-[100dvh] max-h-screen scrollbar-none"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-900 mt-12">
                <div className="flex items-center space-x-2.5">
                  <div className="bg-indigo-600/15 p-2 rounded-lg border border-indigo-500/30 text-indigo-400">
                    <Shield className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="font-sans font-black text-sm tracking-wider text-zinc-100 leading-none">
                      {language === 'hi' ? 'उपयोगकर्ता खाता' : 'USER ACCOUNT'}
                    </h2>
                    <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mt-1">Community Response & Stats</p>
                  </div>
                </div>
                <button
                  onClick={toggleMenu}
                  className="text-zinc-500 hover:text-zinc-200 font-mono text-[10px] uppercase font-bold tracking-wider hover:underline"
                >
                  CLOSE [X]
                </button>
              </div>

              {/* User Profile Mini Panel (Integrated at the top) */}
              <div className="my-5 p-4 bg-zinc-900/45 border border-zinc-900 rounded-xl space-y-4">
                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-indigo-600 shadow-lg flex-shrink-0">
                    <img 
                      referrerPolicy="no-referrer" 
                      src={userProfile.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"} 
                      alt={userProfile.name} 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-sans font-bold text-sm text-zinc-100 truncate leading-snug">{userProfile.name}</h4>
                      <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-900/30 px-1.5 py-0.5 rounded uppercase">
                        {userProfile.points} XP
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5 mt-0.5">
                      <Award className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wide">{userProfile.tier}</span>
                    </div>
                  </div>
                </div>

                {/* Contribution stats row */}
                <div className="grid grid-cols-2 gap-3.5 pt-3 border-t border-zinc-900/50">
                  <div className="bg-zinc-950/60 p-2 rounded border border-zinc-900 text-center">
                    <span className="text-[9px] font-mono text-zinc-500 block uppercase">Reports Filed</span>
                    <span className="text-xs font-sans font-extrabold text-zinc-200">{userProfile.totalReports}</span>
                  </div>
                  <div className="bg-zinc-950/60 p-2 rounded border border-zinc-900 text-center">
                    <span className="text-[9px] font-mono text-zinc-500 block uppercase">Fixes Verified</span>
                    <span className="text-xs font-sans font-extrabold text-indigo-400">{userProfile.totalFixes}</span>
                  </div>
                </div>
              </div>

              {/* Language Switcher Toggle (Embedded inside the Drawer) */}
              <div className="mb-5 flex items-center justify-between bg-zinc-900/40 border border-zinc-900/80 p-2.5 rounded-xl text-xs">
                <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase tracking-wider pl-2">
                  {language === 'hi' ? 'भाषा बदलें' : 'GRID LOCALE'}
                </span>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setLanguage('en')}
                    className={`px-3 py-1.5 rounded-lg transition-all text-[10px] font-bold cursor-pointer ${
                      language === 'en' 
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    ENGLISH
                  </button>
                  <button
                    onClick={() => setLanguage('hi')}
                    className={`px-3 py-1.5 rounded-lg transition-all text-[10px] font-bold cursor-pointer font-hindi ${
                      language === 'hi' 
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>
              </div>

              {/* Drawer Premium Segmented Tabs Navigation */}
              <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-900/40 border border-zinc-900 rounded-lg mb-6">
                {[
                  { id: 'leaderboard', label: language === 'hi' ? 'लीडरबोर्ड' : 'Leaderboard', icon: Trophy },
                  { id: 'tasks', label: language === 'hi' ? 'चुनौतियां' : 'Challenges', icon: Zap },
                  { id: 'news', label: language === 'hi' ? 'स्थानीय समाचार' : 'News Updates', icon: Newspaper },
                  { id: 'profile', label: language === 'hi' ? 'खाता' : 'Account', icon: UserCheck }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeSubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        if (!isAuthenticated && (tab.id === 'leaderboard' || tab.id === 'tasks' || tab.id === 'news')) {
                          setAttemptedTab(tab.id as any);
                          setActiveSubTab('profile');
                        } else {
                          setActiveSubTab(tab.id as any);
                        }
                      }}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-md transition-all border ${
                        isActive 
                          ? 'bg-indigo-600/10 border-indigo-500/50 text-indigo-400' 
                          : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-350 hover:bg-zinc-900/20'
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1" />
                      <span className="text-[10px] font-sans font-bold leading-none tracking-tight">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Sub-tab Scrollable Content area */}
              <div className="flex-1 space-y-4">
                
                {activeSubTab === 'leaderboard' && isAuthenticated && (
                  <div className="space-y-4">
                    <LeaderboardsView />
                  </div>
                )}

                {activeSubTab === 'tasks' && isAuthenticated && (
                  <div className="space-y-4">
                    <DailyTasksView />
                  </div>
                )}

                {activeSubTab === 'profile' && (
                  <div className="space-y-4">
                    {!isAuthenticated && (
                      <div className="p-4 bg-indigo-950/45 border-2 border-indigo-500/35 rounded-xl space-y-2 shadow-lg">
                        <p className="text-xs font-sans text-zinc-100 leading-relaxed font-semibold">
                          🔒 Verification Required. Please log in or create an account to view community leaderboards, claim automated daily task rewards, and browse local news updates.
                        </p>
                      </div>
                    )}
                    <AuthManager inline={true} onCloseMenu={() => setIsOpen(false)} />
                  </div>
                )}

                {activeSubTab === 'news' && isAuthenticated && (
                  <div className="space-y-4">
                    
                    {/* News Success Stories Live Ticker */}
                    <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-lg p-3 overflow-hidden relative flex items-center">
                      <span className="bg-emerald-600 text-white font-mono text-[8px] font-bold px-1.5 py-0.5 rounded tracking-wider mr-3 flex-shrink-0 animate-pulse">
                        LIVE SUCCESS TICKER
                      </span>
                      <div className="w-full overflow-hidden text-[11px] text-emerald-400 font-medium font-sans">
                        <div className="animate-[marquee_25s_linear_infinite] whitespace-nowrap inline-block">
                          🎉 SUCCESS: The critical water main failure on Elm Street has been completely patched under 2 hours! • 💡 COMPLETED: Citizen Safety Training simulation completed by 14 stewards today! • ⚡ ALERT: Standard down-voltage relay failure on Section 4 traffic box resolved successfully.
                        </div>
                      </div>
                    </div>

                    {/* Compact Filter & Search News Feed */}
                    <div className="bg-zinc-900/40 rounded-xl border border-zinc-900 p-3.5 space-y-3">
                      <div className="relative flex items-center">
                        <Search className="absolute left-2.5 w-3.5 h-3.5 text-zinc-500" />
                        <input
                          type="text"
                          placeholder="Search reports or areas..."
                          value={newsSearch}
                          onChange={(e) => setNewsSearch(e.target.value)}
                          className="w-full pl-8 pr-2.5 py-1.5 bg-zinc-950 border border-zinc-850 rounded-md text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newsCategory}
                          onChange={(e) => setNewsCategory(e.target.value)}
                          className="px-2 py-1 bg-zinc-950 border border-zinc-850 rounded text-[10px] text-zinc-300 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="All">All Categories</option>
                          <option value="Roadways">Roadways</option>
                          <option value="Utilities">Utilities</option>
                          <option value="Public Space">Public Spaces</option>
                          <option value="Environment">Environmental</option>
                        </select>
                        <select
                          value={newsRisk}
                          onChange={(e) => setNewsRisk(e.target.value)}
                          className="px-2 py-1 bg-zinc-950 border border-zinc-850 rounded text-[10px] text-zinc-300 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="All">All Risks</option>
                          <option value="CRITICAL">CRITICAL</option>
                          <option value="HIGH">HIGH</option>
                          <option value="MEDIUM">MEDIUM</option>
                          <option value="LOW">LOW</option>
                        </select>
                      </div>
                    </div>

                    {/* Results count header */}
                    <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 uppercase tracking-wider font-bold">
                      <span>ACTIVE REPORTS: {filteredIssues.length} MATCHES</span>
                      <span>Triage Feed</span>
                    </div>

                    {/* News items list */}
                    <div className="space-y-3">
                      {filteredIssues.map((issue) => {
                        const isCrit = issue.riskLevel === 'CRITICAL';
                        return (
                          <div
                            key={issue.id}
                            onClick={() => {
                              setSelectedIssueId(issue.id);
                              // Close menu on click so the map/context drawers are instantly visible
                              setIsOpen(false);
                            }}
                            className={`bg-zinc-900/60 hover:bg-zinc-900/90 border ${
                              isCrit ? 'border-red-950/60 hover:border-red-900/80' : 'border-zinc-900 hover:border-zinc-800'
                            } p-3 rounded-xl transition-all duration-150 cursor-pointer group flex flex-col gap-2.5`}
                          >
                            <div className="flex items-center justify-between">
                              <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                isCrit ? 'bg-red-600 text-white animate-pulse' : 'bg-zinc-850 text-zinc-400'
                              }`}>
                                {issue.riskLevel}
                              </span>
                              <span className="text-[9px] font-mono text-zinc-500 uppercase">{issue.category}</span>
                            </div>

                            <div className="flex gap-3">
                              {/* Media Thumbnail */}
                              <div className="w-16 h-16 rounded bg-zinc-950 overflow-hidden border border-zinc-850 flex-shrink-0 relative">
                                <img 
                                  referrerPolicy="no-referrer"
                                  src={issue.mediaUrl} 
                                  alt={issue.title} 
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                />
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <h4 className="font-sans font-bold text-xs text-zinc-200 truncate group-hover:text-indigo-400 transition-colors">
                                  {issue.title}
                                </h4>
                                <p className="text-[10px] text-zinc-400 line-clamp-2 mt-0.5 leading-snug">{issue.description}</p>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-900/50">
                              <div className="flex items-center justify-between text-[8px] font-mono text-zinc-500">
                                <span className="truncate max-w-[200px]">📍 {issue.location.address}</span>
                                <span>Reported: {issue.reportedBy}</span>
                              </div>
                              <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-zinc-900/30">
                                <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                                  👍 {language === 'hi' ? `${issue.upvotes} लोगों ने पुष्टि की` : `${issue.upvotes} people confirmed`}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    upvoteIssue(issue.id);
                                  }}
                                  className="px-2.5 py-1 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 font-bold text-[9px] rounded-md transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                >
                                  ▲ {language === 'hi' ? 'मैंने भी यह समस्या देखी' : 'I see this problem too'}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {filteredIssues.length === 0 && (
                        <p className="text-center py-8 text-zinc-500 text-xs font-sans">No matching reports found.</p>
                      )}
                    </div>

                  </div>
                )}

              </div>

              {/* Map Legend (Handy for mobile screens) */}
              <div className="mt-6 p-3.5 bg-zinc-900/40 border border-zinc-900 rounded-xl space-y-2">
                <p className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wide">Radar Map Key</p>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-sans text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600 border border-slate-950 flex-shrink-0" />
                    <span>🚨 Critical Level</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-slate-950 flex-shrink-0" />
                    <span>⚠️ High Warning</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500 border border-slate-950 flex-shrink-0" />
                    <span>⚡ Medium Warning</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-500 border border-slate-950 flex-shrink-0" />
                    <span>✓ Resolved / Low</span>
                  </div>
                </div>
              </div>

              {/* Bottom Footer Authority Metadata */}
              <div className="border-t border-zinc-900/80 pt-4 mt-8 text-[9px] font-mono text-zinc-600 space-y-1">
                <div className="flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                  <span>Grid Security Node Active • CH-4.8</span>
                </div>
                <p className="leading-relaxed">All local security triage records are verified locally via secure client-side trust hashes.</p>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
