import React from 'react';
import { ShieldAlert } from 'lucide-react';

interface DisclaimerBannerProps {
  compact?: boolean;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({ compact = false }) => {
  return (
    <section
      aria-label="Educational disclaimer"
      className={`rounded-xl border border-slate-200 bg-navy-50/70 ${
        compact ? 'px-4 py-3' : 'px-5 py-4 sm:px-6 sm:py-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
          <span className="font-semibold text-navy-900">Educational Research Disclaimer: </span>
          CLINICLENS AI is an educational prototype designed for medical students to practice
          metacognitive diagnostic reasoning. It is not a medical device or clinical decision
          support system, does not recommend treatment, and must not be used for patient care.
          Never enter real patient-identifiable information. Potentially urgent findings are
          highlighted strictly for educational discussion and supervision.
        </div>
      </div>
    </section>
  );
};
