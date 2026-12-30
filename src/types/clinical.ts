export type PatientSex = 'Female' | 'Male' | 'Intersex' | 'Other / Not specified' | '';

export interface ClinicalCaseInput {
  caseTitle?: string;
  patientAge: string;
  patientSex: PatientSex;
  presentingComplaint: string;
  historyOfPresentingIllness: string;
  pastMedicalHistory: string;
  physicalExamination: string;
  investigationResults: string;
  proposedDiagnosis: string;
  differentialDiagnoses: string;
  reasoningExplanation: string;
  confidenceLevel: number;
}

export type AuditMode = 'live-gemini' | 'illustrative-preview' | 'structural-check';

export type PotentialBiasLevel = 'High' | 'Moderate' | 'Low' | 'Uncertain' | 'Pending AI review';

export interface StructuredReasoningIssue {
  id: string;
  dimension:
    | 'Diagnostic coverage'
    | 'Premature diagnostic closure'
    | 'Anchoring bias'
    | 'Overlooked clinical clue'
    | 'Missing differential'
    | 'Red flag recognition'
    | 'Missing information'
    | 'Confidence calibration'
    | 'Evidence evaluation';
  title: string;
  relevantStudentStatement: string;
  supportingClinicalEvidence: string;
  explanation: string;
  alternativeInterpretation: string;
  challengeQuestion: string;
  uncertaintyStatement: string;
  potentialLevel?: 'High' | 'Moderate' | 'Low';
}

export interface AuditFindingItem {
  title: string;
  detail: string;
  category?: string;
  severity?: 'High' | 'Moderate' | 'Low';
}

export interface DifferentialCandidate {
  diagnosis: string;
  rationale: string;
  priority: 'Must not miss' | 'Key alternative' | 'Lower probability';
}

export interface RedFlagItem {
  finding: string;
  educationalNote: string;
  urgency: 'Urgent discussion' | 'Monitor closely';
  recognizedByStudent?: 'Recognized' | 'Partially addressed' | 'Not explicitly addressed' | 'Pending AI review';
}

export interface ChallengeQuestion {
  id: string;
  prompt: string;
  focusArea: string;
  hint: string;
}

export interface ConfidenceCalibration {
  statedConfidence: number;
  estimatedAlignment:
    | 'Appropriately calibrated'
    | 'Potentially overconfident'
    | 'Potentially underconfident'
    | 'Insufficient data';
  summary: string;
  considerations: string[];
}

export interface DiagnosticCoverageAssessment {
  score: number | null;
  summary: string;
  broadCategoriesCovered: string[];
  categoriesMissed: string[];
}

export interface AnchoringBiasAssessment {
  riskLevel: PotentialBiasLevel;
  explanation: string;
  patterns: string[];
}

export interface RedFlagRecognitionAssessment {
  status: 'Recognized' | 'Partially recognized' | 'Potentially missed' | 'None identified' | 'Pending AI review';
  summary: string;
}

export interface HumanExpertReview {
  reviewerName: string;
  reviewerRole: string;
  reviewedAt: string;
  prematureClosureRating: 'High' | 'Moderate' | 'Low' | 'Uncertain';
  anchoringBiasRating: 'High' | 'Moderate' | 'Low' | 'Uncertain';
  differentialCoverageRating: 'Adequate' | 'Partial' | 'Narrow';
  redFlagRecognition: 'Recognized' | 'Partially recognized' | 'Missed' | 'Not applicable';
  overallNotes: string;
}

export interface AuditReport {
  id: string;
  mode: AuditMode;
  generatedAt: string;
  modelTarget: string;
  disclaimerNote: string;
  schemaVersion?: string;
  documentationCompleteness: number;
  differentialCount: number;
  redFlagCount: number;

  // 1. Diagnostic reasoning assessment & coverage
  reasoningAssessment: {
    summary: string;
    strengths: string[];
    gaps: string[];
  };
  diagnosticCoverage?: DiagnosticCoverageAssessment;

  // 2. Potential premature diagnostic closure
  prematureClosure: {
    riskLevel: PotentialBiasLevel;
    explanation: string;
    biasPatterns: string[];
  };

  // Potential anchoring bias
  anchoringBias?: AnchoringBiasAssessment;

  // 3. Overlooked clinical clues
  overlookedClues: AuditFindingItem[];
  // 4. Missing differential diagnoses
  missingDifferentials: DifferentialCandidate[];
  // 5. Potential red flags & recognition
  potentialRedFlags: RedFlagItem[];
  redFlagRecognition?: RedFlagRecognitionAssessment;
  // 6. Missing information and investigations
  missingInformation: AuditFindingItem[];
  // 7. Evidence supporting the student's diagnosis
  supportingEvidence: string[];
  // 8. Evidence against the student's diagnosis
  contradictingEvidence: string[];
  // 9. Confidence calibration
  confidenceCalibration: ConfidenceCalibration;
  // 10. Suggested learning points
  learningPoints: AuditFindingItem[];
  // Structured issues with 6-part evidence/uncertainty framework
  identifiedIssues?: StructuredReasoningIssue[];
  // Educational feedback challenge questions
  challengeQuestions: ChallengeQuestion[];
}

export interface CaseRecord {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
  input: ClinicalCaseInput;
  report: AuditReport;
  expertReview?: HumanExpertReview;
}

export interface AuditHealthStatus {
  checked: boolean;
  geminiConfigured: boolean;
  model: string;
  serverReachable: boolean;
  message?: string;
}

export type AppView = 'dashboard' | 'case-form' | 'report' | 'methodology' | 'architecture';

export type ValidationErrors = Partial<Record<keyof ClinicalCaseInput, string>>;
