import { useState, useCallback } from 'react';

export type PipelineState = 'idle' | 'processing' | 'completed' | 'error';

export interface PipelineResult {
  invoiceNumber?: string;
  id?: string;
  date?: string;
  client?: string;
  customerName?: string;
  event?: string;
  eventDetails?: string;
  guests?: number;
  guestCount?: number;
  menuType?: string;
  basePrice?: string | number;
  discount?: string | number;
  discountAmount?: string | number;
  total?: string | number;
  status?: string;
  [key: string]: any;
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

    try {
      const response = await fetch('https://sreenidhii.app.n8n.cloud/webhook-test/business-pricing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        mode: 'cors',
        body: JSON.stringify({ userInput: input })
      });

      const endTime = Date.now();
      // Ensure artificial delay if response is too fast so animations can play out (min 3s)
      const elapsed = endTime - startTime;
      if (elapsed < 3000) {
        await new Promise(r => setTimeout(r, 3000 - elapsed));
      }

      setExecutionTime(Number(((Date.now() - startTime) / 1000).toFixed(1)));

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      let data: PipelineResult;
      try {
        const parsed = JSON.parse(text);
        // Accept array responses (take first element) or plain objects
        data = Array.isArray(parsed) ? parsed[0] ?? {} : parsed;
      } catch (e) {
        console.error("Non-JSON response from webhook:", e);
        throw new Error('Webhook returned a non-JSON response. Check backend configuration.');
      }

      setResult(data);
      setState('completed');
    } catch (error) {
      console.error("Pipeline Error:", error);
      setErrorMsg(error instanceof Error ? error.message : 'Unknown network error');
      setState('error');
    }
  }, [input]);

  const reset = useCallback(() => {
    setState('idle');
    setResult(null);
    setErrorMsg('');
    setInput('');
  }, []);

  return { state, input, setInput, result, errorMsg, executionTime, launch, reset };
}
