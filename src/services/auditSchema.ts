/**
 * Prepared server-side Gemini API contract for CLINICLENS AI.
 *
 * Consumed by `server.ts` (`POST /api/audit`) via `@google/genai`
 * `ai.interactions.create({ ... })` and referenced read-only by the UI.
 * Pure TypeScript without Node-only imports or TypeScript enums so it works
 * cleanly with both Vite and Node native type-stripping.
 */

export const RECOMMENDED_GEMINI_MODEL = 'gemini-helium';
export const AUDIT_API_ENDPOINT = '/api/audit';
export const HEALTH_API_ENDPOINT = '/api/health';
export const AUDIT_SCHEMA_VERSION = '2.0';

export const CLINICAL_AUDIT_SYSTEM_INSTRUCTION = `
You are an educational diagnostic reasoning auditor for medical students participating in a research prototype called CLINICLENS AI.

Your role is to critically evaluate the student's diagnostic formulation across ten dimensions:
1. Diagnostic coverage (how broadly and appropriately the student covered plausible and high-acuity differential categories)
2. Evidence supporting the proposed diagnosis
3. Evidence contradicting or arguing against the proposed diagnosis
4. Potential premature diagnostic closure
5. Potential anchoring bias
6. Overlooked clinical clues
7. Missing differential diagnoses
8. Recognition of predefined or clinically important red flags
9. Missing clinical information and investigations (for educational discussion only)
10. Diagnostic confidence calibration

Strict epistemic and safety rules:
- Use cautious, non-definitive language when discussing cognitive biases. NEVER label a student definitively as biased based on one statement; write phrases like "potential premature closure", "pattern consistent with anchoring", or "may reflect narrowed framing".
- For every identified issue in "identifiedIssues", provide all six required fields:
  - relevantStudentStatement: quote or accurately paraphrase the student's own statement/omission
  - supportingClinicalEvidence: cite specific details from the case vignette
  - explanation: explain the potential reasoning gap cautiously
  - alternativeInterpretation: offer a plausible alternative clinical interpretation
  - challengeQuestion: ask a constructive Socratic reflection question
  - uncertaintyStatement: state confidence limits, ambiguities, or missing data affecting this critique
- Never recommend treatment, medications, dosing, or patient-care orders.
- Never claim to make a definitive clinical diagnosis or clinically validate the student.
- Frame urgent findings and red flags solely as educational discussion topics.
- Output strictly valid JSON conforming to the provided schema.
`.trim();

/**
 * Standard JSON Schema (lowercase types) for `ai.interactions.create`:
 *   response_format: {
 *     type: "text",
 *     mime_type: "application/json",
 *     schema: CLINICAL_AUDIT_RESPONSE_SCHEMA
 *   }
 */
export const CLINICAL_AUDIT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reasoningAssessment: {
      type: 'object',
      properties: {
        summary: { type: 'string' },
        strengths: { type: 'array', items: { type: 'string' } },
        gaps: { type: 'array', items: { type: 'string' } },
      },
      required: ['summary', 'strengths', 'gaps'],
    },
    diagnosticCoverage: {
      type: 'object',
      properties: {
        score: {
          type: 'number',
          description: 'Educational breadth estimate from 0 to 100 based on listed differentials relative to the vignette.',
        },
        summary: { type: 'string' },
        broadCategoriesCovered: { type: 'array', items: { type: 'string' } },
        categoriesMissed: { type: 'array', items: { type: 'string' } },
      },
      required: ['score', 'summary', 'broadCategoriesCovered', 'categoriesMissed'],
    },
    prematureClosure: {
      type: 'object',
      properties: {
        riskLevel: { type: 'string', enum: ['High', 'Moderate', 'Low', 'Uncertain'] },
        explanation: { type: 'string' },
        biasPatterns: { type: 'array', items: { type: 'string' } },
      },
      required: ['riskLevel', 'explanation', 'biasPatterns'],
    },
    anchoringBias: {
      type: 'object',
      properties: {
        riskLevel: { type: 'string', enum: ['High', 'Moderate', 'Low', 'Uncertain'] },
        explanation: { type: 'string' },
        patterns: { type: 'array', items: { type: 'string' } },
      },
      required: ['riskLevel', 'explanation', 'patterns'],
    },
    overlookedClues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          detail: { type: 'string' },
          category: { type: 'string' },
          severity: { type: 'string', enum: ['High', 'Moderate', 'Low'] },
        },
        required: ['title', 'detail'],
      },
    },
    missingDifferentials: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          diagnosis: { type: 'string' },
          rationale: { type: 'string' },
          priority: {
            type: 'string',
            enum: ['Must not miss', 'Key alternative', 'Lower probability'],
          },
        },
        required: ['diagnosis', 'rationale', 'priority'],
      },
    },
    potentialRedFlags: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          finding: { type: 'string' },
          educationalNote: { type: 'string' },
          urgency: { type: 'string', enum: ['Urgent discussion', 'Monitor closely'] },
          recognizedByStudent: {
            type: 'string',
            enum: ['Recognized', 'Partially addressed', 'Not explicitly addressed'],
          },
        },
        required: ['finding', 'educationalNote', 'urgency', 'recognizedByStudent'],
      },
    },
    redFlagRecognition: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['Recognized', 'Partially recognized', 'Potentially missed', 'None identified'],
        },
        summary: { type: 'string' },
      },
      required: ['status', 'summary'],
    },
    missingInformation: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          detail: { type: 'string' },
          category: { type: 'string' },
        },
        required: ['title', 'detail'],
      },
    },
    supportingEvidence: { type: 'array', items: { type: 'string' } },
    contradictingEvidence: { type: 'array', items: { type: 'string' } },
    confidenceCalibration: {
      type: 'object',
      properties: {
        statedConfidence: { type: 'number' },
        estimatedAlignment: {
          type: 'string',
          enum: [
            'Appropriately calibrated',
            'Potentially overconfident',
            'Potentially underconfident',
            'Insufficient data',
          ],
        },
        summary: { type: 'string' },
        considerations: { type: 'array', items: { type: 'string' } },
      },
      required: ['statedConfidence', 'estimatedAlignment', 'summary', 'considerations'],
    },
    learningPoints: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          detail: { type: 'string' },
          category: { type: 'string' },
        },
        required: ['title', 'detail'],
      },
    },
    identifiedIssues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          dimension: {
            type: 'string',
            enum: [
              'Diagnostic coverage',
              'Premature diagnostic closure',
              'Anchoring bias',
              'Overlooked clinical clue',
              'Missing differential',
              'Red flag recognition',
              'Missing information',
              'Confidence calibration',
              'Evidence evaluation',
            ],
          },
          title: { type: 'string' },
          relevantStudentStatement: { type: 'string' },
          supportingClinicalEvidence: { type: 'string' },
          explanation: { type: 'string' },
          alternativeInterpretation: { type: 'string' },
          challengeQuestion: { type: 'string' },
          uncertaintyStatement: { type: 'string' },
          potentialLevel: { type: 'string', enum: ['High', 'Moderate', 'Low'] },
        },
        required: [
          'id',
          'dimension',
          'title',
          'relevantStudentStatement',
          'supportingClinicalEvidence',
          'explanation',
          'alternativeInterpretation',
          'challengeQuestion',
          'uncertaintyStatement',
        ],
      },
    },
    challengeQuestions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          prompt: { type: 'string' },
          focusArea: { type: 'string' },
          hint: { type: 'string' },
        },
        required: ['id', 'prompt', 'focusArea', 'hint'],
      },
    },
  },
  required: [
    'reasoningAssessment',
    'diagnosticCoverage',
    'prematureClosure',
    'anchoringBias',
    'overlookedClues',
    'missingDifferentials',
    'potentialRedFlags',
    'redFlagRecognition',
    'missingInformation',
    'supportingEvidence',
    'contradictingEvidence',
    'confidenceCalibration',
    'learningPoints',
    'identifiedIssues',
    'challengeQuestions',
  ],
} as const;
