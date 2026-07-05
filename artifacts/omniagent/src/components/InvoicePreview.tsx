import React from 'react';
import { motion } from 'framer-motion';
import { FileDown, FileText, CheckCircle2 } from 'lucide-react';
import { PipelineResult, PipelineState } from '../hooks/usePipeline';

interface InvoicePreviewProps {
  state: PipelineState;
  result: PipelineResult | null;
}

export function InvoicePreview({ state, result }: InvoicePreviewProps) {
  if (state === 'idle' || state === 'processing' || state === 'error') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center relative overflow-hidden p-8">
        <div className="absolute inset-0 animate-grid-scan pointer-events-none opacity-20" />
        <motion.div 
          animate={{ opacity: state === 'processing' ? [0.3, 0.8, 0.3] : 0.2 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className={`mb-6 p-6 rounded-full border ${state === 'processing' ? 'bg-primary/10 border-primary/30 shadow-[0_0_30px_rgba(0,194,255,0.2)]' : 'bg-white/5 border-white/10'}`}
        >
          <FileText className={`w-16 h-16 ${state === 'processing' ? 'text-primary' : 'text-white/30'}`} />
        </motion.div>
        <h3 className={`text-lg font-bold tracking-wide mb-2 ${state === 'processing' ? 'text-primary' : 'text-white/70'}`}>
          {state === 'processing' ? 'Generating Document...' : 'Awaiting agent output...'}
        </h3>
        <p className="text-sm text-white/40 max-w-[280px]">
          {state === 'processing' ? 'Pipeline active. Compiling and formatting data across all neural agents.' : 'Launch the pipeline to deploy agents and generate your document.'}
        </p>
      </div>
    );
  }

  // Completed State
  const data = result || {};
  
  // Extract or fallback
  const invNumber = data.invoiceNumber || data.id || 'INV-2024-0147';
  const dateStr = data.date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const clientName = data.client || data.customerName || 'Charity Event Coordinator';
  const eventName = data.event || data.eventDetails || 'Charity Gala Dinner';
  const guestsRaw = data.guests ?? data.guestCount ?? 100;
  const guestsCount = typeof guestsRaw === 'number' ? guestsRaw : parseInt(String(guestsRaw), 10) || 100;
  const menuType = data.menuType || 'Gluten-Free Premium';
  const basePriceNum = parseFloat(data.basePrice?.toString().replace(/[^0-9.]/g, '') || '1500.00');
  const discountStr = data.discount?.toString() || '15%';
  const discountNum = parseFloat(data.discountAmount?.toString().replace(/[^0-9.]/g, '') || '225.00');
  const totalNum = parseFloat(data.total?.toString().replace(/[^0-9.]/g, '') || '1275.00');
  const docStatus = data.status || 'APPROVED';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full h-full flex flex-col items-center overflow-y-auto pb-8 relative"
    >
      <div className="w-full max-w-lg flex justify-end gap-2 mb-4 shrink-0">
        <button className="flex items-center gap-2 px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/70 transition-colors">
          <FileDown className="w-4 h-4" /> Export CSV
        </button>
        <button onClick={() => console.log('Downloading PDF...')} className="flex items-center gap-2 px-3 py-1.5 rounded bg-primary/20 hover:bg-primary/30 border border-primary/30 text-xs text-primary transition-colors hover:shadow-[0_0_15px_rgba(0,194,255,0.3)]">
          <FileDown className="w-4 h-4" /> Download PDF
        </button>
      </div>

      <div className="relative w-full max-w-lg bg-[#111318] border border-green-400/40 shadow-[0_0_40px_rgba(74,222,128,0.1)] rounded-lg p-8 text-zinc-300 font-sans shrink-0">
        {/* Glow border overlay effect */}
        <div className="absolute inset-0 rounded-lg border-2 border-green-400/20 pointer-events-none" style={{ mixBlendMode: 'screen' }} />

        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden rounded-lg z-0">
          <div className="text-[120px] font-black text-green-400/5 rotate-[-30deg] select-none uppercase">
            {docStatus}
          </div>
        </div>

        <div className="relative z-10">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-zinc-700/50 pb-6 mb-6">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">OFFICIAL INVOICE</h1>
              <p className="text-xs text-zinc-500 mt-1 uppercase tracking-wider">{eventName}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-white">{invNumber}</div>
              <div className="text-xs text-zinc-400 mt-1">{dateStr}</div>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3" />
                {docStatus}
              </div>
            </div>
          </div>

          {/* Billed To */}
          <div className="mb-8">
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Billed To</h3>
            <div className="text-sm text-white font-medium">{clientName}</div>
            <div className="text-xs text-zinc-400 mt-1">OmniAgent Client ID: {Math.random().toString(36).substring(2,10).toUpperCase()}</div>
          </div>

          {/* Line Items */}
          <table className="w-full text-left text-sm mb-6">
            <thead>
              <tr className="border-b border-zinc-700/50">
                <th className="py-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Description</th>
                <th className="py-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              <tr>
                <td className="py-3 pr-4">
                  <div className="font-medium text-zinc-200">Catering Service</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{guestsCount} guests × ${(basePriceNum / guestsCount).toFixed(2)}</div>
                </td>
                <td className="py-3 text-right font-mono text-zinc-300">${basePriceNum.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">
                  <div className="font-medium text-zinc-200">{menuType} Surcharge</div>
                  <div className="text-xs text-zinc-500 mt-0.5">Included in base price</div>
                </td>
                <td className="py-3 text-right font-mono text-zinc-300">$0.00</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">
                  <div className="font-medium text-green-400">Charity Event Discount</div>
                  <div className="text-xs text-green-400/70 mt-0.5">Applied at {discountStr}</div>
                </td>
                <td className="py-3 text-right font-mono text-green-400">-${discountNum.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          {/* Totals */}
          <div className="w-2/3 ml-auto">
            <div className="flex justify-between items-center py-2 text-xs border-b border-zinc-800">
              <span className="text-zinc-500">Subtotal</span>
              <span className="font-mono text-zinc-300">${(basePriceNum - discountNum).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2 text-xs border-b border-zinc-800">
              <span className="text-zinc-500">Tax (Charity Exempt)</span>
              <span className="font-mono text-zinc-300">$0.00</span>
            </div>
            <div className="flex justify-between items-center py-4 mt-2">
              <span className="text-sm font-bold text-white tracking-widest">TOTAL</span>
              <span className="text-xl font-black font-mono text-primary drop-shadow-[0_0_10px_rgba(0,194,255,0.5)]">${totalNum.toFixed(2)}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 pt-6 border-t border-zinc-700/50 text-center">
            <div className="text-[10px] text-zinc-500 font-mono mb-1">APPROVAL CODE: {Math.random().toString(36).substring(2,12).toUpperCase()}</div>
            <div className="text-[10px] text-zinc-500">This document has been compiled & verified by OmniAgent</div>
            <div className="mt-4 flex items-center justify-center gap-2 text-[9px] text-zinc-400 font-bold tracking-widest">
              <CheckCircle2 className="w-3 h-3 text-green-400/70" />
              PROCESSED BY AUTONOMOUS ENGINE
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
