import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  Info,
  Printer,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { CaseRecord, HumanExpertReview } from '../types/clinical';
import { exportCaseReportToPdf } from '../utils/pdfExport';
import { DisclaimerBanner } from './DisclaimerBanner';

interface AnalysisReportViewProps {
  record: CaseRecord;
  onEditAndReanalyze: (record: CaseRecord) => void;
  onBackToDashboard: () => void;
  onSaveExpertReview: (caseId: string, review: HumanExpertReview) => void;
  onClearExpertReview: (caseId: string) => void;
}

export const AnalysisReportView: React.FC<AnalysisReportViewProps> = ({
  record,
  onEditAndReanalyze,
  onBackToDashboard,
  onSaveExpertReview,
  onClearExpertReview,
}) => {
  const { report, input } = record;
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});
  const [reflections, setReflections] = useState<Record<string, string>>({});
  const [showCaseDetails, setShowCaseDetails] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);

  // Paired Human Expert Review editor state
  const [showExpertForm, setShowExpertForm] = useState(false);
  const [reviewerName, setReviewerName] = useState(record.expertReview?.reviewerName || '');
  const [reviewerRole, setReviewerRole] = useState(
    record.expertReview?.reviewerRole || 'Attending Physician / Clinical Educator'
  );
  const [prematureRating, setPrematureRating] = useState<
    HumanExpertReview['prematureClosureRating']
  >(record.expertReview?.prematureClosureRating || 'Moderate');
  const [anchoringRating, setAnchoringRating] = useState<
    HumanExpertReview['anchoringBiasRating']
  >(record.expertReview?.anchoringBiasRating || 'Moderate');
  const [coverageRating, setCoverageRating] = useState<
    HumanExpertReview['differentialCoverageRating']
  >(record.expertReview?.differentialCoverageRating || 'Partial');
  const [rfRating, setRfRating] = useState<HumanExpertReview['redFlagRecognition']>(
    record.expertReview?.redFlagRecognition || 'Partially recognized'
  );
  const [expertNotes, setExpertNotes] = useState(record.expertReview?.overallNotes || '');
  const [expertError, setExpertError] = useState<string | null>(null);

  const toggleHint = (id: string) => {
    setExpandedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExportPdf = () => {
    try {
      exportCaseReportToPdf(record);
      setPdfFeedback('Research PDF report downloaded.');
      setTimeout(() => setPdfFeedback(null), 3500);
    } catch {
      setPdfFeedback('PDF export failed — try using Print instead.');
      setTimeout(() => setPdfFeedback(null), 4000);
    }
  };

  const handleExpertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewerName.trim().length < 2) {
      setExpertError('Enter the human reviewer name or initials.');
      return;
    }
    setExpertError(null);
    onSaveExpertReview(record.id, {
      reviewerName: reviewerName.trim(),
      reviewerRole: reviewerRole.trim() || 'Clinical Educator',
      reviewedAt: new Date().toISOString(),
      prematureClosureRating: prematureRating,
      anchoringBiasRating: anchoringRating,
      differentialCoverageRating: coverageRating,
      redFlagRecognition: rfRating,
      overallNotes: expertNotes.trim(),
    });
    setShowExpertForm(false);
  };

  const modeBadgeText =
    report.mode === 'live-gemini'
      ? 'Live Gemini Analysis'
      : report.mode === 'illustrative-preview'
        ? 'Sample Preview (Non-AI Illustrative Vignette)'
        : 'Local Structural Analysis (No AI Invoked)';

  const modeNoticeStyle =
    report.mode === 'live-gemini'
      ? 'border-slate-200 bg-navy-50/70 text-navy-900'
      : report.mode === 'illustrative-preview'
        ? 'border-teal-200 bg-teal-50/70 text-teal-950'
        : 'border-slate-300 bg-slate-100/80 text-slate-800';

  const levelColor = (level: string) =>
    level === 'High'
      ? 'text-red-800'
      : level === 'Moderate'
        ? 'text-amber-800'
        : level === 'Low'
          ? 'text-teal-800'
          : 'text-slate-600';

  const timestampFormatted = new Date(report.generatedAt).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900 mb-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          <p
            className={`text-xs font-semibold ${
              report.mode === 'live-gemini' ? 'text-teal-700' : 'text-slate-600'
            }`}
          >
            {modeBadgeText}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-navy-900 [text-wrap:balance]">
            {record.title}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 tabular-nums">
            {input.patientAge} y/o {input.patientSex}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            Proposed: <span className="text-slate-700 font-medium">{input.proposedDiagnosis}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            Stated confidence: {input.confidenceLevel}%
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onEditAndReanalyze(record)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Edit3 className="w-4 h-4 shrink-0" />
            <span>Edit &amp; Re-Analyze</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs sm:text-sm font-medium hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {pdfFeedback && (
        <p role="status" className="no-print text-xs font-medium text-teal-700">
          {pdfFeedback}
        </p>
      )}

      {/* Provenance Strip: Analysis Mode, Model ID, Timestamp */}
      <section
        aria-label="Report provenance"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 rounded-xl overflow-hidden border border-slate-200"
      >
        <div className="bg-white px-5 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Analysis Mode</p>
          <p className="mt-1 text-xs sm:text-sm font-semibold text-navy-900">
            {report.mode === 'live-gemini'
              ? 'Live Gemini Analysis'
              : report.mode === 'illustrative-preview'
                ? 'Sample Preview'
                : 'Local Structural Analysis'}
          </p>
        </div>
        <div className="bg-white px-5 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Model Identification</p>
          <p className="mt-1 font-mono text-xs text-teal-800 truncate" title={report.modelTarget}>
            {report.modelTarget}
          </p>
        </div>
        <div className="bg-white px-5 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Analysis Timestamp</p>
          <p className="mt-1 font-mono text-xs text-navy-900 tabular-nums">{timestampFormatted}</p>
        </div>
        <div className="bg-white px-5 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Schema / Cohort</p>
          <p className="mt-1 font-mono text-xs text-slate-700 tabular-nums">
            v{report.schemaVersion || '1.0'} · {record.isSample ? 'Excluded sample' : 'Submitted case'}
          </p>
        </div>
      </section>

      {/* Mode Transparency Notice */}
      <section
        aria-label="Analysis mode notice"
        className={`rounded-xl border px-5 py-3.5 flex items-start gap-3 ${modeNoticeStyle}`}
      >
        <Info className="w-4 h-4 shrink-0 mt-0.5 opacity-80" aria-hidden="true" />
        <p className="text-xs sm:text-[13px] leading-relaxed">{report.disclaimerNote}</p>
      </section>

      {/* Collapsible Case Information & Student Formulation */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowCaseDetails((prev) => !prev)}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
        >
          <div>
            <h2 className="font-display text-sm sm:text-base font-semibold text-navy-900">
              Case Information &amp; Student Diagnostic Formulation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {input.presentingComplaint.slice(0, 96)}
              {input.presentingComplaint.length > 96 ? '...' : ''}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 whitespace-nowrap shrink-0">
            <span>{showCaseDetails ? 'Hide' : 'Show full text'}</span>
            {showCaseDetails ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {showCaseDetails && (
          <div className="px-6 pb-6 pt-2 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">Presenting Complaint</p>
                <p className="mt-0.5 text-slate-700 leading-relaxed">{input.presentingComplaint}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">History of Presenting Illness</p>
                <p className="mt-0.5 text-slate-700 leading-relaxed">
                  {input.historyOfPresentingIllness}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Past Medical History</p>
                <p className="mt-0.5 text-slate-700 leading-relaxed">
                  {input.pastMedicalHistory || 'Not provided'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Physical Examination</p>
                <p className="mt-0.5 text-slate-700 leading-relaxed">{input.physicalExamination}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Investigation Results</p>
                <p className="mt-0.5 text-slate-700 leading-relaxed">
                  {input.investigationResults || 'None recorded / pending'}
                </p>
              </div>
            </div>

            <div className="space-y-3 lg:border-l lg:border-slate-100 lg:pl-6">
              <div>
                <p className="text-xs font-semibold text-slate-500">Proposed Diagnosis</p>
                <p className="mt-0.5 font-semibold text-navy-900">{input.proposedDiagnosis}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Differential Diagnoses</p>
                <p className="mt-0.5 text-slate-700 leading-relaxed">
                  {input.differentialDiagnoses}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Student Reasoning</p>
                <p className="mt-0.5 text-slate-700 leading-relaxed">
                  {input.reasoningExplanation}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Self-Reported Confidence</p>
                <p className="mt-0.5 font-mono text-navy-900 tabular-nums">
                  {input.confidenceLevel}%
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Compact Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 rounded-xl overflow-hidden border border-slate-200">
        <div className="bg-white p-5">
          <p className="text-xs text-slate-500">Diagnostic Coverage</p>
          <p className="mt-1.5 font-mono text-lg font-medium text-teal-700 tabular-nums">
            {report.diagnosticCoverage?.score !== null &&
            report.diagnosticCoverage?.score !== undefined
              ? `${report.diagnosticCoverage.score}/100`
              : 'Not scored'}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs text-slate-500">Potential Closure</p>
          <p className={`mt-1.5 font-display text-lg font-semibold ${levelColor(report.prematureClosure.riskLevel)}`}>
            {report.prematureClosure.riskLevel}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs text-slate-500">Potential Anchoring</p>
          <p
            className={`mt-1.5 font-display text-lg font-semibold ${levelColor(
              report.anchoringBias?.riskLevel || 'Pending AI review'
            )}`}
          >
            {report.anchoringBias?.riskLevel || 'Not evaluated'}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs text-slate-500">Red-Flag Recognition</p>
          <p className="mt-1.5 font-display text-base font-semibold text-navy-900">
            {report.redFlagRecognition?.status || `${report.redFlagCount} flagged`}
          </p>
        </div>
      </div>

      {/* 01. Diagnostic Reasoning Assessment & Coverage */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-navy-900">
            01. Diagnostic Reasoning Assessment &amp; Coverage
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            Completeness: {report.documentationCompleteness}% · Differentials:{' '}
            {report.differentialCount}
          </span>
        </div>
        <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
          {report.reasoningAssessment.summary}
        </p>

        {report.diagnosticCoverage && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/70 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs font-semibold text-navy-900">
                Diagnostic Coverage (Non-validated educational breadth estimate)
              </p>
              <span className="font-mono text-xs font-medium text-teal-700 tabular-nums">
                {report.diagnosticCoverage.score !== null
                  ? `${report.diagnosticCoverage.score}/100`
                  : 'Pending AI'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {report.diagnosticCoverage.summary}
            </p>
            {(report.diagnosticCoverage.broadCategoriesCovered.length > 0 ||
              report.diagnosticCoverage.categoriesMissed.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                <div>
                  <span className="font-semibold text-teal-800">Covered: </span>
                  <span className="text-slate-600">
                    {report.diagnosticCoverage.broadCategoriesCovered.join(', ') || 'None noted'}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-navy-900">Potentially missed: </span>
                  <span className="text-slate-600">
                    {report.diagnosticCoverage.categoriesMissed.join(', ') || 'None noted'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-teal-800">Strengths observed</h3>
            <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
              {report.reasoningAssessment.strengths.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="text-teal-700 mt-1 text-xs" aria-hidden="true">
                    +
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-navy-900">Potential reasoning gaps</h3>
            <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
              {report.reasoningAssessment.gaps.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="text-slate-400 mt-1 text-xs" aria-hidden="true">
                    −
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 02. Potential Cognitive Biases (Premature Closure & Anchoring) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
              02a. Potential Premature Closure
            </h2>
            <span className={`text-xs font-semibold ${levelColor(report.prematureClosure.riskLevel)}`}>
              {report.prematureClosure.riskLevel}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">
            {report.prematureClosure.explanation}
          </p>
          <ul className="space-y-2 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600">
            {report.prematureClosure.biasPatterns.map((bias) => (
              <li key={bias} className="flex items-start gap-2">
                <span className="text-slate-400 font-mono text-xs mt-0.5">·</span>
                <span>{bias}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
              02b. Potential Anchoring Bias
            </h2>
            <span
              className={`text-xs font-semibold ${levelColor(
                report.anchoringBias?.riskLevel || 'Pending AI review'
              )}`}
            >
              {report.anchoringBias?.riskLevel || 'Not evaluated'}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">
            {report.anchoringBias?.explanation ||
              'Anchoring bias analysis was not included in this legacy report version. Re-analyze with Live Gemini Analysis to evaluate.'}
          </p>
          {report.anchoringBias?.patterns && (
            <ul className="space-y-2 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600">
              {report.anchoringBias.patterns.map((pat) => (
                <li key={pat} className="flex items-start gap-2">
                  <span className="text-slate-400 font-mono text-xs mt-0.5">·</span>
                  <span>{pat}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 03. Overlooked Clinical Clues */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-lg font-semibold text-navy-900">
          03. Overlooked Clinical Clues
        </h2>
        <div className="divide-y divide-slate-100">
          {report.overlookedClues.map((clue) => (
            <div key={clue.title} className="py-4 first:pt-1 last:pb-0 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-navy-900">{clue.title}</h3>
                <span className="text-xs text-slate-500">
                  {clue.category}
                  {clue.severity ? (
                    <>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className={clue.severity === 'High' ? 'text-red-700 font-medium' : ''}>
                        {clue.severity} weight
                      </span>
                    </>
                  ) : null}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{clue.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 04. Missing Differential Diagnoses */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-lg font-semibold text-navy-900">
          04. Missing Differential Diagnoses
        </h2>
        {report.missingDifferentials.length === 0 ? (
          <p className="text-sm text-slate-500 leading-relaxed">
            No case-specific missing differentials were generated in this analysis mode. Run Live
            Gemini Analysis to evaluate alternative and must-not-miss diagnoses.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Diagnosis to Consider</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Educational Priority</th>
                  <th className="py-2.5 pl-4">Clinical Rationale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {report.missingDifferentials.map((diff) => (
                  <tr key={diff.diagnosis}>
                    <td className="py-3.5 pr-4 font-semibold text-navy-900 align-top whitespace-nowrap">
                      {diff.diagnosis}
                    </td>
                    <td
                      className={`py-3.5 px-4 align-top text-xs font-medium whitespace-nowrap ${
                        diff.priority === 'Must not miss' ? 'text-red-700' : 'text-teal-700'
                      }`}
                    >
                      {diff.priority}
                    </td>
                    <td className="py-3.5 pl-4 text-slate-600 align-top leading-relaxed">
                      {diff.rationale}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 05. Potential Red Flags & Recognition */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-navy-900">
              05. Potential Red Flags &amp; Recognition
            </h2>
          </div>
          {report.redFlagRecognition && (
            <span className="text-xs font-semibold text-navy-900">
              Status: {report.redFlagRecognition.status}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {report.redFlagRecognition?.summary ||
            'Highlighted strictly for educational discussion with clinical educators—not clinical triage or treatment directives.'}
        </p>
        {report.potentialRedFlags.length === 0 ? (
          <p className="text-sm text-slate-500 pt-1">
            No red-flag items highlighted. Always review acute diagnostic risk during supervision.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 pt-1">
            {report.potentialRedFlags.map((flag) => (
              <div key={flag.finding} className="py-3.5 first:pt-2 last:pb-0 space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-navy-900">{flag.finding}</h3>
                  <span className="text-xs text-slate-500">
                    <span className="text-red-700 font-medium">{flag.urgency}</span>
                    {flag.recognizedByStudent ? (
                      <>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        {flag.recognizedByStudent}
                      </>
                    ) : null}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{flag.educationalNote}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 06. Missing Information and Investigations */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-lg font-semibold text-navy-900">
          06. Missing Information and Investigations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 pt-1">
          {report.missingInformation.map((item) => (
            <div key={item.title} className="space-y-1">
              <p className="text-xs text-teal-700 font-medium">{item.category || 'Follow-up'}</p>
              <h3 className="text-sm font-semibold text-navy-900">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 07 & 08. Supporting vs Contradicting Evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-3.5">
          <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
            07. Evidence Supporting Student&apos;s Diagnosis
          </h2>
          <p className="text-xs text-slate-500">Regarding: {input.proposedDiagnosis}</p>
          <ul className="space-y-2.5 pt-2 border-t border-slate-100 text-sm text-slate-700 leading-relaxed">
            {report.supportingEvidence.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="text-teal-700 font-mono text-xs mt-1">+</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-3.5">
          <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
            08. Evidence Against Student&apos;s Diagnosis
          </h2>
          <p className="text-xs text-slate-500">Discordant or disconfirming cues</p>
          <ul className="space-y-2.5 pt-2 border-t border-slate-100 text-sm text-slate-700 leading-relaxed">
            {report.contradictingEvidence.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="text-red-700 font-mono text-xs mt-1">−</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Detailed 6-Part Structured Issue Evidence & Uncertainty Breakdown */}
      {report.identifiedIssues && report.identifiedIssues.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy-900">
              Detailed Issue-Level Evidence &amp; Uncertainty Breakdown
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Each flagged pattern includes the student statement, clinical evidence, cautious gap
              explanation, alternative interpretation, reflection question, and uncertainty note.
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {report.identifiedIssues.map((issue, idx) => (
              <article key={issue.id} className="py-5 first:pt-2 last:pb-0 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm sm:text-base font-semibold text-navy-900">
                    <span className="font-mono text-xs text-teal-700 mr-2 tabular-nums">
                      #{idx + 1}
                    </span>
                    {issue.title}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {issue.dimension}
                    {issue.potentialLevel ? ` · Potential ${issue.potentialLevel.toLowerCase()} priority` : ''}
                  </span>
                </div>

                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="bg-slate-50/80 rounded-lg p-3.5 border border-slate-100">
                    <dt className="text-[11px] font-semibold text-slate-500 mb-1">
                      Relevant student statement
                    </dt>
                    <dd className="text-slate-700 leading-relaxed">
                      {issue.relevantStudentStatement}
                    </dd>
                  </div>
                  <div className="bg-slate-50/80 rounded-lg p-3.5 border border-slate-100">
                    <dt className="text-[11px] font-semibold text-slate-500 mb-1">
                      Supporting clinical evidence
                    </dt>
                    <dd className="text-slate-700 leading-relaxed">
                      {issue.supportingClinicalEvidence}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold text-navy-900 mb-1">
                      Potential reasoning gap
                    </dt>
                    <dd className="text-slate-600 leading-relaxed">{issue.explanation}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold text-navy-900 mb-1">
                      Alternative interpretation
                    </dt>
                    <dd className="text-slate-600 leading-relaxed">
                      {issue.alternativeInterpretation}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold text-teal-800 mb-1">
                      Reflective challenge question
                    </dt>
                    <dd className="text-navy-900 font-medium leading-relaxed">
                      {issue.challengeQuestion}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold text-slate-500 mb-1">
                      Confidence &amp; uncertainty statement
                    </dt>
                    <dd className="text-slate-500 leading-relaxed">{issue.uncertaintyStatement}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 09. Confidence Calibration */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-navy-900">
            09. Confidence Calibration
          </h2>
          <span className="text-xs font-semibold text-teal-700">
            {report.confidenceCalibration.estimatedAlignment}
          </span>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Self-reported diagnostic certainty</span>
            <span className="font-mono font-medium text-navy-900 tabular-nums">
              {report.confidenceCalibration.statedConfidence}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-sm bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-navy-900 rounded-sm transition-all duration-300"
              style={{ width: `${report.confidenceCalibration.statedConfidence}%` }}
            />
          </div>
        </div>

        <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 pt-1">
          {report.confidenceCalibration.summary}
        </p>
        <ul className="space-y-2 pt-3 border-t border-slate-100 text-sm text-slate-600">
          {report.confidenceCalibration.considerations.map((c) => (
            <li key={c} className="flex items-start gap-2.5">
              <span className="text-slate-400 font-mono text-xs mt-1">·</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 10. Suggested Learning Points */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-lg font-semibold text-navy-900">
          10. Suggested Learning Points
        </h2>
        <div className="divide-y divide-slate-100">
          {report.learningPoints.map((lp) => (
            <div key={lp.title} className="py-4 first:pt-1 last:pb-0 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-navy-900">{lp.title}</h3>
                {lp.category && <span className="text-xs text-slate-500">{lp.category}</span>}
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{lp.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Paired Human Expert Assessment */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
              <h2 className="font-display text-lg font-semibold text-navy-900">
                Paired Human Expert Assessment
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Record an independent faculty or educator rating to measure real AI–human reviewer
              agreement in Dashboard Research Analytics.
            </p>
          </div>
          <div className="no-print flex items-center gap-2 shrink-0">
            {record.expertReview && !showExpertForm && (
              <button
                type="button"
                onClick={() => onClearExpertReview(record.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowExpertForm((v) => !v)}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-navy-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {showExpertForm
                ? 'Cancel'
                : record.expertReview
                  ? 'Edit Expert Review'
                  : 'Add Expert Review'}
            </button>
          </div>
        </div>

        {record.expertReview && !showExpertForm && (
          <div className="pt-3 border-t border-slate-100 space-y-3 text-sm">
            <p className="text-xs text-slate-500">
              Reviewed by{' '}
              <span className="font-medium text-navy-900">{record.expertReview.reviewerName}</span>{' '}
              · {record.expertReview.reviewerRole} ·{' '}
              {new Date(record.expertReview.reviewedAt).toLocaleDateString('en-US')}
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
              <div>
                <p className="text-xs text-slate-500">Premature closure</p>
                <p className="font-semibold text-navy-900">
                  {record.expertReview.prematureClosureRating}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Anchoring bias</p>
                <p className="font-semibold text-navy-900">
                  {record.expertReview.anchoringBiasRating}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Differential coverage</p>
                <p className="font-semibold text-navy-900">
                  {record.expertReview.differentialCoverageRating}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Red-flag recognition</p>
                <p className="font-semibold text-navy-900">
                  {record.expertReview.redFlagRecognition}
                </p>
              </div>
            </div>
            {record.expertReview.overallNotes && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {record.expertReview.overallNotes}
              </p>
            )}
          </div>
        )}

        {showExpertForm && (
          <form onSubmit={handleExpertSubmit} className="pt-4 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Reviewer name or initials
                </label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="e.g., Dr. A. Patel"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
                <input
                  type="text"
                  value={reviewerRole}
                  onChange={(e) => setReviewerRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Premature closure
                </label>
                <select
                  value={prematureRating}
                  onChange={(e) =>
                    setPrematureRating(
                      e.target.value as HumanExpertReview['prematureClosureRating']
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm bg-white"
                >
                  <option value="High">High</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Low">Low</option>
                  <option value="Uncertain">Uncertain</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Anchoring bias
                </label>
                <select
                  value={anchoringRating}
                  onChange={(e) =>
                    setAnchoringRating(e.target.value as HumanExpertReview['anchoringBiasRating'])
                  }
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm bg-white"
                >
                  <option value="High">High</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Low">Low</option>
                  <option value="Uncertain">Uncertain</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Differential coverage
                </label>
                <select
                  value={coverageRating}
                  onChange={(e) =>
                    setCoverageRating(
                      e.target.value as HumanExpertReview['differentialCoverageRating']
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm bg-white"
                >
                  <option value="Adequate">Adequate</option>
                  <option value="Partial">Partial</option>
                  <option value="Narrow">Narrow</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Red-flag recognition
                </label>
                <select
                  value={rfRating}
                  onChange={(e) =>
                    setRfRating(e.target.value as HumanExpertReview['redFlagRecognition'])
                  }
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm bg-white"
                >
                  <option value="Recognized">Recognized</option>
                  <option value="Partially recognized">Partially recognized</option>
                  <option value="Missed">Missed</option>
                  <option value="Not applicable">Not applicable</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reviewer feedback notes
              </label>
              <textarea
                rows={3}
                value={expertNotes}
                onChange={(e) => setExpertNotes(e.target.value)}
                placeholder="Notes on reasoning nuance, agreement/disagreement with AI feedback, and teaching points"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            {expertError && <p className="text-xs text-red-700">{expertError}</p>}

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs sm:text-sm font-medium hover:bg-navy-800 transition-colors cursor-pointer"
              >
                Save Expert Assessment
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Reflective Challenge Questions */}
      <section className="bg-navy-900 text-white rounded-xl p-6 sm:p-8 space-y-5">
        <div>
          <p className="text-xs font-medium text-teal-200">Educational Feedback</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-white">
            Questions to Reconsider Your Reasoning
          </h2>
          <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
            Pause and work through these prompts before revising your differential list or
            discussing this case with a faculty tutor.
          </p>
        </div>

        <div className="divide-y divide-white/10">
          {report.challengeQuestions.map((q, idx) => {
            const isOpen = !!expandedHints[q.id];
            return (
              <div key={q.id} className="py-5 first:pt-2 last:pb-0 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-teal-200 font-mono tabular-nums">
                      Prompt {String(idx + 1).padStart(2, '0')} · {q.focusArea}
                    </p>
                    <p className="text-sm sm:text-[15px] font-medium leading-relaxed text-white">
                      {q.prompt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleHint(q.id)}
                    className="no-print inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-white/20 text-xs font-medium text-slate-100 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{isOpen ? 'Hide Hint' : 'Hint'}</span>
                    {isOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {isOpen && (
                  <p className="text-xs sm:text-sm text-teal-100 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 leading-relaxed">
                    {q.hint}
                  </p>
                )}

                <textarea
                  rows={2}
                  value={reflections[q.id] || ''}
                  onChange={(e) =>
                    setReflections((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder="Optional scratchpad for your reflection notes..."
                  aria-label={`Reflection notes for prompt ${idx + 1}`}
                  className="no-print w-full rounded-lg bg-white/8 border border-white/15 px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-teal-300"
                />
              </div>
            );
          })}
        </div>
      </section>

      <DisclaimerBanner />
    </div>
  );
};
