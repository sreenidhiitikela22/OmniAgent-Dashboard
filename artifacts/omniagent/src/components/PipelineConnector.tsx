import React from 'react';
import { motion } from 'framer-motion';
import { PipelineState } from '../hooks/usePipeline';

export function PipelineConnector({ state }: { state: PipelineState }) {
  return (
    <div className="w-full flex justify-center py-1.5 relative">
      <div className={`w-[2px] h-6 relative overflow-hidden transition-colors duration-500 rounded-full ${
        state === 'completed' ? 'bg-green-400/50' : 
        state === 'processing' ? 'bg-primary/20' : 
        'bg-white/10'
      }`}>
        {state === 'processing' && (
          <motion.div 
            className="w-full h-[200%] bg-gradient-to-b from-transparent via-primary to-transparent"
            animate={{
              y: ['-100%', '100%']
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        )}
      </div>
    </div>
  );
}
