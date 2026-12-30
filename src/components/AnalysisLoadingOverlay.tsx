import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { AuditMode } from '../types/clinical';

interface AnalysisLoadingOverlayProps {
  mode: AuditMode;
}

const LIVE_STEPS = [
  'Validating clinical vignette fields and safety constraints',
  'Sending de-identified case to server-side Gemini model',
  'Verifying structured JSON output against 10-dimension schema',
];

const LOCAL_STEPS = [
  'Checking field completeness across core clinical sections',
  'Counting written differential diagnoses and predefined keywords',
  'Assembling local structural analysis report',
];

export const AnalysisLoadingOverlay: React.FC<AnalysisLoadingOverlayProps> = ({ mode }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const steps = mode === 'live-gemini' ? LIVE_STEPS : LOCAL_STEPS;

  useEffect(() => {
    setStepIndex(0);
    const t1 = setTimeout(() => setStepIndex(1), mode === 'live-gemini' ? 900 : 220);
    const t2 = setTimeout(() => setStepIndex(2), mode === 'live-gemini' ? 2800 : 480);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [mode]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 bg-navy-950/35 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-7 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <Loader2 className="w-5 h-5 text-teal-700 animate-spin shrink-0" />
          <h2 className="font-display text-lg font-semibold text-navy-900">
            {mode === 'live-gemini'
              ? 'Running Live Gemini Analysis'
              : mode === 'illustrative-preview'
                ? 'Loading Sample Preview'
                : 'Running Local Structural Analysis'}
          </h2>
        </div>
        <div className="space-y-3">
          {steps.map((label, idx) => (
            <div
              key={label}
              className={`flex items-start gap-3 text-sm transition-opacity duration-200 ${
                idx <= stepIndex ? 'opacity-100 text-slate-700' : 'opacity-40 text-slate-400'
              }`}
            >
              <span className="font-mono text-xs text-teal-700 tabular-nums mt-0.5">
                0{idx + 1}.
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
        {mode === 'live-gemini' && (
          <p className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500">
            Structured 10-dimension reasoning analysis typically takes 10–30 seconds.
          </p>
        )}
      </div>
    </div>
  );
};
