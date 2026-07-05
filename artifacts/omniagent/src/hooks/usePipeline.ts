import { useState, useCallback } from 'react';
import { generateMockFromInput } from '../lib/invoiceGenerator';

export type PipelineState = 'idle' | 'processing' | 'completed' | 'error';

export interface PipelineResult {
  invoiceNumber?: string;
  approvalCode?: string;
  id?: string;
  date?: string;
  client?: string;
  customerName?: string;
  event?: string;
  eventDetails?: string;
  guests?: number;
  guestCount?: number;
  dietary?: string;
  lineItems?: Array<{ description: string; detail: string; amount: number }>;
  menuType?: string;
  basePrice?: string | number;
  subtotal?: number;
  discountPct?: number;
  discountLabel?: string | null;
  discount?: string | number;
  discountAmount?: string | number;
  total?: string | number;
  status?: string;
  _source?: 'webhook' | 'mock';
  [key: string]: unknown;
}

export function usePipeline() {
  const [state, setState] = useState<PipelineState>('idle');
  const [input, setInput] = useState('');
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [executionTime, setExecutionTime] = useState(0);

  const launch = useCallback(async () => {
    if (!input.trim()) return;

    setState('processing');
    setErrorMsg('');
    setResult(null);
    const startTime = Date.now();

    // Dynamic fallback built from the user's actual prompt
    let data: PipelineResult = generateMockFromInput(input);

    try {
      const response = await fetch('https://sreenidhii.app.n8n.cloud/webhook-test/business-pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        mode: 'cors',
        body: JSON.stringify({ userInput: input }),
      });

      if (response.ok) {
        const text = await response.text();
        try {
          const parsed = JSON.parse(text);
          // Accept array responses (take first element) or plain objects
          const candidate: PipelineResult = Array.isArray(parsed) ? parsed[0] ?? {} : parsed;
          data = { ...candidate, _source: 'webhook' };
        } catch {
          // Non-JSON body — keep prompt-derived mock
          console.warn('Webhook returned non-JSON; using prompt-derived invoice data.');
        }
      } else {
        console.warn(`Webhook responded with ${response.status}; using prompt-derived invoice data.`);
      }
    } catch (err) {
      // Network error or CORS block — keep prompt-derived mock silently
      console.warn('Webhook unreachable (CORS or network); using prompt-derived invoice data.', err);
    }

    // Ensure animations have time to play out (min 3 s from click)
    const elapsed = Date.now() - startTime;
    if (elapsed < 3000) {
      await new Promise(r => setTimeout(r, 3000 - elapsed));
    }

    setExecutionTime(Number(((Date.now() - startTime) / 1000).toFixed(1)));
    setResult(data);
    setState('completed');
  }, [input]);

  const reset = useCallback(() => {
    setState('idle');
    setResult(null);
    setErrorMsg('');
    setInput('');
  }, []);

  return { state, input, setInput, result, errorMsg, executionTime, launch, reset };
}
