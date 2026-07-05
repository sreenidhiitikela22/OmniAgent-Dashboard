import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { FileDown, FileText, CheckCircle2, Printer } from 'lucide-react';
import { PipelineResult, PipelineState } from '../hooks/usePipeline';

interface InvoicePreviewProps {
  state: PipelineState;
  result: PipelineResult | null;
}

export function InvoicePreview({ state, result }: InvoicePreviewProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = () => {
    // Temporarily add print-target class so the @media print rule can isolate this element
    if (invoiceRef.current) {
      invoiceRef.current.classList.add('print-target');
    }
    window.print();
    // Clean up after the print dialog closes
    if (invoiceRef.current) {
      invoiceRef.current.classList.remove('print-target');
    }
  };

  if (state === 'idle' || state === 'processing' || state === 'error') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center relative overflow-hidden p-8">
        <div className="absolute inset-0 animate-grid-scan pointer-events-none opacity-20" />
        <motion.div
          animate={{ opacity: state === 'processing' ? [0.3, 0.8, 0.3] : 0.2 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className={`mb-6 p-6 rounded-full border ${
            state === 'processing'
              ? 'bg-primary/10 border-primary/30 shadow-[0_0_30px_rgba(0,194,255,0.2)]'
              : 'bg-white/5 border-white/10'
          }`}
        >
          <FileText className={`w-16 h-16 ${state === 'processing' ? 'text-primary' : 'text-white/30'}`} />
        </motion.div>
        <h3 className={`text-lg font-bold tracking-wide mb-2 ${state === 'processing' ? 'text-primary' : 'text-white/70'}`}>
          {state === 'processing' ? 'Generating Document...' : 'Awaiting agent output...'}
        </h3>
        <p className="text-sm text-white/40 max-w-[280px]">
          {state === 'processing'
            ? 'Pipeline active. Compiling and formatting data across all neural agents.'
            : 'Launch the pipeline to deploy agents and generate your document.'}
        </p>
      </div>
    );
  }

  // ── Completed state ──────────────────────────────────────────────────────────
  const data = result ?? {};

  // Support both webhook shape and prompt-derived generator shape
  const invNumber   = (data.invoiceNumber ?? data.id ?? 'INV-2024-0001') as string;
  const approvalCode = (data.approvalCode ?? Math.random().toString(36).substring(2, 12).toUpperCase()) as string;
  const dateStr     = (data.date ?? new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })) as string;
  const clientName  = (data.client ?? data.customerName ?? 'OmniAgent Client') as string;
  const eventName   = (data.event ?? data.eventDetails ?? 'Professional Services') as string;
  const docStatus   = (data.status ?? 'APPROVED') as string;

  // Line items — prefer generator shape, fallback to legacy catering shape
  const dynamicItems = data.lineItems as Array<{ description: string; detail: string; amount: number }> | undefined;

  const subtotalNum   = typeof data.subtotal === 'number'
    ? data.subtotal
    : parseFloat(String(data.basePrice ?? '').replace(/[^0-9.]/g, '') || '0') || 0;

  const discountPct   = typeof data.discountPct === 'number' ? data.discountPct : 0;
  const discountLabel = (data.discountLabel as string | null | undefined) ?? (discountPct > 0 ? `${discountPct}% Discount` : null);
  const discountAmt   = typeof data.discountAmount === 'number'
    ? data.discountAmount
    : parseFloat(String(data.discountAmount ?? '').replace(/[^0-9.]/g, '') || '0');

  const totalNum = typeof data.total === 'number'
    ? data.total
    : parseFloat(String(data.total ?? '').replace(/[^0-9.]/g, '') || String(subtotalNum - discountAmt));

  // Build legacy fallback items for webhook responses that don't send lineItems
  const legacyItems: Array<{ description: string; detail: string; amount: number }> = dynamicItems
    ? []
    : [
        {
          description: 'Service Package',
          detail: data.menuType ? `${data.menuType}` : 'Professional services rendered',
          amount: subtotalNum + discountAmt,
        },
      ];

  const lineItems = dynamicItems ?? legacyItems;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="w-full h-full flex flex-col items-center overflow-y-auto pb-8 relative"
    >
      {/* Action bar — only Download PDF */}
      <div className="w-full max-w-lg flex justify-end mb-4 shrink-0">
        <button
          onClick={handleDownloadPDF}
          className="flex items-center gap-2 px-4 py-1.5 rounded bg-primary/20 hover:bg-primary/30 border border-primary/30 text-xs text-primary font-semibold tracking-wide transition-colors hover:shadow-[0_0_15px_rgba(0,194,255,0.3)]"
        >
          <Printer className="w-4 h-4" />
          Download PDF
        </button>
      </div>

      {/* Invoice card — this element gets isolated during print */}
      <div
        id="invoice-print-area"
        ref={invoiceRef}
        className="relative w-full max-w-lg bg-[#111318] border border-green-400/40 shadow-[0_0_40px_rgba(74,222,128,0.1)] rounded-lg p-8 text-zinc-300 font-sans shrink-0"
      >
        {/* Glow border overlay */}
        <div
          className="absolute inset-0 rounded-lg border-2 border-green-400/20 pointer-events-none"
          style={{ mixBlendMode: 'screen' }}
        />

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
            <div className="text-xs text-zinc-400 mt-1">
              OmniAgent Client ID: {invNumber.replace('INV-', 'CA-')}
            </div>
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
              {lineItems.map((item, i) => (
                <tr key={i}>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-zinc-200">{item.description}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{item.detail}</div>
                  </td>
                  <td className="py-3 text-right font-mono text-zinc-300">
                    ${item.amount.toFixed(2)}
                  </td>
                </tr>
              ))}

              {discountAmt > 0 && discountLabel && (
                <tr>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-green-400">{discountLabel}</div>
                    <div className="text-xs text-green-400/70 mt-0.5">
                      Applied at {discountPct > 0 ? `${discountPct}%` : 'negotiated rate'}
                    </div>
                  </td>
                  <td className="py-3 text-right font-mono text-green-400">
                    -${discountAmt.toFixed(2)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totals */}
          <div className="w-2/3 ml-auto">
            <div className="flex justify-between items-center py-2 text-xs border-b border-zinc-800">
              <span className="text-zinc-500">Subtotal</span>
              <span className="font-mono text-zinc-300">${subtotalNum.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2 text-xs border-b border-zinc-800">
              <span className="text-zinc-500">Tax (Exempt)</span>
              <span className="font-mono text-zinc-300">$0.00</span>
            </div>
            <div className="flex justify-between items-center py-4 mt-2">
              <span className="text-sm font-bold text-white tracking-widest">TOTAL</span>
              <span className="text-xl font-black font-mono text-primary drop-shadow-[0_0_10px_rgba(0,194,255,0.5)]">
                ${totalNum.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 pt-6 border-t border-zinc-700/50 text-center">
            <div className="text-[10px] text-zinc-500 font-mono mb-1">
              APPROVAL CODE: {approvalCode}
            </div>
            <div className="text-[10px] text-zinc-500">
              This document has been compiled &amp; verified by OmniAgent
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 text-[9px] text-zinc-400 font-bold tracking-widest">
              <CheckCircle2 className="w-3 h-3 text-green-400/70" />
              PROCESSED BY AUTONOMOUS ENGINE
            </div>
          </div>
        </div>
      </div>

      {/* Source badge */}
      {data._source === 'mock' && (
        <div className="mt-3 text-[10px] text-white/20 font-mono tracking-wide">
          GENERATED FROM PROMPT INPUT — OMNIAGENT LOCAL ENGINE
        </div>
      )}
    </motion.div>
  );
}
