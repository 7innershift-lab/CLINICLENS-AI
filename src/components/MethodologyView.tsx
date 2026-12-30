import React from 'react';
import { ArrowRight } from 'lucide-react';
import { AUDIT_SCHEMA_VERSION, RECOMMENDED_GEMINI_MODEL } from '../services/auditSchema';
import { DisclaimerBanner } from './DisclaimerBanner';

interface MethodologyViewProps {
  onStartNewCase: () => void;
  onOpenBlueprint: () => void;
}

const DIMENSIONS = [
  {
    num: '01',
    name: 'Diagnostic coverage',
    desc: 'Assesses how broadly the student’s written differential spans plausible and high-acuity diagnostic categories relevant to the vignette.',
  },
  {
    num: '02',
    name: 'Supporting evidence',
    desc: 'Identifies clinical findings from history, examination, and investigations consistent with the student’s proposed diagnosis.',
  },
  {
    num: '03',
    name: 'Contradicting evidence',
    desc: 'Surfaces pertinent negative or discordant details that argue against or weaken the working hypothesis.',
  },
  {
    num: '04',
    name: 'Potential premature diagnostic closure',
    desc: 'Flags patterns consistent with narrowing the differential early before exploring key competing or acute diagnoses.',
  },
  {
    num: '05',
    name: 'Potential anchoring bias',
    desc: 'Highlights instances where early salient cues may dominate interpretation despite subsequent discordant evidence.',
  },
  {
    num: '06',
    name: 'Overlooked clinical clues',
    desc: 'Extracts risk factors, exam signs, vital trends, or investigation cues absent from the student’s reasoning narrative.',
  },
  {
    num: '07',
    name: 'Missing differential diagnoses',
    desc: 'Lists alternative and must-not-miss hypotheses for educational consideration alongside rationale.',
  },
  {
    num: '08',
    name: 'Red-flag recognition',
    desc: 'Evaluates whether potentially urgent cues are acknowledged in the formulation (discussion only, never clinical triage).',
  },
  {
    num: '09',
    name: 'Missing clinical information',
    desc: 'Suggests clarifying history, physical exam components, or investigations worth discussing before narrowing further.',
  },
  {
    num: '10',
    name: 'Diagnostic confidence calibration',
    desc: 'Compares self-reported certainty (0–100%) against differential breadth, documentation completeness, and discordant findings.',
  },
];

export const MethodologyView: React.FC<MethodologyViewProps> = ({
  onStartNewCase,
  onOpenBlueprint,
}) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-teal-700">
            Research Transparency · Schema v{AUDIT_SCHEMA_VERSION}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-navy-900">
            About &amp; Methodology
          </h1>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-600">
            Documentation of the purpose, assessment framework, metric definitions, limitations,
            and distinction between AI-generated feedback and expert human assessment in
            CLINICLENS AI.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenBlueprint}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            API Blueprint
          </button>
          <button
            type="button"
            onClick={onStartNewCase}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs sm:text-sm font-medium hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>New Case</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Purpose & Non-validation statement */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-3">
        <h2 className="font-display text-lg font-semibold text-navy-900">
          Purpose of CLINICLENS AI
        </h2>
        <p className="text-sm leading-relaxed text-slate-700 max-w-3xl">
          CLINICLENS AI is an educational research prototype built to help medical students inspect
          and strengthen their diagnostic reasoning habits. Rather than supplying treatment plans
          or definitive diagnoses, it encourages structured metacognition—asking learners to
          identify supporting evidence, disconfirming evidence, overlooked findings, and
          calibrated confidence.
        </p>
        <p className="text-sm leading-relaxed text-navy-900 font-medium pt-1">
          Important: CLINICLENS AI’s prompts, qualitative classifications, and numeric indicators
          are not clinically validated and must not be used as validated summative exam scores or
          patient-care tools.
        </p>
      </section>

      {/* Proposed 10 Assessment Dimensions */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-navy-900">
            Proposed Assessment Dimensions
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Every Live Gemini Analysis evaluates ten reasoning dimensions and structures flagged
            issues using six mandatory fields: student statement, clinical evidence, potential gap
            explanation, alternative interpretation, reflective challenge question, and uncertainty
            statement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y md:divide-y-0 md:gap-y-5 border-t border-slate-100 pt-4">
          {DIMENSIONS.map((d) => (
            <div key={d.num} className="py-3 md:py-0 space-y-1">
              <h3 className="text-sm font-semibold text-navy-900">
                <span className="font-mono text-xs text-teal-700 mr-2 tabular-nums">{d.num}.</span>
                {d.name}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{d.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How Scores & Indicators Are Calculated */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-lg font-semibold text-navy-900">
          How Metrics &amp; Indicators Are Calculated
        </h2>
        <div className="divide-y divide-slate-100 text-sm">
          <div className="py-3.5 first:pt-1 space-y-1">
            <h3 className="font-semibold text-navy-900">Documentation Completeness (0–100%)</h3>
            <p className="text-slate-600 leading-relaxed">
              Deterministic weighted sum across ten case form fields (age 6%, sex 6%, presenting
              complaint 12%, HPI 16%, PMH 10%, physical exam 14%, investigations 12%, proposed
              diagnosis 8%, differentials 8%, reasoning explanation 8%). Entries ≥ 25 characters
              receive full weight; shorter non-empty entries receive 65% partial weight.
            </p>
          </div>
          <div className="py-3.5 space-y-1">
            <h3 className="font-semibold text-navy-900">Diagnostic Coverage Score (0–100)</h3>
            <p className="text-slate-600 leading-relaxed">
              Non-validated qualitative breadth estimate returned only by Live Gemini Analysis
              (<code className="font-mono text-xs text-navy-900">{RECOMMENDED_GEMINI_MODEL}</code>).
              Displayed as “Not scored” during Local Structural Analysis.
            </p>
          </div>
          <div className="py-3.5 space-y-1">
            <h3 className="font-semibold text-navy-900">Cohort Separation &amp; Sample Sizes</h3>
            <p className="text-slate-600 leading-relaxed">
              Fictional sample vignettes (<span className="font-medium">Sample Preview</span>) are
              strictly excluded from all dashboard research analytics. Every metric displays its
              sample size (<code className="font-mono text-xs">n</code>) and missing count.
            </p>
          </div>
          <div className="py-3.5 last:pb-0 space-y-1">
            <h3 className="font-semibold text-navy-900">AI–Human Reviewer Agreement</h3>
            <p className="text-slate-600 leading-relaxed">
              Computed strictly as exact category agreement percentage on non-sample cases that
              have both a <span className="font-medium">Live Gemini Analysis</span> and a manually
              entered <span className="font-medium">Human Expert Assessment</span> for premature
              closure and anchoring bias ratings. Displays awaiting state when paired{' '}
              <code className="font-mono text-xs">n = 0</code>.
            </p>
          </div>
        </div>
      </section>

      {/* AI vs Expert & Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
            AI-Generated Feedback vs. Expert Assessment
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Large language models generate pattern-based textual critiques sensitive to prompt
            wording and vignette completeness. An isolated statement in a student’s write-up does
            not confirm an underlying cognitive bias—therefore CLINICLENS requires cautious
            language (“potential”, “pattern consistent with”) and uncertainty statements.
          </p>
          <p className="text-sm leading-relaxed text-slate-600">
            Human clinical educators contextualize learner intent, training stage, and local
            practice norms through dialogue. AI output should serve only as a structured discussion
            prompt alongside faculty review.
          </p>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
            Known Limitations
          </h2>
          <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
            <li>· Not clinically validated against diagnostic outcomes or faculty consensus panels.</li>
            <li>· LLM outputs may exhibit run-to-run variability, omission, or hallucination risk.</li>
            <li>· Cases are stored locally in the browser (`localStorage`), not a study database.</li>
            <li>· Single-vignette text audits cannot capture bedside non-verbal cues or real-time dialogue.</li>
            <li>· Never submit real patient-identifiable information.</li>
          </ul>
        </section>
      </div>

      <DisclaimerBanner compact />
    </div>
  );
};
