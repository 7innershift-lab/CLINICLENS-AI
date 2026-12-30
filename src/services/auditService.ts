import { SAMPLE_CLINICAL_CASE, SAMPLE_ILLUSTRATIVE_REPORT } from '../data/sampleCase';
import type {
  AuditFindingItem,
  AuditHealthStatus,
  AuditReport,
  ChallengeQuestion,
  ClinicalCaseInput,
  RedFlagItem,
} from '../types/clinical';
import {
  AUDIT_API_ENDPOINT,
  AUDIT_SCHEMA_VERSION,
  HEALTH_API_ENDPOINT,
  RECOMMENDED_GEMINI_MODEL,
} from './auditSchema';
import { validateAuditReportEnvelope } from './auditValidator';

export function countDifferentials(raw: string): number {
  const cleaned = raw
    .split(/[\n,;]+/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 1);
  return cleaned.length;
}

export function calculateCompleteness(input: ClinicalCaseInput): number {
  const checks: Array<[string | number, number]> = [
    [input.patientAge.trim(), 6],
    [input.patientSex.trim(), 6],
    [input.presentingComplaint.trim(), 12],
    [input.historyOfPresentingIllness.trim(), 16],
    [input.pastMedicalHistory.trim(), 10],
    [input.physicalExamination.trim(), 14],
    [input.investigationResults.trim(), 12],
    [input.proposedDiagnosis.trim(), 8],
    [input.differentialDiagnoses.trim(), 8],
    [input.reasoningExplanation.trim(), 8],
  ];

  let score = 0;
  for (const [val, weight] of checks) {
    const str = String(val);
    if (str.length >= 25) {
      score += weight;
    } else if (str.length > 0) {
      score += Math.round(weight * 0.65);
    }
  }
  return Math.min(100, score);
}

export function isMatchingSampleCase(input: ClinicalCaseInput): boolean {
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  return (
    norm(input.presentingComplaint) === norm(SAMPLE_CLINICAL_CASE.presentingComplaint) &&
    norm(input.proposedDiagnosis) === norm(SAMPLE_CLINICAL_CASE.proposedDiagnosis)
  );
}

export async function checkAuditApiHealth(): Promise<AuditHealthStatus> {
  try {
    const response = await fetch(HEALTH_API_ENDPOINT, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return {
        checked: true,
        geminiConfigured: false,
        model: RECOMMENDED_GEMINI_MODEL,
        serverReachable: false,
        message: `Health endpoint returned HTTP ${response.status}.`,
      };
    }
    const data = (await response.json()) as {
      ok?: boolean;
      geminiConfigured?: boolean;
      model?: string;
    };
    return {
      checked: true,
      geminiConfigured: Boolean(data.geminiConfigured),
      model: typeof data.model === 'string' && data.model ? data.model : RECOMMENDED_GEMINI_MODEL,
      serverReachable: true,
    };
  } catch {
    return {
      checked: true,
      geminiConfigured: false,
      model: RECOMMENDED_GEMINI_MODEL,
      serverReachable: false,
      message: 'Backend API server is not reachable.',
    };
  }
}

/**
 * Explicit error class for live Gemini audit failures so callers can display
 * clear, honest error messages without ever fabricating AI results.
 */
export class AuditApiError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly details?: string[];

  constructor(message: string, code: string, status?: number, details?: string[]) {
    super(message);
    this.name = 'AuditApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

/**
 * Calls the secure server-side Gemini endpoint (`POST /api/audit`).
 * Validates the JSON envelope before returning. Never falls back to fake AI results.
 */
export async function runLiveGeminiAudit(input: ClinicalCaseInput): Promise<AuditReport> {
  let response: Response;
  try {
    response = await fetch(AUDIT_API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ input }),
    });
  } catch {
    throw new AuditApiError(
      'Could not reach the server-side analysis endpoint. Confirm the application server is running and try again.',
      'NETWORK_ERROR'
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    throw new AuditApiError(
      `The analysis endpoint returned an unreadable non-JSON response (HTTP ${response.status}).`,
      'INVALID_JSON_RESPONSE',
      response.status
    );
  }

  if (!response.ok) {
    const errObj = (body && typeof body === 'object' ? body : {}) as {
      error?: string;
      code?: string;
      details?: string[];
    };
    throw new AuditApiError(
      errObj.error || `Live Gemini analysis failed with HTTP ${response.status}.`,
      errObj.code || 'API_ERROR',
      response.status,
      Array.isArray(errObj.details) ? errObj.details : undefined
    );
  }

  const validation = validateAuditReportEnvelope(body);
  if (!validation.valid) {
    throw new AuditApiError(
      'The server returned an analysis report that failed client-side schema validation.',
      'SCHEMA_VALIDATION_FAILED',
      response.status,
      validation.errors
    );
  }

  return body as AuditReport;
}

/**
 * Returns the explicitly labeled Illustrative Sample Preview for the fictional
 * teaching vignette. Never runs on live custom cases.
 */
export function buildSamplePreviewReport(input: ClinicalCaseInput): AuditReport {
  return {
    ...SAMPLE_ILLUSTRATIVE_REPORT,
    id: `report-sample-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    schemaVersion: AUDIT_SCHEMA_VERSION,
    confidenceCalibration: {
      ...SAMPLE_ILLUSTRATIVE_REPORT.confidenceCalibration,
      statedConfidence: input.confidenceLevel,
    },
  };
}

/**
 * Transparent local structural check performed ONLY when explicitly chosen by
 * the user. Never fabricates diagnostic conclusions or simulates AI reasoning.
 */
export function buildLocalStructuralReport(input: ClinicalCaseInput): AuditReport {
  const completeness = calculateCompleteness(input);
  const diffCount = countDifferentials(input.differentialDiagnoses);
  const combinedClinicalText =
    `${input.presentingComplaint} ${input.historyOfPresentingIllness} ${input.physicalExamination} ${input.investigationResults}`.toLowerCase();

  const missingInfo: AuditFindingItem[] = [];
  if (input.pastMedicalHistory.trim().length < 15) {
    missingInfo.push({
      title: 'Limited past medical or family history',
      detail:
        'Add relevant chronic conditions, medications, surgeries, or family risk factors to contextualize pretest probability.',
      category: 'Documentation',
    });
  }
  if (input.physicalExamination.trim().length < 25) {
    missingInfo.push({
      title: 'Sparse physical examination documentation',
      detail:
        'Document vital signs and key pertinent positive/negative organ-system findings for a richer reasoning review.',
      category: 'Documentation',
    });
  }
  if (input.investigationResults.trim().length < 20) {
    missingInfo.push({
      title: 'Few investigation results recorded',
      detail:
        'Include available baseline labs, ECG, or imaging results—or explicitly note which investigations are still pending.',
      category: 'Documentation',
    });
  }
  if (diffCount < 3) {
    missingInfo.push({
      title: 'Narrow written differential list',
      detail: `Only ${diffCount} alternative ${diffCount === 1 ? 'diagnosis was' : 'diagnoses were'} listed. Adding 3 or more distinct alternatives (including a high-acuity option) strengthens reasoning breadth.`,
      category: 'Differential breadth',
    });
  }

  // Transparent predefined keyword screening strictly for educational discussion
  const potentialFlags: RedFlagItem[] = [];
  if (
    /(chest pain|syncope|shortness of breath|dyspnea|hypotens|spo2\s*9[0-3]|spo2\s*8\d)/.test(
      combinedClinicalText
    )
  ) {
    potentialFlags.push({
      finding: 'Cardiopulmonary or oxygenation term detected in case notes',
      educationalNote:
        'Identified by a predefined local keyword rule for educational discussion. Local structural analysis cannot interpret clinical severity or context.',
      urgency: 'Urgent discussion',
      recognizedByStudent: 'Pending AI review',
    });
  }
  if (
    /(thunderclap|focal deficit|altered mental|confusion|stiff neck|seizure|unilateral calf|calf swelling|diaphoresis)/.test(
      combinedClinicalText
    )
  ) {
    potentialFlags.push({
      finding: 'High-acuity symptom descriptor detected in text',
      educationalNote:
        'Identified by a predefined local keyword rule so you can verify high-acuity alternatives with a faculty reviewer or live Gemini analysis.',
      urgency: 'Urgent discussion',
      recognizedByStudent: 'Pending AI review',
    });
  }

  const alignment =
    completeness < 70 && input.confidenceLevel >= 75
      ? 'Potentially overconfident'
      : input.confidenceLevel >= 80 && diffCount <= 1
        ? 'Potentially overconfident'
        : 'Insufficient data';

  const challengeQuestions: ChallengeQuestion[] = [
    {
      id: 'sc-q1',
      prompt: `What single finding in your vignette would most strongly argue against "${input.proposedDiagnosis.trim()}"?`,
      focusArea: 'Disconfirming evidence',
      hint: 'Practice explicitly naming findings that do not fit your primary hypothesis.',
    },
    {
      id: 'sc-q2',
      prompt:
        'Which high-acuity or "must-not-miss" diagnosis shares overlapping presenting features with your proposed diagnosis?',
      focusArea: 'Differential breadth',
      hint: 'Consider vascular, infectious, structural, and metabolic categories.',
    },
    {
      id: 'sc-q3',
      prompt: `Your self-reported confidence is ${input.confidenceLevel}%. Which unrecorded exam finding or pending test would most shift that estimate?`,
      focusArea: 'Confidence calibration',
      hint: 'Align certainty with objective supporting versus contradicting evidence.',
    },
  ];

  return {
    id: `report-structural-${Date.now()}`,
    mode: 'structural-check',
    generatedAt: new Date().toISOString(),
    modelTarget: 'Local deterministic structural check (no AI model invoked)',
    schemaVersion: AUDIT_SCHEMA_VERSION,
    disclaimerNote:
      'This report was generated by a local client-side structural check of field completeness, differential count, and predefined keyword rules. No Gemini AI reasoning analysis was performed.',
    documentationCompleteness: completeness,
    differentialCount: diffCount,
    redFlagCount: potentialFlags.length,

    reasoningAssessment: {
      summary:
        'Case fields were checked locally for completeness, differential breadth, and predefined symptom keywords. Run Live Gemini Analysis for semantic diagnostic reasoning critique.',
      strengths: [
        `Structured vignette submitted (${completeness}% completeness across 10 core fields).`,
        diffCount >= 3
          ? `Provided ${diffCount} alternative diagnoses for comparison.`
          : `Proposed a working diagnosis (${input.proposedDiagnosis.trim()}) with explicit written reasoning.`,
        `Recorded a quantitative self-confidence estimate (${input.confidenceLevel}%).`,
      ],
      gaps: [
        ...(diffCount < 3
          ? ['Differential list contains fewer than 3 distinct alternatives.']
          : []),
        ...(completeness < 80
          ? ['Some clinical sections are brief or incomplete, which reduces downstream audit quality.']
          : []),
        'Semantic diagnostic reasoning evaluation was not performed in Local Structural Analysis mode.',
      ],
    },

    diagnosticCoverage: {
      score: null,
      summary: `Qualitative coverage scoring requires Live Gemini Analysis. Locally, ${diffCount} written differential ${diffCount === 1 ? 'entry was' : 'entries were'} counted.`,
      broadCategoriesCovered: [],
      categoriesMissed: [],
    },

    prematureClosure: {
      riskLevel: 'Pending AI review',
      explanation:
        'Assessing patterns consistent with premature diagnostic closure requires semantic analysis of your reasoning. Use the differential count and reflection prompts below for self-review.',
      biasPatterns:
        diffCount <= 1
          ? ['Structural observation: Only 1 or fewer differential alternatives listed.']
          : ['Not evaluated in Local Structural Analysis mode.'],
    },

    anchoringBias: {
      riskLevel: 'Pending AI review',
      explanation:
        'Evaluating potential anchoring bias requires comparing specific statements against discordant findings in Live Gemini Analysis.',
      patterns: ['Not evaluated in Local Structural Analysis mode.'],
    },

    overlookedClues: [
      {
        title: 'Not evaluated in Local Structural Analysis mode',
        detail:
          'Run Live Gemini Analysis to cross-reference your history, examination, and investigation text against your proposed diagnosis.',
        category: 'Pending AI review',
      },
    ],

    missingDifferentials: [],

    potentialRedFlags: potentialFlags,

    redFlagRecognition: {
      status: potentialFlags.length > 0 ? 'Pending AI review' : 'None identified',
      summary:
        potentialFlags.length > 0
          ? 'Predefined keywords were flagged for discussion; assessing whether you recognized them requires Live Gemini Analysis or human expert review.'
          : 'No predefined symptom keywords matched locally. Absence of a keyword match does not exclude urgent clinical conditions.',
    },

    missingInformation:
      missingInfo.length > 0
        ? missingInfo
        : [
            {
              title: 'Core case sections are substantively populated',
              detail:
                'All primary documentation fields contain substantive entries ready for Live Gemini Analysis.',
              category: 'Documentation',
            },
          ],

    supportingEvidence: [
      'Not evaluated in Local Structural Analysis mode — run Live Gemini Analysis to extract vignette-specific supporting evidence.',
    ],

    contradictingEvidence: [
      'Not evaluated in Local Structural Analysis mode — run Live Gemini Analysis to identify discordant findings.',
    ],

    confidenceCalibration: {
      statedConfidence: input.confidenceLevel,
      estimatedAlignment: alignment,
      summary:
        alignment === 'Potentially overconfident'
          ? `Your confidence (${input.confidenceLevel}%) is relatively high compared with your current documentation completeness (${completeness}%) or written differential count (${diffCount}).`
          : `You stated ${input.confidenceLevel}% confidence with ${completeness}% completeness and ${diffCount} differential ${diffCount === 1 ? 'entry' : 'entries'}. Semantic calibration requires Live Gemini Analysis.`,
      considerations: [
        'Compare stated certainty against objective exam and investigation completeness.',
        'Revisit certainty after documenting at least three distinct differential diagnoses.',
      ],
    },

    learningPoints: [
      {
        title: 'Document pertinent negatives explicitly',
        detail:
          'Recording absent symptoms and normal organ-system findings improves both expert and AI review quality.',
        category: 'Documentation habit',
      },
      {
        title: 'Separate hypothesis generation from justification',
        detail:
          'Consider listing at least one high-acuity "must-not-miss" possibility alongside common etiologies before finalizing confidence.',
        category: 'Reasoning framework',
      },
    ],

    identifiedIssues: [],

    challengeQuestions,
  };
}
