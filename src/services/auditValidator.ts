/**
 * Runtime validator for structured Gemini reasoning audit JSON responses.
 * Shared by both `server.ts` and the browser client so malformed or partial
 * model outputs are explicitly rejected rather than displayed or masked.
 */

const BIAS_LEVELS = new Set(['High', 'Moderate', 'Low', 'Uncertain', 'Pending AI review']);
const SEVERITIES = new Set(['High', 'Moderate', 'Low']);
const DIFF_PRIORITIES = new Set(['Must not miss', 'Key alternative', 'Lower probability']);
const RED_FLAG_URGENCIES = new Set(['Urgent discussion', 'Monitor closely']);
const RED_FLAG_REC_ITEM = new Set([
  'Recognized',
  'Partially addressed',
  'Not explicitly addressed',
  'Pending AI review',
]);
const RED_FLAG_REC_STATUS = new Set([
  'Recognized',
  'Partially recognized',
  'Potentially missed',
  'None identified',
  'Pending AI review',
]);
const CALIBRATION_ALIGNMENTS = new Set([
  'Appropriately calibrated',
  'Potentially overconfident',
  'Potentially underconfident',
  'Insufficient data',
]);
const ISSUE_DIMENSIONS = new Set([
  'Diagnostic coverage',
  'Premature diagnostic closure',
  'Anchoring bias',
  'Overlooked clinical clue',
  'Missing differential',
  'Red flag recognition',
  'Missing information',
  'Confidence calibration',
  'Evidence evaluation',
]);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateGeminiAuditPayload(payload: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isObject(payload)) {
    return { valid: false, errors: ['Response root must be a JSON object.'] };
  }

  // 1. reasoningAssessment
  const ra = payload.reasoningAssessment;
  if (!isObject(ra)) {
    errors.push('Missing reasoningAssessment object.');
  } else {
    if (!isNonEmptyString(ra.summary)) errors.push('reasoningAssessment.summary is missing.');
    if (!isStringArray(ra.strengths)) errors.push('reasoningAssessment.strengths must be a string array.');
    if (!isStringArray(ra.gaps)) errors.push('reasoningAssessment.gaps must be a string array.');
  }

  // 2. diagnosticCoverage
  const dc = payload.diagnosticCoverage;
  if (!isObject(dc)) {
    errors.push('Missing diagnosticCoverage object.');
  } else {
    if (typeof dc.score !== 'number' || Number.isNaN(dc.score) || dc.score < 0 || dc.score > 100) {
      errors.push('diagnosticCoverage.score must be a number between 0 and 100.');
    }
    if (!isNonEmptyString(dc.summary)) errors.push('diagnosticCoverage.summary is missing.');
    if (!isStringArray(dc.broadCategoriesCovered)) {
      errors.push('diagnosticCoverage.broadCategoriesCovered must be a string array.');
    }
    if (!isStringArray(dc.categoriesMissed)) {
      errors.push('diagnosticCoverage.categoriesMissed must be a string array.');
    }
  }

  // 3. prematureClosure
  const pc = payload.prematureClosure;
  if (!isObject(pc)) {
    errors.push('Missing prematureClosure object.');
  } else {
    if (typeof pc.riskLevel !== 'string' || !BIAS_LEVELS.has(pc.riskLevel)) {
      errors.push('prematureClosure.riskLevel has an invalid value.');
    }
    if (!isNonEmptyString(pc.explanation)) errors.push('prematureClosure.explanation is missing.');
    if (!isStringArray(pc.biasPatterns)) errors.push('prematureClosure.biasPatterns must be a string array.');
  }

  // 4. anchoringBias
  const ab = payload.anchoringBias;
  if (!isObject(ab)) {
    errors.push('Missing anchoringBias object.');
  } else {
    if (typeof ab.riskLevel !== 'string' || !BIAS_LEVELS.has(ab.riskLevel)) {
      errors.push('anchoringBias.riskLevel has an invalid value.');
    }
    if (!isNonEmptyString(ab.explanation)) errors.push('anchoringBias.explanation is missing.');
    if (!isStringArray(ab.patterns)) errors.push('anchoringBias.patterns must be a string array.');
  }

  // 5. overlookedClues
  if (!Array.isArray(payload.overlookedClues)) {
    errors.push('overlookedClues must be an array.');
  } else {
    payload.overlookedClues.forEach((item, idx) => {
      if (!isObject(item) || !isNonEmptyString(item.title) || !isNonEmptyString(item.detail)) {
        errors.push(`overlookedClues[${idx}] is missing title or detail.`);
      } else if (item.severity !== undefined && (typeof item.severity !== 'string' || !SEVERITIES.has(item.severity))) {
        errors.push(`overlookedClues[${idx}].severity is invalid.`);
      }
    });
  }

  // 6. missingDifferentials
  if (!Array.isArray(payload.missingDifferentials)) {
    errors.push('missingDifferentials must be an array.');
  } else {
    payload.missingDifferentials.forEach((item, idx) => {
      if (
        !isObject(item) ||
        !isNonEmptyString(item.diagnosis) ||
        !isNonEmptyString(item.rationale) ||
        typeof item.priority !== 'string' ||
        !DIFF_PRIORITIES.has(item.priority)
      ) {
        errors.push(`missingDifferentials[${idx}] has invalid structure.`);
      }
    });
  }

  // 7. potentialRedFlags
  if (!Array.isArray(payload.potentialRedFlags)) {
    errors.push('potentialRedFlags must be an array.');
  } else {
    payload.potentialRedFlags.forEach((item, idx) => {
      if (
        !isObject(item) ||
        !isNonEmptyString(item.finding) ||
        !isNonEmptyString(item.educationalNote) ||
        typeof item.urgency !== 'string' ||
        !RED_FLAG_URGENCIES.has(item.urgency)
      ) {
        errors.push(`potentialRedFlags[${idx}] has invalid structure.`);
      } else if (
        item.recognizedByStudent !== undefined &&
        (typeof item.recognizedByStudent !== 'string' || !RED_FLAG_REC_ITEM.has(item.recognizedByStudent))
      ) {
        errors.push(`potentialRedFlags[${idx}].recognizedByStudent is invalid.`);
      }
    });
  }

  // 8. redFlagRecognition
  const rfr = payload.redFlagRecognition;
  if (!isObject(rfr)) {
    errors.push('Missing redFlagRecognition object.');
  } else {
    if (typeof rfr.status !== 'string' || !RED_FLAG_REC_STATUS.has(rfr.status)) {
      errors.push('redFlagRecognition.status is invalid.');
    }
    if (!isNonEmptyString(rfr.summary)) errors.push('redFlagRecognition.summary is missing.');
  }

  // 9. missingInformation
  if (!Array.isArray(payload.missingInformation)) {
    errors.push('missingInformation must be an array.');
  } else {
    payload.missingInformation.forEach((item, idx) => {
      if (!isObject(item) || !isNonEmptyString(item.title) || !isNonEmptyString(item.detail)) {
        errors.push(`missingInformation[${idx}] is missing title or detail.`);
      }
    });
  }

  // 10. supporting/contradicting
  if (!isStringArray(payload.supportingEvidence)) {
    errors.push('supportingEvidence must be a string array.');
  }
  if (!isStringArray(payload.contradictingEvidence)) {
    errors.push('contradictingEvidence must be a string array.');
  }

  // 11. confidenceCalibration
  const cc = payload.confidenceCalibration;
  if (!isObject(cc)) {
    errors.push('Missing confidenceCalibration object.');
  } else {
    if (
      typeof cc.statedConfidence !== 'number' ||
      Number.isNaN(cc.statedConfidence) ||
      cc.statedConfidence < 0 ||
      cc.statedConfidence > 100
    ) {
      errors.push('confidenceCalibration.statedConfidence must be 0..100.');
    }
    if (typeof cc.estimatedAlignment !== 'string' || !CALIBRATION_ALIGNMENTS.has(cc.estimatedAlignment)) {
      errors.push('confidenceCalibration.estimatedAlignment is invalid.');
    }
    if (!isNonEmptyString(cc.summary)) errors.push('confidenceCalibration.summary is missing.');
    if (!isStringArray(cc.considerations)) {
      errors.push('confidenceCalibration.considerations must be a string array.');
    }
  }

  // 12. learningPoints
  if (!Array.isArray(payload.learningPoints)) {
    errors.push('learningPoints must be an array.');
  } else {
    payload.learningPoints.forEach((item, idx) => {
      if (!isObject(item) || !isNonEmptyString(item.title) || !isNonEmptyString(item.detail)) {
        errors.push(`learningPoints[${idx}] is missing title or detail.`);
      }
    });
  }

  // 13. identifiedIssues (6-part structured issue framework)
  if (!Array.isArray(payload.identifiedIssues)) {
    errors.push('identifiedIssues must be an array.');
  } else {
    payload.identifiedIssues.forEach((item, idx) => {
      if (!isObject(item)) {
        errors.push(`identifiedIssues[${idx}] must be an object.`);
        return;
      }
      if (typeof item.dimension !== 'string' || !ISSUE_DIMENSIONS.has(item.dimension)) {
        errors.push(`identifiedIssues[${idx}].dimension is invalid.`);
      }
      const requiredFields = [
        'id',
        'title',
        'relevantStudentStatement',
        'supportingClinicalEvidence',
        'explanation',
        'alternativeInterpretation',
        'challengeQuestion',
        'uncertaintyStatement',
      ];
      for (const field of requiredFields) {
        if (!isNonEmptyString(item[field])) {
          errors.push(`identifiedIssues[${idx}].${field} is missing.`);
        }
      }
      if (
        item.potentialLevel !== undefined &&
        (typeof item.potentialLevel !== 'string' || !SEVERITIES.has(item.potentialLevel))
      ) {
        errors.push(`identifiedIssues[${idx}].potentialLevel is invalid.`);
      }
    });
  }

  // 14. challengeQuestions
  if (!Array.isArray(payload.challengeQuestions)) {
    errors.push('challengeQuestions must be an array.');
  } else {
    payload.challengeQuestions.forEach((item, idx) => {
      if (
        !isObject(item) ||
        !isNonEmptyString(item.id) ||
        !isNonEmptyString(item.prompt) ||
        !isNonEmptyString(item.focusArea) ||
        !isNonEmptyString(item.hint)
      ) {
        errors.push(`challengeQuestions[${idx}] is missing required fields.`);
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

export function validateAuditReportEnvelope(report: unknown): ValidationResult {
  if (!isObject(report)) {
    return { valid: false, errors: ['Server response must be a JSON object.'] };
  }
  const baseCheck = validateGeminiAuditPayload(report);
  const errors = [...baseCheck.errors];

  if (!isNonEmptyString(report.id)) errors.push('Report id missing.');
  if (report.mode !== 'live-gemini') errors.push('Expected mode "live-gemini" from server audit endpoint.');
  if (!isNonEmptyString(report.generatedAt)) errors.push('Report generatedAt timestamp missing.');
  if (!isNonEmptyString(report.modelTarget)) errors.push('Report modelTarget missing.');

  return { valid: errors.length === 0, errors };
}
