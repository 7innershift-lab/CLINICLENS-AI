import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Edit3,
  FileText,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { AuditHealthStatus, CaseRecord } from '../types/clinical';
import { computeResearchAnalytics } from '../utils/analytics';
import { DisclaimerBanner } from './DisclaimerBanner';

interface DashboardViewProps {
  cases: CaseRecord[];
  apiHealth: AuditHealthStatus;
  onStartNewCase: () => void;
  onLoadSampleCase: () => void;
  onOpenReport: (record: CaseRecord) => void;
  onEditCase: (record: CaseRecord) => void;
  onDeleteCase: (id: string) => void;
  onResetSamples: () => void;
  onOpenMethodology: () => void;
}

type CaseFilter = 'all' | 'live-gemini' | 'structural-check' | 'illustrative-preview';

const HERO_IMAGE_PATH = '/src/assets/images/cliniclens_hero_lens_1798479044113.jpg';

export const DashboardView: React.FC<DashboardViewProps> = ({
  cases,
  apiHealth,
  onStartNewCase,
  onLoadSampleCase,
  onOpenReport,
  onEditCase,
  onDeleteCase,
  onResetSamples,
  onOpenMethodology,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<CaseFilter>('all');
  const [heroImgError, setHeroImgError] = useState(false);

  const analytics = useMemo(() => computeResearchAnalytics(cases), [cases]);

  const realCases = useMemo(
    () => cases.filter((c) => !c.isSample && c.report.mode !== 'illustrative-preview'),
    [cases]
  );

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases.filter((c) => {
      const matchesFilter = filter === 'all' || c.report.mode === filter;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.input.proposedDiagnosis.toLowerCase().includes(q) ||
        c.input.presentingComplaint.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [cases, filter, searchQuery]);

  const modeLabel = (mode: CaseRecord['report']['mode']) => {
    if (mode === 'live-gemini') return 'Live Gemini Analysis';
    if (mode === 'illustrative-preview') return 'Sample Preview';
    return 'Local Structural Analysis';
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* 1. Welcome Hero Section */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center relative z-10">
            <p className="text-xs font-medium text-teal-700 tracking-wide">
              Medical Education · Diagnostic Reasoning Research Platform
            </p>
            <h1 className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 leading-[1.12] [text-wrap:balance]">
              Welcome to CLINICLENS AI
            </h1>
            <p className="mt-3.5 text-sm sm:text-[15px] leading-relaxed text-slate-600 max-w-xl">
              Audit medical student diagnostic formulations across ten reasoning dimensions using
              structured Gemini analysis, cautious bias evaluation, paired human expert review,
              and transparent research analytics.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartNewCase}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Start New Clinical Case</span>
              </button>
              <button
                type="button"
                onClick={onLoadSampleCase}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-200 bg-white text-navy-900 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Try Fictional Sample Case</span>
                <ArrowRight className="w-4 h-4 text-teal-700 shrink-0" />
              </button>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              {!apiHealth.checked
                ? 'Checking server-side Gemini status...'
                : apiHealth.serverReachable && apiHealth.geminiConfigured
                  ? `Live Gemini Analysis ready (${apiHealth.model})`
                  : 'Live Gemini Analysis awaiting server API key configuration · Local Structural Analysis available'}
            </p>
          </div>

          <div className="lg:col-span-5 relative min-h-[180px] sm:min-h-[220px] lg:min-h-0 bg-gradient-to-br from-navy-50 via-white to-teal-50 border-t lg:border-t-0 lg:border-l border-slate-100 overflow-hidden">
            {!heroImgError ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Precision optical glass lenses symbolizing diagnostic clarity and scrutiny"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="absolute inset-0 w-full h-full object-cover object-right"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <div className="w-36 h-36 rounded-full border border-navy-100 bg-white/70 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full border border-teal-200 bg-teal-50/80" />
                </div>
              </div>
            )}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-white to-transparent"
            />
          </div>
        </div>
      </section>

      {/* 2. Research Analytics Section — Strictly Separating Fictional Samples */}
      <section aria-labelledby="performance-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h2
              id="performance-heading"
              className="font-display text-lg sm:text-xl font-semibold text-navy-900"
            >
              Research Analytics &amp; Cohort Overview
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Fictional sample cases are strictly excluded from all research performance indicators.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenMethodology}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            View methodology &amp; formulas →
          </button>
        </div>

        {/* Cohort Counts Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 rounded-xl overflow-hidden border border-slate-200">
          <div className="bg-white p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Cases Submitted</p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-navy-900 tabular-nums">
              {analytics.casesSubmitted}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Non-sample records ({analytics.casesStructuralOnly} local check)
            </p>
          </div>
          <div className="bg-white p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Analyzed Using Gemini</p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-teal-700 tabular-nums">
              {analytics.casesAnalyzedGemini}
            </p>
            <p className="mt-1 text-xs text-slate-500">Live validated AI analyses</p>
          </div>
          <div className="bg-white p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Sample Cases</p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-slate-600 tabular-nums">
              {analytics.sampleCasesCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Excluded from metrics below</p>
          </div>
          <div className="bg-white p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Human Expert Assessments</p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-navy-900 tabular-nums">
              {analytics.expertAssessedCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {analytics.pairedCasesN} paired with Live Gemini
            </p>
          </div>
        </div>

        {/* Non-Sample Research Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-slate-200 rounded-xl overflow-hidden border border-slate-200">
          <div className="bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Mean Completeness</p>
            <p className="mt-1.5 font-mono text-xl font-medium text-navy-900 tabular-nums">
              {analytics.completenessMean !== null ? `${analytics.completenessMean}%` : '—'}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              n = {analytics.completenessN} · missing = {analytics.completenessMissing}
            </p>
          </div>

          <div className="bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Differential Coverage</p>
            <p className="mt-1.5 font-mono text-xl font-medium text-teal-700 tabular-nums">
              {analytics.diffCoverageScoreMean !== null
                ? `${analytics.diffCoverageScoreMean}/100`
                : '—'}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              {analytics.diffCountMean !== null
                ? `Avg ${analytics.diffCountMean} listed · n = ${analytics.diffCoverageScoreN} scored`
                : `n = 0 · missing = ${analytics.diffCoverageScoreMissing}`}
            </p>
          </div>

          <div className="bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Red-Flag Recognition</p>
            <p className="mt-1.5 font-mono text-xl font-medium text-navy-900 tabular-nums">
              {analytics.redFlagEvaluatedN > 0
                ? `${analytics.redFlagRecognizedCount}/${analytics.redFlagEvaluatedN}`
                : '—'}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              {analytics.redFlagEvaluatedN > 0
                ? `${analytics.redFlagPartialCount} partial · ${analytics.redFlagMissedCount} missed`
                : `n = 0 · missing = ${analytics.redFlagMissing}`}
            </p>
          </div>

          <div className="bg-white p-5">
            <p className="text-xs font-medium text-slate-500">AI–Human Agreement</p>
            <p className="mt-1.5 font-mono text-xl font-medium text-navy-900 tabular-nums">
              {analytics.pairedExactAgreementPct !== null
                ? `${analytics.pairedExactAgreementPct}%`
                : '—'}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              {analytics.pairedCasesN > 0
                ? `Paired n = ${analytics.pairedCasesN}`
                : 'Awaiting paired reviews (n = 0)'}
            </p>
          </div>

          <div className="bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Confidence Calibration</p>
            <p className="mt-1.5 font-mono text-xl font-medium text-navy-900 tabular-nums">
              {analytics.confidenceMean !== null ? `${analytics.confidenceMean}%` : '—'}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              {analytics.confidenceN > 0
                ? `${analytics.calibrationOverconfidentN} over · ${analytics.calibrationAppropriateN} aligned`
                : 'n = 0 submitted cases'}
            </p>
          </div>
        </div>

        {/* Visual comparison ONLY for real submitted cases */}
        {realCases.length > 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-sm font-semibold text-navy-900">
                  Confidence vs. Documentation Completeness (Submitted Cases Only)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  n = {realCases.length} non-sample cases · Not clinically validated study findings.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-navy-900 inline-block" aria-hidden="true" />
                  Confidence
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-teal-600 inline-block" aria-hidden="true" />
                  Completeness
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {realCases.slice(0, 5).map((item) => (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() => onOpenReport(item)}
                      className="font-medium text-navy-900 hover:text-teal-700 truncate text-left transition-colors cursor-pointer"
                    >
                      {item.title}
                    </button>
                    <span className="font-mono text-slate-500 tabular-nums shrink-0">
                      {item.input.confidenceLevel}% / {item.report.documentationCompleteness}%
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <div className="h-2 bg-slate-100 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-navy-900 rounded-sm transition-all duration-300"
                        style={{ width: `${Math.max(2, item.input.confidenceLevel)}%` }}
                      />
                    </div>
                    <div className="h-2 bg-slate-100 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-sm transition-all duration-300"
                        style={{ width: `${Math.max(2, item.report.documentationCompleteness)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 text-xs sm:text-sm text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              No non-sample cases submitted yet. Fictional sample vignettes remain visible in the
              table below for exploration, but are excluded from research indicators.
            </span>
            <button
              type="button"
              onClick={onStartNewCase}
              className="text-xs font-medium text-navy-900 underline underline-offset-4 hover:text-teal-700 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
            >
              Submit first case
            </button>
          </div>
        )}
      </section>

      {/* 3. Previous Case Analyses Section */}
      <section aria-labelledby="previous-cases-heading" className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h2
            id="previous-cases-heading"
            className="font-display text-lg sm:text-xl font-semibold text-navy-900"
          >
            Previous Case Analyses
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cases or diagnoses"
                aria-label="Search previous case analyses"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
              />
            </div>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto overflow-x-auto max-w-full">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'live-gemini', label: 'Live AI' },
                  { id: 'structural-check', label: 'Local' },
                  { id: 'illustrative-preview', label: 'Sample' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {filteredCases.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <div className="space-y-1">
                <p className="font-display text-base font-semibold text-navy-900">
                  {cases.length === 0 ? 'No case analyses logged yet' : 'No matching cases found'}
                </p>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  {cases.length === 0
                    ? 'Start a new clinical case or restore the fictional sample vignettes.'
                    : 'Try adjusting your search query or switching the filter above.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onStartNewCase}
                  className="px-4 py-2 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 transition-colors cursor-pointer"
                >
                  Start New Case
                </button>
                {cases.length === 0 && (
                  <button
                    type="button"
                    onClick={onResetSamples}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-navy-900 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore Sample Vignettes
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[12px] font-medium text-slate-500">
                    <th className="py-3 pl-5 pr-4">Case</th>
                    <th className="py-3 px-4">Proposed Diagnosis</th>
                    <th className="py-3 px-4 hidden md:table-cell">Analysis Mode</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Confidence</th>
                    <th className="py-3 px-4 hidden sm:table-cell text-right whitespace-nowrap">
                      Date
                    </th>
                    <th className="py-3 pl-4 pr-5 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredCases.map((record) => (
                    <tr
                      key={record.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="py-3.5 pl-5 pr-4 min-w-[200px]">
                        <button
                          type="button"
                          onClick={() => onOpenReport(record)}
                          className="font-medium text-navy-900 hover:text-teal-700 text-left transition-colors block cursor-pointer"
                        >
                          {record.title}
                        </button>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {record.input.patientAge} y/o {record.input.patientSex}
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          {record.report.differentialCount} differentials
                          {record.expertReview ? (
                            <>
                              <span className="mx-1.5" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-teal-700">Expert reviewed</span>
                            </>
                          ) : null}
                          {record.isSample ? (
                            <>
                              <span className="mx-1.5" aria-hidden="true">
                                ·
                              </span>
                              Fictional
                            </>
                          ) : null}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 max-w-[220px]">
                        <span className="block truncate">{record.input.proposedDiagnosis}</span>
                      </td>
                      <td
                        className={`py-3.5 px-4 hidden md:table-cell text-xs whitespace-nowrap ${
                          record.report.mode === 'live-gemini'
                            ? 'text-teal-800 font-medium'
                            : 'text-slate-600'
                        }`}
                      >
                        {modeLabel(record.report.mode)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-sm text-navy-900 tabular-nums whitespace-nowrap">
                        {record.input.confidenceLevel}%
                      </td>
                      <td className="py-3.5 px-4 hidden sm:table-cell text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatDate(record.updatedAt)}
                      </td>
                      <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenReport(record)}
                            title="View report"
                            aria-label={`View report for ${record.title}`}
                            className="p-2 text-navy-800 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors cursor-pointer"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditCase(record)}
                            title="Edit case"
                            aria-label={`Edit ${record.title}`}
                            className="p-2 text-slate-500 hover:text-navy-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCase(record.id)}
                            title="Delete case"
                            aria-label={`Delete ${record.title}`}
                            className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <DisclaimerBanner />
    </div>
  );
};
