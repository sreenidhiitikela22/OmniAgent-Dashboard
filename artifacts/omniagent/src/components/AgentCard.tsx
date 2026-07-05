import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChefHat, Briefcase, FileText, CheckCircle2 } from 'lucide-react';
import { PipelineState } from '../hooks/usePipeline';

interface AgentCardProps {
  id: number;
  type: 'kitchen' | 'manager' | 'document';
  state: PipelineState;
}

const CONFIG_MAP = {
  kitchen: {
    icon: ChefHat,
    name: 'KITCHEN AGENT',
    role: 'Menu Planning & Dietary Compliance',
    logs: ['→ Analyzing dietary restrictions...', '→ Calculating per-head cost...', '→ Sourcing gluten-free suppliers...'],
    summary: 'Menu finalized • GF compliant • 100 guests'
  },
  manager: {
    icon: Briefcase,
    name: 'MANAGER AGENT',
    role: 'Pricing, Discounts & Approval Logic',
    logs: ['→ Fetching base pricing...', '→ Applying charity discount (15%)...', '→ Running approval workflow...'],
    summary: '15% discount applied • Status: APPROVED'
  },
  document: {
    icon: FileText,
    name: 'DOCUMENT AGENT',
    role: 'Invoice Generation & Formatting',
    logs: ['→ Compiling invoice data...', '→ Applying company template...', '→ Generating formal document...'],
    summary: 'Invoice #INV-2024-0147 generated'
  }
};

export function AgentCard({ id, type, state }: AgentCardProps) {
  const [localState, setLocalState] = useState<'idle' | 'processing' | 'completed'>('idle');
  const [logs, setLogs] = useState<string[]>([]);
  const config = CONFIG_MAP[type];

  const delayMs = id === 1 ? 0 : id === 2 ? 800 : 1600;

  useEffect(() => {
    let timer: any;
    let logTimers: any[] = [];

    if (state === 'idle') {
      setLocalState('idle');
      setLogs([]);
    } else if (state === 'processing') {
      // Clear stale logs from any previous run before starting
      setLogs([]);
      timer = setTimeout(() => {
        setLocalState('processing');
        config.logs.forEach((log, index) => {
          const lt = setTimeout(() => {
            setLogs(prev => [...prev, log]);
          }, (index + 1) * 600);
          logTimers.push(lt);
        });
      }, delayMs);
    } else if (state === 'completed') {
      setLocalState('completed');
    } else if (state === 'error') {
      setLocalState('idle');
      setLogs([]);
    }

    return () => {
      clearTimeout(timer);
      logTimers.forEach(lt => clearTimeout(lt));
    };
  }, [state, delayMs, config.logs]);

  const Icon = config.icon;

  return (
    <motion.div
      layout
      className={`relative w-full rounded-xl border p-4 transition-all duration-500 glassmorphism ${
        localState === 'processing' ? 'border-primary/50 shadow-[0_0_24px_4px_rgba(0,194,255,0.15)]' :
        localState === 'completed' ? 'border-green-400/50 shadow-[0_0_16px_4px_rgba(74,222,128,0.15)] animate-card-activate' :
        'border-white/10'
      }`}
    >
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-500 ${
          localState === 'processing' ? 'bg-primary/20 text-primary animate-pulse-glow' :
          localState === 'completed' ? 'bg-green-400/20 text-green-400' :
          'bg-white/5 text-white/40'
        }`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-sm text-white tracking-wide">{config.name}</h3>
            <div className={`text-[10px] px-2 py-0.5 rounded font-mono font-medium flex items-center gap-1.5 transition-colors duration-500 ${
              localState === 'processing' ? 'bg-primary/10 text-primary border border-primary/20' :
              localState === 'completed' ? 'bg-green-400/10 text-green-400 border border-green-400/20' :
              'bg-white/5 text-white/50 border border-white/5'
            }`}>
              {localState === 'processing' && <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
              {localState === 'idle' && <div className="w-1.5 h-1.5 rounded-full bg-white/30" />}
              {localState === 'completed' && <CheckCircle2 className="w-3 h-3" />}
              
              {localState === 'idle' ? 'STANDBY' :
               localState === 'processing' ? 'ANALYZING...' : 'COMPLETED'}
            </div>
          </div>
          <p className="text-[11px] text-white/50">{config.role}</p>
          
          {/* Logs Area */}
          <div className="mt-3 min-h-[46px]">
            {localState === 'processing' && (
              <div className="space-y-1">
                {logs.map((log, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-[11px] font-mono text-primary/80"
                  >
                    {log}
                  </motion.div>
                ))}
                <div className="text-[11px] font-mono text-primary animate-pulse h-[16px]">
                  {logs.length < config.logs.length ? '_' : ''}
                </div>
              </div>
            )}
            
            {localState === 'completed' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[11px] font-mono text-green-400/90 border-l-2 border-green-400/50 pl-2 py-1 bg-green-400/5 rounded-r mt-1"
              >
                {config.summary}
              </motion.div>
            )}
            
            {localState === 'idle' && (
              <div className="text-[11px] font-mono text-white/20 border-l-2 border-white/10 pl-2 py-1 mt-1">
                Awaiting input stream...
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
