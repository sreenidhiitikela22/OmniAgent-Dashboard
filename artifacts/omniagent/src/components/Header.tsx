import React, { useState, useEffect } from 'react';
import { Hexagon, Activity } from 'lucide-react';
import { PipelineState } from '../hooks/usePipeline';

export function Header({ state }: { state: PipelineState }) {
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  let tickerText = "SYSTEM ONLINE • ALL AGENTS NOMINAL • WEBHOOK CONNECTED • PROCESSING QUEUE: 0 • UPTIME: 99.97% • LATENCY: 12ms • NEURAL CORES: 8/8 ACTIVE";
  if (state === 'processing') tickerText = "PIPELINE EXECUTING... • ALLOCATING NEURAL RESOURCES • ENGAGING AGENT SWARM • PIPELINE EXECUTING... • ALLOCATING NEURAL RESOURCES";
  if (state === 'completed') tickerText = "PIPELINE COMPLETE • DOCUMENT GENERATED • AWAITING NEW MISSION • SYSTEM ONLINE • NOMINAL";
  if (state === 'error') tickerText = "SYSTEM ALERT • PIPELINE FAILURE • RETRYING CONNECTION • SYSTEM ALERT • PIPELINE FAILURE";

  return (
    <header className="sticky top-0 z-50 h-14 border-b border-white/10 bg-background/80 backdrop-blur-md flex items-center px-4 justify-between shrink-0 glassmorphism">
      {/* Left */}
      <div className="flex items-center gap-3 w-1/4 min-w-[200px]">
        <div className="relative flex items-center justify-center w-8 h-8 rounded border border-primary/50 bg-primary/10 overflow-hidden">
          <div className="absolute inset-0 bg-primary/20 animate-pulse-glow" />
          <Hexagon className="w-5 h-5 text-primary relative z-10" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-wider text-white leading-tight">OmniAgent</span>
          <span className="text-[9px] text-muted-foreground tracking-widest font-mono">AUTONOMOUS ENTERPRISE OPS ENGINE v2.1</span>
        </div>
      </div>

      {/* Center Ticker */}
      <div className="flex-1 max-w-[50%] overflow-hidden flex items-center border-x border-white/10 px-4 h-full relative">
        <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent z-10" />
        <div className="whitespace-nowrap font-mono text-[11px] text-primary/70 animate-ticker inline-block">
          {tickerText} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {tickerText} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {tickerText}
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4 w-1/4 min-w-[280px] justify-end font-mono text-xs">
        <div className="flex items-center gap-2 border border-white/10 px-2 py-1 rounded bg-black/40">
          <Activity className="w-3 h-3 text-green-400 animate-pulse" />
          <span className="text-green-400 text-[10px]">SYS STATUS: NOMINAL</span>
        </div>
        <div className="flex items-center gap-2 text-white/90 text-[11px]">
          {time}
        </div>
        <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-primary/20 border border-primary/30">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
          <span className="text-primary font-bold text-[10px] tracking-wider">LIVE</span>
        </div>
      </div>
    </header>
  );
}
