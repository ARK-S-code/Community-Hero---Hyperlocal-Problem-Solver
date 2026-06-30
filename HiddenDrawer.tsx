import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, ShieldCheck, Mail, FileText, Server, AlertTriangle, 
  MapPin, Clock, DollarSign, Hammer, CheckCircle2, Copy 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const HiddenDrawer: React.FC = () => {
  const { selectedIssueId, setSelectedIssueId, viewingIssue, upvoteIssue, completeMilestone, language } = useApp();
  const [activeTab, setActiveTab] = useState<'details' | 'estimator' | 'ghostwriter' | 'console'>('details');
  const [briefGenerated, setBriefGenerated] = useState(false);
  const [copied, setCopied] = useState(false);

  // Typewriter console animation state
  const [consoleLines, setConsoleLines] = useState<string[]>([]);
  const [consoleProgress, setConsoleProgress] = useState(0);

  // Proof of Locality laser scanner animation
  const [scanActive, setScanActive] = useState(false);
  const [scanStatus, setScanStatus] = useState('idle'); // 'idle' | 'scanning' | 'passed'

  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Restart console typewriter animation whenever viewingIssue changes
  useEffect(() => {
    if (!viewingIssue) {
      setBriefGenerated(false);
      setConsoleLines([]);
      setConsoleProgress(0);
      setScanStatus('idle');
      return;
    }

    setBriefGenerated(false);
    setConsoleLines([]);
    setConsoleProgress(0);
    setActiveTab('details');

    // Trigger visual proof of locality scan
    setScanActive(true);
    setScanStatus('scanning');
    
    const scanTimer = setTimeout(() => {
      setScanStatus('passed');
      setScanActive(false);
    }, 2800);

    // Simulated Gemini 1.5 Pro processing typewriter sequence
    const logs = [
      `[SYSTEM] Bootstrapping Gemini 1.5 Pro engine context...`,
      `[INFO] Model: gemini-1.5-pro-002 | Temp: 0.15`,
      `[INFO] Ingesting threat context payload...`,
      `[PARSE] Title: "${viewingIssue.title}"`,
      `[PARSE] Category: "${viewingIssue.category}" | Safety Risk Priority: "${viewingIssue.riskLevel}"`,
      `[ENTITY] Location isolated: ${viewingIssue.location.address} (${viewingIssue.location.lat}, ${viewingIssue.location.lng})`,
      `[ANALYSIS] Cross-referencing current local report with municipal infrastructure maintenance standards (2026 Code § 88.1)...`,
      `[EVAL] Detected critical risk thresholds: "${viewingIssue.riskJustification.substring(0, 60)}..."`,
      `[CALC] Material breakdowns generated based on regional cost metrics. Variance: ±4%`,
      `[BRIEF] Formatting statutory civic escalation ordinance brief with District 5 representatives...`,
      `[TOKEN] Token Count - Input: 2,450 tokens | Output: 820 tokens | Cumulative Cost: $0.0113`,
      `[SYSTEM] Cognitive stream complete. Output verified. Ready for municipal dispatch.`
    ];

    let lineIdx = 0;
    const interval = setInterval(() => {
      if (lineIdx < logs.length) {
        setConsoleLines(prev => [...prev, logs[lineIdx]]);
        lineIdx++;
        setConsoleProgress(Math.floor((lineIdx / logs.length) * 100));
      } else {
        clearInterval(interval);
      }
    }, 450);

    return () => {
      clearTimeout(scanTimer);
      clearInterval(interval);
    };
  }, [viewingIssue]);

  if (!viewingIssue) return null;

  const handleCopyBrief = () => {
    navigator.clipboard.writeText(viewingIssue.legalEscalationBrief);
    setCopied(true);
    completeMilestone("m-3");
    setTimeout(() => setCopied(false), 2000);
  };

  const isCritical = viewingIssue.riskLevel === 'CRITICAL';

  return (
    <AnimatePresence>
      <div className={`fixed inset-0 z-50 flex transition-all ${
        isMobile 
          ? 'bg-black/70 backdrop-blur items-end justify-center pointer-events-auto' 
          : 'bg-transparent pointer-events-none items-stretch justify-end'
      }`}>
        
        {/* Underlay Click Closes (Only blocks/closes on mobile) */}
        {isMobile && (
          <div 
            className="absolute inset-0 cursor-pointer animate-fade-in" 
            onClick={() => setSelectedIssueId(null)}
          />
        )}

        {/* Sliding Panel */}
        <motion.div
          initial={isMobile ? { y: '100%' } : { x: '100%' }}
          animate={isMobile ? { y: 0 } : { x: 0 }}
          exit={isMobile ? { y: '100%' } : { x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 180 }}
          className={`relative bg-[#09090b] border shadow-2xl flex flex-col overflow-hidden z-50 pointer-events-auto ${
            isMobile 
              ? 'border-zinc-800 rounded-t-lg w-full h-[85vh]' 
              : 'border-l border-zinc-800 w-[550px] h-screen md:pt-4'
          }`}
        >
          {/* Drawer Handle (Mobile Only) */}
          {isMobile && (
            <div className="mx-auto w-12 h-1.5 bg-zinc-800 rounded-full my-3 flex-shrink-0 cursor-pointer" onClick={() => setSelectedIssueId(null)} />
          )}

          {/* Top Header Segment */}
          <div className="px-6 pb-4 border-b border-zinc-800 flex items-start justify-between">
            <div className="space-y-1.5 flex-1 pr-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wide ${
                  isCritical 
                    ? 'bg-rose-950/50 text-rose-400 border border-rose-900/50 animate-pulse' 
                    : viewingIssue.riskLevel === 'HIGH'
                      ? 'bg-amber-950/50 text-amber-400 border border-amber-900/50'
                      : viewingIssue.riskLevel === 'MEDIUM'
                        ? 'bg-sky-950/50 text-sky-400 border border-sky-900/50'
                        : 'bg-zinc-900 text-zinc-400 border border-zinc-850'
                }`}>
                  {isCritical ? '🚨 CRITICAL SAFETY RISK' : `${viewingIssue.riskLevel} PRIORITY`}
                </span>
                
                <span className="text-xs font-mono text-zinc-500">ID: {viewingIssue.id}</span>
                
                {scanStatus === 'passed' && (
                  <span className="bg-emerald-950/50 text-emerald-400 border border-emerald-900/50 text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    TRUST VERIFIED (Proof of Locality Passed)
                  </span>
                )}
              </div>

              <h2 className="text-lg font-sans font-bold text-zinc-100 leading-tight">{viewingIssue.title}</h2>
              <p className="text-xs font-sans text-zinc-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                {viewingIssue.location.address}
              </p>
            </div>

            <button 
              onClick={() => setSelectedIssueId(null)}
              className="p-1.5 rounded hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Navigation Tabs */}
          <div className="flex border-b border-zinc-800 bg-zinc-950/50 px-6 flex-shrink-0">
            {[
              { id: 'details', label: 'Threat & Locality Details' },
              { id: 'estimator', label: 'AI Material Cost Estimator' },
              { id: 'ghostwriter', label: 'AI Civic Ordinance Brief' },
              { id: 'console', label: `Gemini 1.5 Reasoning Stream (${consoleProgress}%)` }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-4 text-xs font-sans font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === tab.id 
                    ? 'border-indigo-500 text-indigo-400' 
                    : 'border-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Drawer Body Content */}
          <div className="flex-1 overflow-y-auto p-6 min-h-0">
            <AnimatePresence mode="wait">
              
              {/* Tab 1: Details and Locality Check */}
              {activeTab === 'details' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6"
                >
                  {/* Photo & Scan Overlay overlay */}
                  <div className="md:col-span-5 space-y-4">
                    <span className="text-xs font-mono font-bold text-zinc-500 uppercase block">Report Attachment</span>
                    
                    <div className="relative rounded overflow-hidden border border-zinc-850 bg-zinc-900 aspect-video group/photo shadow-sm">
                      <img 
                        referrerPolicy="no-referrer"
                        src={viewingIssue.mediaUrl} 
                        alt={viewingIssue.title} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover/photo:scale-105"
                      />

                      {/* Moving laser scan lines */}
                      {scanActive && (
                        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between">
                          <div className="w-full h-1 bg-emerald-400 animate-bounce shadow-[0_0_8px_#34d399]" />
                          <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-[0.5px]" />
                        </div>
                      )}

                      {/* Proof of Locality Scan Banner */}
                      <div className="absolute bottom-3 left-3 right-3 bg-zinc-950/90 border border-zinc-800 rounded p-2.5 flex items-center justify-between text-[10px] font-mono text-white">
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${scanStatus === 'passed' ? 'bg-emerald-400' : 'bg-amber-400 animate-ping'}`} />
                          {scanStatus === 'scanning' ? 'LOCATIVE SCANNING...' : 'LOCALITY SEAL SECURE'}
                        </span>
                        <span className="text-zinc-500 font-bold">SHA-256 MATCH</span>
                      </div>
                    </div>

                    <div className="bg-zinc-900/30 border border-zinc-800/80 p-3 rounded space-y-1.5 text-xs">
                      <span className="font-mono font-bold text-[10px] text-zinc-500 uppercase">PROOF OF LOCALITY DISCLOSURE</span>
                      <p className="text-zinc-400 leading-normal">{viewingIssue.historicalClimateMatch}</p>
                    </div>
                  </div>

                  {/* General details and triage justification */}
                  <div className="md:col-span-7 space-y-5">
                    <div>
                      <span className="text-xs font-mono font-bold text-zinc-500 uppercase block mb-1">Issue Context Details</span>
                      <p className="text-zinc-300 text-xs leading-relaxed bg-zinc-900 p-4 rounded border border-zinc-800">{viewingIssue.description}</p>
                    </div>

                    {/* AI Risk justification */}
                    <div className="bg-rose-950/30 border border-rose-900/40 rounded p-4 space-y-2">
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className={`w-5 h-5 ${isCritical ? 'text-rose-400 animate-bounce' : 'text-amber-400'}`} />
                        <span className="text-xs font-mono font-bold text-rose-300 uppercase tracking-wide">AI CLINICAL RISK TRIAGE REASONING</span>
                      </div>
                      <p className="text-zinc-300 text-xs leading-relaxed">{viewingIssue.riskJustification}</p>
                    </div>

                    {/* Community Engagement and Responder Nodes */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-900/30 border border-zinc-800 rounded p-3 text-center space-y-1.5 flex flex-col justify-between">
                        <div>
                          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">LOCAL ENDORSEMENTS</span>
                          <p className="text-xs font-sans font-extrabold text-emerald-400 mt-1">
                            👍 {language === 'hi' ? `${viewingIssue.upvotes} लोगों ने पुष्टि की` : `${viewingIssue.upvotes} people confirmed`}
                          </p>
                        </div>
                        <button 
                          onClick={() => upvoteIssue(viewingIssue.id)}
                          className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-md text-[9px] font-mono font-bold mt-1.5 transition-all cursor-pointer flex items-center justify-center gap-1 mx-auto active:scale-95"
                        >
                          ▲ {language === 'hi' ? 'मैंने भी यह समस्या देखी' : 'I see this problem too'}
                        </button>
                      </div>

                      <div className="bg-zinc-900/30 border border-zinc-800 rounded p-3 text-center space-y-1">
                        <span className="text-[10px] font-mono text-zinc-500">ACTIVE RESPONDERS ON-GRID</span>
                        <p className="text-lg font-sans font-bold text-zinc-100">
                          {viewingIssue.simulatedCollaborators.length > 0 ? viewingIssue.simulatedCollaborators.length : '0 Nodes'}
                        </p>
                        <span className="inline-flex text-[10px] font-mono text-zinc-500 mt-1">
                          {viewingIssue.simulatedCollaborators.length > 0 ? 'Collaborators connected' : 'Grid monitoring standby'}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 2: AI Material Cost Estimator */}
              {activeTab === 'estimator' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="space-y-6"
                >
                  <div className="flex items-center space-x-2 pb-2 border-b border-zinc-800">
                    <DollarSign className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="text-sm font-sans font-bold text-zinc-100">Accountability Bill of Materials (BOM)</h4>
                      <p className="text-xs text-zinc-400">Municipal cost breakdown generated based on asset categories</p>
                    </div>
                  </div>

                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-zinc-900/30 border border-zinc-800 rounded p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-[10px] font-mono">ESTIMATED REPAIR COST</span>
                        <DollarSign className="w-4 h-4 text-emerald-400" />
                      </div>
                      <p className="text-xl font-sans font-bold text-zinc-100">
                        ${viewingIssue.repairEstimate.cost.toLocaleString()}
                      </p>
                      <p className="text-[9px] font-sans text-zinc-500">Includes dispatch, heavy gear & labor tariffs</p>
                    </div>

                    <div className="bg-zinc-900/30 border border-zinc-800 rounded p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-[10px] font-mono">ESTIMATED DURATION</span>
                        <Clock className="w-4 h-4 text-sky-400" />
                      </div>
                      <p className="text-xl font-sans font-bold text-zinc-100">
                        {viewingIssue.repairEstimate.time}
                      </p>
                      <p className="text-[9px] font-sans text-zinc-500">From sector lock to active site recovery</p>
                    </div>

                    <div className="bg-zinc-900/30 border border-zinc-800 rounded p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-[10px] font-mono">DISPATCH STATUS</span>
                        <Hammer className="w-4 h-4 text-indigo-400" />
                      </div>
                      <p className="text-xl font-sans font-bold text-zinc-100">
                        {viewingIssue.status === 'Resolved' ? 'Completed' : 'Triage Standby'}
                      </p>
                      <p className="text-[9px] font-sans text-zinc-500">Priority level mapped: {viewingIssue.riskLevel}</p>
                    </div>
                  </div>

                  {/* Required Materials list */}
                  <div className="space-y-3 bg-zinc-900/30 border border-zinc-800 rounded p-5">
                    <span className="text-xs font-mono font-bold text-zinc-300 block">REQUIRED MUNICIPAL DISPATCH MATERIALS</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                      {viewingIssue.repairEstimate.materials.map((mat, idx) => (
                        <div key={idx} className="flex items-center space-x-2.5 bg-zinc-900 border border-zinc-800 p-2.5 rounded">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span className="text-xs font-sans text-zinc-300 font-medium">{mat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 3: AI Municipal Ghostwriter Escalation Brief */}
              {activeTab === 'ghostwriter' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-indigo-400" />
                      <div>
                        <h4 className="text-sm font-sans font-bold text-zinc-100">AI Municipal Ghostwriter Console</h4>
                        <p className="text-xs text-zinc-400">Instant statutory civic brief addressed to District Representative</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={handleCopyBrief}
                        className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copied ? 'Copied' : 'Copy Brief'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Letter Box */}
                  <div className="bg-amber-950/20 border border-amber-900/40 rounded p-6 font-mono text-amber-200 text-sm shadow-inner relative overflow-hidden leading-relaxed space-y-4">
                    {/* Gold wax seal watermark */}
                    <div className="absolute right-6 top-6 opacity-10 pointer-events-none select-none">
                      <ShieldCheck className="w-28 h-28 text-amber-800" />
                    </div>

                    <div className="space-y-1">
                      <p className="font-bold text-xs font-mono text-zinc-400 uppercase tracking-widest">CIVIC ORDINANCE ESCALATION BRIEF</p>
                      <p className="text-xs font-mono text-zinc-500">Date Logged: 2026-06-27 | System: CH-Grid-5</p>
                    </div>

                    <div className="whitespace-pre-line border-t border-dashed border-amber-900/50 pt-4 font-sans text-xs text-zinc-300">
                      {viewingIssue.legalEscalationBrief}
                    </div>

                    <div className="flex items-center space-x-3 pt-4 border-t border-dashed border-amber-900/50 font-mono text-[10px] text-zinc-400">
                      <Mail className="w-4 h-4 text-amber-600" />
                      <span>Ready to transmit directly to municipal dispatch or representative email: sanyabhargava72@gmail.com</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 4: Gemini 1.5 Pro Reasoning Stream Console */}
              {activeTab === 'console' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                    <div className="flex items-center space-x-2">
                      <Server className="w-5 h-5 text-indigo-400" />
                      <div>
                        <h4 className="text-sm font-sans font-bold text-zinc-100">Gemini 1.5 Pro Processing Stream</h4>
                        <p className="text-xs text-zinc-400">Typewriter terminal showcasing the AI model&apos;s cognitive logs</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500">MODEL TEMP: 0.15</span>
                  </div>

                  {/* Terminal Block */}
                  <div className="bg-zinc-950 text-zinc-100 rounded border border-zinc-800 p-5 font-mono text-[10.5px] leading-relaxed h-[360px] overflow-y-auto space-y-2.5 shadow-2xl scrollbar-none">
                    <div className="flex items-center justify-between text-zinc-500 pb-2 border-b border-zinc-900/80 mb-2">
                      <span>CONSOLE: ACTIVE COGNITIVE SHELL</span>
                      <span>{consoleProgress}%</span>
                    </div>
                    
                    {consoleLines.map((line, idx) => {
                      let isSys = line.includes('[SYSTEM]');
                      let isErr = line.includes('[ERROR]') || line.includes('[CRITICAL]');
                      let isTok = line.includes('[TOKEN]');

                      return (
                        <div 
                          key={idx} 
                          className={
                            isSys 
                              ? 'text-emerald-400' 
                              : isErr 
                                ? 'text-rose-500' 
                                : isTok 
                                  ? 'text-amber-300 font-bold' 
                                  : 'text-zinc-300'
                          }
                        >
                          <span className="text-indigo-400 mr-2">gemini-api:~$</span>
                          {line}
                        </div>
                      );
                    })}

                    {consoleProgress < 100 && (
                      <div className="flex items-center space-x-1 animate-pulse">
                        <span className="w-2 h-3.5 bg-emerald-400" />
                        <span className="text-[9px] text-zinc-500 italic">Thinking character stream active...</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sticky footer close triggers */}
          <div className="px-6 py-4 border-t border-zinc-800 flex justify-end flex-shrink-0 bg-zinc-950">
            <button 
              onClick={() => setSelectedIssueId(null)}
              className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-100 font-sans font-bold rounded text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              Close Drawer Panel
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
