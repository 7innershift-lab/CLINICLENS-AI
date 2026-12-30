import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckSquare, RotateCcw, ScanSearch } from 'lucide-react';
import { SAMPLE_CLINICAL_CASE } from '../data/sampleCase';
import {
  calculateCompleteness,
  countDifferentials,
  isMatchingSampleCase,
} from '../services/auditService';
import type {
  AuditHealthStatus,
  AuditMode,
  ClinicalCaseInput,
  PatientSex,
  ValidationErrors,
} from '../types/clinical';
import { DisclaimerBanner } from './DisclaimerBanner';

interface CaseAnalysisFormProps {
  initialInput: ClinicalCaseInput;
  isEditing: boolean;
  apiHealth: AuditHealthStatus;
  onSubmit: (input: ClinicalCaseInput, mode: AuditMode) => void;
  onCancel: () => void;
}

const EMPTY_FORM: ClinicalCaseInput = {
  caseTitle: '',
  patientAge: '',
  patientSex: '',
  presentingComplaint: '',
  historyOfPresentingIllness: '',
  pastMedicalHistory: '',
  physicalExamination: '',
  investigationResults: '',
  proposedDiagnosis: '',
  differentialDiagnoses: '',
  reasoningExplanation: '',
  confidenceLevel: 50,
};

function validateForm(input: ClinicalCaseInput): ValidationErrors {
  const errors: ValidationErrors = {};

  const ageNum = Number(input.patientAge.trim());
  if (!input.patientAge.trim()) {
    errors.patientAge = 'Enter patient age (in years).';
  } else if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
    errors.patientAge = 'Enter a valid age between 0 and 120.';
  }

  if (!input.patientSex) {
    errors.patientSex = 'Select patient sex.';
  }

  if (input.presentingComplaint.trim().length < 10) {
    errors.presentingComplaint = 'Provide a clear presenting complaint (at least 10 characters).';
  }

  if (input.historyOfPresentingIllness.trim().length < 25) {
    errors.historyOfPresentingIllness =
      'Include key timeline and symptom details (at least 25 characters).';
  }

  if (input.physicalExamination.trim().length < 15) {
    errors.physicalExamination =
      'Document vital signs and key examination findings (or note if unavailable).';
  }

  if (input.proposedDiagnosis.trim().length < 3) {
    errors.proposedDiagnosis = 'Enter your proposed working diagnosis.';
  }

  if (input.differentialDiagnoses.trim().length < 3) {
    errors.differentialDiagnoses = 'List at least one alternative differential diagnosis.';
  }

  if (input.reasoningExplanation.trim().length < 20) {
    errors.reasoningExplanation =
      'Explain how the clinical findings support your reasoning (at least 20 characters).';
  }

  if (input.confidenceLevel < 0 || input.confidenceLevel > 100) {
    errors.confidenceLevel = 'Confidence must be between 0% and 100%.';
  }

  return errors;
}

export const CaseAnalysisForm: React.FC<CaseAnalysisFormProps> = ({
  initialInput,
  isEditing,
  apiHealth,
  onSubmit,
  onCancel,
}) => {
  const [form, setForm] = useState<ClinicalCaseInput>(initialInput);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const completeness = useMemo(() => calculateCompleteness(form), [form]);
  const diffCount = useMemo(
    () => countDifferentials(form.differentialDiagnoses),
    [form.differentialDiagnoses]
  );
  const matchesSample = useMemo(() => isMatchingSampleCase(form), [form]);

  const updateField = <K extends keyof ClinicalCaseInput>(
    key: K,
    value: ClinicalCaseInput[K]
  ) => {
    const next = { ...form, [key]: value };
    setForm(next);
    if (attemptedSubmit) {
      setErrors(validateForm(next));
    }
  };

  const handleLoadSample = () => {
    setForm(SAMPLE_CLINICAL_CASE);
    setErrors({});
    setAttemptedSubmit(false);
  };

  const handleClear = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setAttemptedSubmit(false);
  };

  const submitWithMode = (mode: AuditMode) => {
    setAttemptedSubmit(true);
    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstErrorKey = Object.keys(nextErrors)[0];
      const el = document.getElementById(`field-${firstErrorKey}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus();
      return;
    }
    onSubmit(form, mode);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitWithMode('live-gemini');
  };

  const errorCount = Object.keys(errors).length;

  const inputClass = (hasError?: string) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 bg-white placeholder:text-slate-400 transition-colors ${
      hasError
        ? 'border-red-400 focus:border-red-600'
        : 'border-slate-200 hover:border-slate-300 focus:border-teal-600'
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900 mb-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-navy-900">
            {isEditing ? 'Edit Clinical Case & Re-Analyze' : 'New Clinical Case Analysis'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Enter a de-identified or fictional clinical vignette along with your proposed diagnosis
            and reasoning. Do not include patient names, dates of birth, or identifiers.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Sample Case
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-600 hover:text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Live documentation bar */}
      <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-6 text-xs sm:text-sm">
          <div>
            <span className="text-slate-500">Completeness: </span>
            <span className="font-mono font-medium text-teal-700 tabular-nums">
              {completeness}%
            </span>
          </div>
          <div>
            <span className="text-slate-500">Differentials: </span>
            <span className="font-mono font-medium text-navy-900 tabular-nums">{diffCount}</span>
          </div>
          <div>
            <span className="text-slate-500">Stated Confidence: </span>
            <span className="font-mono font-medium text-navy-900 tabular-nums">
              {form.confidenceLevel}%
            </span>
          </div>
        </div>
        <div className="w-full sm:w-52 h-2 rounded-sm bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-teal-600 rounded-sm transition-all duration-200"
            style={{ width: `${completeness}%` }}
          />
        </div>
      </div>

      {attemptedSubmit && errorCount > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50/70 px-5 py-3.5 flex items-start gap-3 text-sm text-red-900"
        >
          <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          <span>
            Please complete the {errorCount} highlighted required{' '}
            {errorCount === 1 ? 'field' : 'fields'} before analyzing your reasoning.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Section A: Patient Profile & Presenting Case */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-7 space-y-5">
          <div className="border-b border-slate-100 pb-3.5">
            <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
              01. Patient Vignette & Presentation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Demographics, presenting complaint, and chronological history.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-6">
              <label
                htmlFor="field-caseTitle"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Case label <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                id="field-caseTitle"
                type="text"
                value={form.caseTitle || ''}
                onChange={(e) => updateField('caseTitle', e.target.value)}
                placeholder="e.g., Pleuritic chest pain vignette"
                className={inputClass()}
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="field-patientAge"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Patient age <span className="text-red-600">*</span>
              </label>
              <input
                id="field-patientAge"
                type="number"
                min={0}
                max={120}
                inputMode="numeric"
                value={form.patientAge}
                onChange={(e) => updateField('patientAge', e.target.value)}
                placeholder="e.g., 58"
                className={`${inputClass(errors.patientAge)} font-mono tabular-nums`}
              />
              {errors.patientAge && (
                <p className="mt-1 text-xs text-red-700">{errors.patientAge}</p>
              )}
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="field-patientSex"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Patient sex <span className="text-red-600">*</span>
              </label>
              <select
                id="field-patientSex"
                value={form.patientSex}
                onChange={(e) => updateField('patientSex', e.target.value as PatientSex)}
                className={inputClass(errors.patientSex)}
              >
                <option value="">Select sex</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Intersex">Intersex</option>
                <option value="Other / Not specified">Other / Not specified</option>
              </select>
              {errors.patientSex && (
                <p className="mt-1 text-xs text-red-700">{errors.patientSex}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="field-presentingComplaint"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Presenting complaint <span className="text-red-600">*</span>
            </label>
            <textarea
              id="field-presentingComplaint"
              rows={2}
              value={form.presentingComplaint}
              onChange={(e) => updateField('presentingComplaint', e.target.value)}
              placeholder="Primary reason for presentation and brief duration"
              className={inputClass(errors.presentingComplaint)}
            />
            {errors.presentingComplaint && (
              <p className="mt-1 text-xs text-red-700">{errors.presentingComplaint}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="field-historyOfPresentingIllness"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              History of presenting illness <span className="text-red-600">*</span>
            </label>
            <textarea
              id="field-historyOfPresentingIllness"
              rows={4}
              value={form.historyOfPresentingIllness}
              onChange={(e) => updateField('historyOfPresentingIllness', e.target.value)}
              placeholder="Onset, progression, aggravating/relieving factors, associated symptoms, and pertinent negatives"
              className={inputClass(errors.historyOfPresentingIllness)}
            />
            {errors.historyOfPresentingIllness && (
              <p className="mt-1 text-xs text-red-700">{errors.historyOfPresentingIllness}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="field-pastMedicalHistory"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Relevant past medical history
            </label>
            <textarea
              id="field-pastMedicalHistory"
              rows={3}
              value={form.pastMedicalHistory}
              onChange={(e) => updateField('pastMedicalHistory', e.target.value)}
              placeholder="Chronic conditions, medications, surgeries, smoking/social history, and relevant family history"
              className={inputClass()}
            />
          </div>
        </div>

        {/* Section B: Exam & Investigations */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-7 space-y-5">
          <div className="border-b border-slate-100 pb-3.5">
            <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
              02. Clinical Findings & Investigations
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Vital signs, focused physical examination, and available laboratory or imaging data.
            </p>
          </div>

          <div>
            <label
              htmlFor="field-physicalExamination"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Physical examination findings <span className="text-red-600">*</span>
            </label>
            <textarea
              id="field-physicalExamination"
              rows={4}
              value={form.physicalExamination}
              onChange={(e) => updateField('physicalExamination', e.target.value)}
              placeholder="Vital signs (T, HR, BP, RR, SpO2) and pertinent positive/negative examination findings"
              className={inputClass(errors.physicalExamination)}
            />
            {errors.physicalExamination && (
              <p className="mt-1 text-xs text-red-700">{errors.physicalExamination}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="field-investigationResults"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Investigation results
            </label>
            <textarea
              id="field-investigationResults"
              rows={4}
              value={form.investigationResults}
              onChange={(e) => updateField('investigationResults', e.target.value)}
              placeholder="ECG, imaging, blood panels, or note which investigations remain pending"
              className={inputClass()}
            />
          </div>
        </div>

        {/* Section C: Student Reasoning */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-7 space-y-5">
          <div className="border-b border-slate-100 pb-3.5">
            <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
              03. Your Diagnostic Formulation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Commit to your primary diagnosis, alternative considerations, reasoning, and certainty
              prior to receiving audit feedback.
            </p>
          </div>

          <div>
            <label
              htmlFor="field-proposedDiagnosis"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Student&apos;s proposed diagnosis <span className="text-red-600">*</span>
            </label>
            <input
              id="field-proposedDiagnosis"
              type="text"
              value={form.proposedDiagnosis}
              onChange={(e) => updateField('proposedDiagnosis', e.target.value)}
              placeholder="Your leading working diagnosis"
              className={inputClass(errors.proposedDiagnosis)}
            />
            {errors.proposedDiagnosis && (
              <p className="mt-1 text-xs text-red-700">{errors.proposedDiagnosis}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="field-differentialDiagnoses"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Student&apos;s differential diagnoses <span className="text-red-600">*</span>
            </label>
            <textarea
              id="field-differentialDiagnoses"
              rows={3}
              value={form.differentialDiagnoses}
              onChange={(e) => updateField('differentialDiagnoses', e.target.value)}
              placeholder="List alternatives separated by commas or new lines (include must-not-miss diagnoses)"
              className={inputClass(errors.differentialDiagnoses)}
            />
            {errors.differentialDiagnoses && (
              <p className="mt-1 text-xs text-red-700">{errors.differentialDiagnoses}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="field-reasoningExplanation"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Student&apos;s reasoning and explanation <span className="text-red-600">*</span>
            </label>
            <textarea
              id="field-reasoningExplanation"
              rows={4}
              value={form.reasoningExplanation}
              onChange={(e) => updateField('reasoningExplanation', e.target.value)}
              placeholder="Explain why your proposed diagnosis best fits the findings and why alternatives seem less likely"
              className={inputClass(errors.reasoningExplanation)}
            />
            {errors.reasoningExplanation && (
              <p className="mt-1 text-xs text-red-700">{errors.reasoningExplanation}</p>
            )}
          </div>

          <div className="pt-1">
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <label
                htmlFor="field-confidenceLevel"
                className="text-xs font-medium text-slate-700"
              >
                Confidence level (0% – 100%)
              </label>
              <span className="font-mono text-lg font-semibold text-navy-900 tabular-nums">
                {form.confidenceLevel}%
              </span>
            </div>
            <input
              id="field-confidenceLevel"
              type="range"
              min={0}
              max={100}
              step={1}
              value={form.confidenceLevel}
              onChange={(e) => updateField('confidenceLevel', Number(e.target.value))}
              className="w-full accent-teal-700 cursor-pointer"
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
              <span>0% Very uncertain</span>
              <span>50% Moderate</span>
              <span>100% Virtually certain</span>
            </div>
            {errors.confidenceLevel && (
              <p className="mt-1 text-xs text-red-700">{errors.confidenceLevel}</p>
            )}
          </div>
        </div>

        {/* Submit Actions — Explicitly Distinguishing Analysis Modes */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="text-xs text-slate-600 space-y-1 max-w-md">
            <p className="font-medium text-navy-900">
              {apiHealth.serverReachable && apiHealth.geminiConfigured
                ? `Live Gemini Analysis ready (${apiHealth.model})`
                : 'Live Gemini API key not detected on server'}
            </p>
            <p className="leading-relaxed text-slate-500">
              Choose an analysis mode explicitly. If the Gemini API fails or is unavailable, an
              error will be shown and no fabricated AI results will be generated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {matchesSample && (
              <button
                type="button"
                onClick={() => submitWithMode('illustrative-preview')}
                className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Sample Preview
              </button>
            )}
            <button
              type="button"
              onClick={() => submitWithMode('structural-check')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckSquare className="w-4 h-4 text-teal-700 shrink-0" />
              <span>Local Structural Check</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 text-white text-xs sm:text-sm font-medium hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ScanSearch className="w-4 h-4 text-teal-200 shrink-0" />
              <span>Analyze with Gemini AI</span>
            </button>
          </div>
        </div>
      </form>

      <DisclaimerBanner compact />
    </div>
  );
};
