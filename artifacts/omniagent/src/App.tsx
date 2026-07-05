import React, { useEffect, useRef } from 'react';
import { Terminal, Network, FileText, Zap, Loader2, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { usePipeline } from './hooks/usePipeline';
import { Header } from './components/Header';
import { AgentCard } from './components/AgentCard';
import { PipelineConnector } from './components/PipelineConnector';
import { InvoicePreview } from './components/InvoicePreview';

function App() {
  const { state, input, setInput, result, errorMsg, executionTime, launch } = usePipeline();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // apply dark mode strictly to root
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <div className="dark bg-background min-h-[100dvh] text-foreground flex flex-col font-sans overflow-hidden">
      {/* Background layer */}
      <div className="fixed inset-0 pointer-events-none bg-grid-pattern opacity-30 z-0" />
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(0,194,255,0.03)_0%,transparent_100%)] z-0" />
      
      <Header state={state} />

      <main className="flex-1 w-full flex flex-row overflow-hidden relative z-10">
        
        {/* LEFT PANEL: Mission Brief */}
        <div className="w-[28%] min-w-[320px] max-w-[400px] h-full border-r border-white/10 p-6 flex flex-col glassmorphism bg-black/20 relative z-20 shadow-[10px_0_30px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-2 mb-6 border-l-2 border-primary pl-3 shrink-0">
            <Terminal className="w-5 h-5 text-primary" />
            <h2 className="text-sm font-bold tracking-widest text-white">MISSION BRIEF</h2>
          </div>
          
          <textarea
            ref={textareaRef}
            className={`flex-1 w-full bg-black/40 border ${
              state === 'processing' ? 'border-primary/50 shadow-[inset_0_0_15px_rgba(0,194,255,0.1)]' : 'border-white/10'
            } rounded-xl p-4 text-sm text-white/90 font-mono resize-none focus:outline-none focus:border-primary/70 transition-all duration-300 placeholder:text-white/20`}
            placeholder="Book a party for 100 people this Saturday. I need a gluten-free menu, a discount because it's a charity event..."
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={state === 'processing'}
          />
          
          <div className="mt-4 mb-6 flex flex-wrap gap-2 shrink-0">
            <span className="text-[10px] font-mono px-2 py-1 bg-white/5 border border-white/10 rounded text-white/50">AGENTS: 3 ACTIVE</span>
            <span className="text-[10px] font-mono px-2 py-1 bg-white/5 border border-white/10 rounded text-white/50">MODE: AUTONOMOUS</span>
            <span className="text-[10px] font-mono px-2 py-1 bg-red-500/10 border border-red-500/20 rounded text-red-400">PRIORITY: HIGH</span>
          </div>
          
          <button 
            onClick={launch}
            disabled={state === 'processing' || !input.trim()}
            className="w-full relative shrink-0 overflow-hidden group py-4 rounded-xl font-bold tracking-wider text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 bg-gradient-to-r from-primary/80 to-blue-600/80 hover:from-primary hover:to-blue-500 text-white shadow-[0_0_20px_rgba(0,194,255,0.2)] hover:shadow-[0_0_30px_rgba(0,194,255,0.4)]"
          >
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] bg-[length:250%_250%,100%_100%] group-hover:animate-data-stream" />
            <div className="relative flex items-center justify-center gap-2">
              {state === 'processing' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  PROCESSING...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 text-yellow-300" />
                  LAUNCH AUTONOMOUS AGENTS
                </>
              )}
            </div>
          </button>
          
          {state === 'error' && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs font-mono text-red-400 flex items-start gap-2 shrink-0 overflow-hidden"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Pipeline Error: {errorMsg}. Check webhook connectivity.</span>
            </motion.div>
          )}
        </div>

        {/* CENTER PANEL: Agent Pipeline */}
        <div className="w-[35%] min-w-[340px] flex flex-col h-full border-r border-white/10 p-6 relative glassmorphism bg-black/10">
          <div className="flex items-center gap-2 mb-6 shrink-0 border-b border-white/5 pb-4">
            <Network className="w-5 h-5 text-primary" />
            <h2 className="text-sm font-bold tracking-widest text-white">AGENT PIPELINE</h2>
            {state === 'processing' && (
              <div className="ml-auto flex items-center gap-2 text-[10px] font-mono text-primary px-2 py-1 rounded bg-primary/10 border border-primary/20">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                PROCESSING
              </div>
            )}
          </div>
          
          <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full py-2 overflow-y-auto overflow-x-hidden no-scrollbar">
            <AgentCard id={1} type="kitchen" state={state} />
            <PipelineConnector state={state} />
            <AgentCard id={2} type="manager" state={state} />
            <PipelineConnector state={state} />
            <AgentCard id={3} type="document" state={state} />
            
            <AnimatePresence>
              {state === 'completed' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mt-8 text-center text-xs font-mono text-green-400 bg-green-400/10 py-2.5 rounded border border-green-400/20 shrink-0 shadow-[0_0_15px_rgba(74,222,128,0.1)]"
                >
                  PIPELINE COMPLETE • Execution: {executionTime}s
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT PANEL: Document Preview */}
        <div className="flex-1 min-w-[380px] h-full p-6 relative bg-black/40 flex flex-col">
          <div className="flex items-center gap-2 mb-6 shrink-0 border-b border-white/5 pb-4">
            <FileText className="w-5 h-5 text-primary" />
            <h2 className="text-sm font-bold tracking-widest text-white">DOCUMENT PREVIEW</h2>
          </div>
          <div className="flex-1 w-full relative min-h-0">
            <InvoicePreview state={state} result={result} />
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;
