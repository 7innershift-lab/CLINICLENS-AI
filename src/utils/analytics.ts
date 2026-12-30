import type { CaseRecord } from '../types/clinical';

export interface ResearchAnalyticsSummary {
  totalStored: number;
  casesSubmitted: number; // Real (non-sample) cases only
  casesAnalyzedGemini: number; // Non-sample cases with mode === 'live-gemini'
  casesStructuralOnly: number; // Non-sample cases with mode === 'structural-check'
  sampleCasesCount: number; // Excluded from study indicators
  expertAssessedCount: number; // Non-sample cases with paired HumanExpertReview

  // Mean documentation completeness (non-sample only)
  completenessMean: number | null;
  completenessN: number;
  completenessMissing: number;

  // Differential diagnosis coverage (non-sample only)
  diffCountMean: number | null;
  diffCoverageScoreMean: number | null;
  diffCoverageScoreN: number;
  diffCoverageScoreMissing: number;

  // Red-flag recognition (non-sample Gemini cases where red flags evaluated)
  redFlagRecognizedCount: number;
  redFlagPartialCount: number;
  redFlagMissedCount: number;
  redFlagEvaluatedN: number;
  redFlagMissing: number;

  // AI–Human reviewer agreement (strictly paired live-gemini + expertReview on non-sample cases)
  pairedCasesN: number;
  pairedExactAgreementPct: number | null;
  pairedPrematureAgreementPct: number | null;
  pairedAnchoringAgreementPct: number | null;

  // Confidence calibration (non-sample only)
  confidenceMean: number | null;
  confidenceN: number;
  calibrationOverconfidentN: number;
  calibrationAppropriateN: number;
  calibrationUnderconfidentN: number;
  calibrationInsufficientN: number;
}

export function computeResearchAnalytics(cases: CaseRecord[]): ResearchAnalyticsSummary {
  const sampleCases = cases.filter((c) => Boolean(c.isSample) || c.report.mode === 'illustrative-preview');
  const realCases = cases.filter((c) => !c.isSample && c.report.mode !== 'illustrative-preview');

  const geminiCases = realCases.filter((c) => c.report.mode === 'live-gemini');
  const structuralCases = realCases.filter((c) => c.report.mode === 'structural-check');
  const expertCases = realCases.filter((c) => Boolean(c.expertReview));

  const realN = realCases.length;

  // Documentation completeness
  const completenessValues = realCases
    .map((c) => c.report.documentationCompleteness)
    .filter((v) => typeof v === 'number' && !Number.isNaN(v));
  const completenessMean =
    completenessValues.length > 0
      ? Math.round(completenessValues.reduce((a, b) => a + b, 0) / completenessValues.length)
      : null;

  // Differential count & AI coverage score
  const diffCountMean =
    realN > 0
      ? Number(
          (
            realCases.reduce((acc, c) => acc + c.report.differentialCount, 0) / realN
          ).toFixed(1)
        )
      : null;

  const coverageScores = geminiCases
    .map((c) => c.report.diagnosticCoverage?.score)
    .filter((s): s is number => typeof s === 'number' && !Number.isNaN(s));
  const diffCoverageScoreMean =
    coverageScores.length > 0
      ? Math.round(coverageScores.reduce((a, b) => a + b, 0) / coverageScores.length)
      : null;

  // Red-flag recognition (Gemini evaluated non-sample cases)
  let redFlagRecognizedCount = 0;
  let redFlagPartialCount = 0;
  let redFlagMissedCount = 0;
  let redFlagEvaluatedN = 0;
  for (const c of geminiCases) {
    const status = c.report.redFlagRecognition?.status;
    if (!status || status === 'Pending AI review' || status === 'None identified') continue;
    redFlagEvaluatedN += 1;
    if (status === 'Recognized') redFlagRecognizedCount += 1;
    else if (status === 'Partially recognized') redFlagPartialCount += 1;
    else if (status === 'Potentially missed') redFlagMissedCount += 1;
  }

  // AI-human agreement on strictly paired real cases (live-gemini + human expert review)
  const pairedCases = geminiCases.filter((c) => Boolean(c.expertReview));
  let pcMatches = 0;
  let abMatches = 0;
  let abEligible = 0;
  for (const c of pairedCases) {
    const review = c.expertReview!;
    if (c.report.prematureClosure.riskLevel === review.prematureClosureRating) {
      pcMatches += 1;
    }
    const aiAnchoring = c.report.anchoringBias?.riskLevel;
    if (aiAnchoring && aiAnchoring !== 'Pending AI review') {
      abEligible += 1;
      if (aiAnchoring === review.anchoringBiasRating) {
        abMatches += 1;
      }
    }
  }
  const pairedPrematureAgreementPct =
    pairedCases.length > 0 ? Math.round((pcMatches / pairedCases.length) * 100) : null;
  const pairedAnchoringAgreementPct =
    abEligible > 0 ? Math.round((abMatches / abEligible) * 100) : null;
  const pairedExactAgreementPct =
    pairedCases.length > 0 && abEligible > 0
      ? Math.round(((pcMatches + abMatches) / (pairedCases.length + abEligible)) * 100)
      : pairedPrematureAgreementPct;

  // Confidence calibration
  const confidenceMean =
    realN > 0
      ? Math.round(realCases.reduce((acc, c) => acc + c.input.confidenceLevel, 0) / realN)
      : null;

  let calibrationOverconfidentN = 0;
  let calibrationAppropriateN = 0;
  let calibrationUnderconfidentN = 0;
  let calibrationInsufficientN = 0;
  for (const c of realCases) {
    const align = c.report.confidenceCalibration.estimatedAlignment;
    if (align === 'Potentially overconfident') calibrationOverconfidentN += 1;
    else if (align === 'Appropriately calibrated') calibrationAppropriateN += 1;
    else if (align === 'Potentially underconfident') calibrationUnderconfidentN += 1;
    else calibrationInsufficientN += 1;
  }

  return {
    totalStored: cases.length,
    casesSubmitted: realN,
    casesAnalyzedGemini: geminiCases.length,
    casesStructuralOnly: structuralCases.length,
    sampleCasesCount: sampleCases.length,
    expertAssessedCount: expertCases.length,
    completenessMean,
    completenessN: completenessValues.length,
    completenessMissing: realN - completenessValues.length,
    diffCountMean,
    diffCoverageScoreMean,
    diffCoverageScoreN: coverageScores.length,
    diffCoverageScoreMissing: realN - coverageScores.length,
    redFlagRecognizedCount,
    redFlagPartialCount,
    redFlagMissedCount,
    redFlagEvaluatedN,
    redFlagMissing: realN - redFlagEvaluatedN,
    pairedCasesN: pairedCases.length,
    pairedExactAgreementPct,
    pairedPrematureAgreementPct,
    pairedAnchoringAgreementPct,
    confidenceMean,
    confidenceN: realN,
    calibrationOverconfidentN,
    calibrationAppropriateN,
    calibrationUnderconfidentN,
    calibrationInsufficientN,
  };
}
