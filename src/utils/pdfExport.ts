import { jsPDF } from 'jspdf';
import type { CaseRecord } from '../types/clinical';

const NAVY: [number, number, number] = [11, 31, 58];
const TEAL: [number, number, number] = [15, 118, 110];
const SLATE: [number, number, number] = [51, 65, 85];
const MUTED: [number, number, number] = [100, 116, 139];
const RULE: [number, number, number] = [226, 232, 240];

function modeLabelText(mode: CaseRecord['report']['mode']): string {
  if (mode === 'live-gemini') return 'Live Gemini Analysis';
  if (mode === 'illustrative-preview') return 'Sample Preview (Non-AI)';
  return 'Local Structural Analysis';
}

export function exportCaseReportToPdf(record: CaseRecord): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const addFooter = () => {
    doc.setDrawColor(...RULE);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 40, pageWidth - margin, pageHeight - 40);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(
      'CLINICLENS AI — Educational research prototype. Not clinically validated or for patient care.',
      margin,
      pageHeight - 26
    );
    const pageNum = doc.getNumberOfPages();
    doc.text(`Page ${pageNum}`, pageWidth - margin, pageHeight - 26, { align: 'right' });
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 58) {
      addFooter();
      doc.addPage();
      y = margin;
    }
  };

  const addWrappedText = (
    text: string,
    fontSize: number,
    color: [number, number, number],
    style: 'normal' | 'bold' = 'normal',
    indent = 0,
    gapAfter = 5
  ) => {
    if (!text) return;
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    const lineHeight = fontSize * 1.4;
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin + indent, y);
      y += lineHeight;
    }
    y += gapAfter;
  };

  const addSectionHeading = (code: string, title: string) => {
    ensureSpace(34);
    y += 9;
    doc.setDrawColor(...RULE);
    doc.setLineWidth(0.75);
    doc.line(margin, y, pageWidth - margin, y);
    y += 15;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...NAVY);
    doc.text(`${code}  ${title}`, margin, y);
    y += 13;
  };

  // Header Banner
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16.5);
  doc.setTextColor(255, 255, 255);
  doc.text('CLINICLENS AI', margin, 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(204, 251, 241);
  doc.text('Educational Diagnostic Reasoning Research Report', margin, 51);
  doc.text(`Mode: ${modeLabelText(record.report.mode)}`, pageWidth - margin, 34, { align: 'right' });
  doc.text(
    `Timestamp: ${new Date(record.report.generatedAt).toISOString().replace('T', ' ').slice(0, 19)} UTC`,
    pageWidth - margin,
    50,
    { align: 'right' }
  );
  doc.text(`Model: ${record.report.modelTarget}`, pageWidth - margin, 65, { align: 'right' });

  y = 112;

  // Title & Metadata
  addWrappedText(record.title, 14.5, NAVY, 'bold', 0, 3);
  addWrappedText(
    `Patient: ${record.input.patientAge} y/o ${record.input.patientSex}   |   Completeness: ${record.report.documentationCompleteness}%   |   Differentials listed: ${record.report.differentialCount}`,
    8.5,
    MUTED,
    'normal',
    0,
    8
  );

  // Notice Banner
  doc.setFillColor(240, 253, 250);
  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.5);
  const noticeLines = doc.splitTextToSize(record.report.disclaimerNote, maxWidth - 18) as string[];
  const noticeH = noticeLines.length * 11.5 + 14;
  doc.rect(margin, y, maxWidth, noticeH, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(17, 94, 89);
  doc.text(noticeLines, margin + 9, y + 13);
  y += noticeH + 10;

  // Case Information
  addSectionHeading('A.', 'Case Information');
  addWrappedText(`Presenting Complaint: ${record.input.presentingComplaint}`, 8.8, SLATE, 'normal', 0, 3);
  addWrappedText(`History of Presenting Illness: ${record.input.historyOfPresentingIllness}`, 8.8, SLATE, 'normal', 0, 3);
  addWrappedText(`Past Medical History: ${record.input.pastMedicalHistory || 'Not provided'}`, 8.8, SLATE, 'normal', 0, 3);
  addWrappedText(`Physical Examination: ${record.input.physicalExamination}`, 8.8, SLATE, 'normal', 0, 3);
  addWrappedText(`Investigations: ${record.input.investigationResults || 'None recorded / pending'}`, 8.8, SLATE, 'normal', 0, 4);

  // Student Diagnostic Formulation
  addSectionHeading('B.', 'Student Diagnostic Formulation');
  addWrappedText(`Proposed Diagnosis: ${record.input.proposedDiagnosis}`, 9, NAVY, 'bold', 0, 2);
  addWrappedText(`Differential Diagnoses: ${record.input.differentialDiagnoses}`, 8.8, SLATE, 'normal', 0, 2);
  addWrappedText(`Self-Reported Confidence: ${record.input.confidenceLevel}%`, 8.8, TEAL, 'bold', 0, 2);
  addWrappedText(`Reasoning & Explanation: ${record.input.reasoningExplanation}`, 8.8, SLATE, 'normal', 0, 4);

  // Reasoning Assessment & Diagnostic Coverage
  addSectionHeading('01.', 'Diagnostic Reasoning Assessment & Coverage');
  addWrappedText(record.report.reasoningAssessment.summary, 9, SLATE, 'normal', 0, 4);
  if (record.report.diagnosticCoverage) {
    const scoreTxt =
      record.report.diagnosticCoverage.score !== null
        ? `${record.report.diagnosticCoverage.score}/100 (non-validated educational breadth estimate)`
        : 'Not scored in this mode';
    addWrappedText(`Diagnostic Coverage: ${scoreTxt}`, 8.8, TEAL, 'bold', 0, 2);
    addWrappedText(record.report.diagnosticCoverage.summary, 8.8, SLATE, 'normal', 8, 3);
    if (record.report.diagnosticCoverage.broadCategoriesCovered.length > 0) {
      addWrappedText(
        `Covered categories: ${record.report.diagnosticCoverage.broadCategoriesCovered.join(', ')}`,
        8.5,
        SLATE,
        'normal',
        8,
        2
      );
    }
    if (record.report.diagnosticCoverage.categoriesMissed.length > 0) {
      addWrappedText(
        `Missed categories: ${record.report.diagnosticCoverage.categoriesMissed.join(', ')}`,
        8.5,
        SLATE,
        'normal',
        8,
        3
      );
    }
  }
  if (record.report.reasoningAssessment.strengths.length > 0) {
    addWrappedText('Strengths:', 8.8, NAVY, 'bold', 0, 2);
    record.report.reasoningAssessment.strengths.forEach((s) =>
      addWrappedText(`- ${s}`, 8.6, SLATE, 'normal', 8, 1.5)
    );
  }
  if (record.report.reasoningAssessment.gaps.length > 0) {
    y += 3;
    addWrappedText('Potential Reasoning Gaps:', 8.8, NAVY, 'bold', 0, 2);
    record.report.reasoningAssessment.gaps.forEach((g) =>
      addWrappedText(`- ${g}`, 8.6, SLATE, 'normal', 8, 1.5)
    );
  }

  // Potential Cognitive Biases (Premature Closure & Anchoring)
  addSectionHeading('02.', 'Potential Cognitive Biases (Cautious Assessment)');
  addWrappedText(
    `Potential Premature Diagnostic Closure: ${record.report.prematureClosure.riskLevel}`,
    9,
    TEAL,
    'bold',
    0,
    2
  );
  addWrappedText(record.report.prematureClosure.explanation, 8.8, SLATE, 'normal', 0, 3);
  record.report.prematureClosure.biasPatterns.forEach((b) =>
    addWrappedText(`- ${b}`, 8.5, SLATE, 'normal', 8, 1.5)
  );
  if (record.report.anchoringBias) {
    y += 5;
    addWrappedText(
      `Potential Anchoring Bias: ${record.report.anchoringBias.riskLevel}`,
      9,
      TEAL,
      'bold',
      0,
      2
    );
    addWrappedText(record.report.anchoringBias.explanation, 8.8, SLATE, 'normal', 0, 3);
    record.report.anchoringBias.patterns.forEach((p) =>
      addWrappedText(`- ${p}`, 8.5, SLATE, 'normal', 8, 1.5)
    );
  }

  // Overlooked Findings
  addSectionHeading('03.', 'Overlooked Clinical Clues');
  record.report.overlookedClues.forEach((clue) => {
    const label = clue.severity ? `${clue.title} (${clue.severity})` : clue.title;
    addWrappedText(label, 9, NAVY, 'bold', 0, 1.5);
    addWrappedText(clue.detail, 8.6, SLATE, 'normal', 8, 4);
  });

  // Differential Diagnosis Assessment
  addSectionHeading('04.', 'Missing Differential Diagnoses');
  if (record.report.missingDifferentials.length === 0) {
    addWrappedText('No case-specific missing differentials generated in this mode.', 8.6, MUTED, 'normal', 0, 3);
  } else {
    record.report.missingDifferentials.forEach((diff) => {
      addWrappedText(`${diff.diagnosis}  [${diff.priority}]`, 9, NAVY, 'bold', 0, 1.5);
      addWrappedText(diff.rationale, 8.6, SLATE, 'normal', 8, 4);
    });
  }

  // Red Flags
  addSectionHeading('05.', 'Red-Flag Recognition (Educational Discussion)');
  if (record.report.redFlagRecognition) {
    addWrappedText(
      `Recognition status: ${record.report.redFlagRecognition.status}`,
      8.8,
      TEAL,
      'bold',
      0,
      2
    );
    addWrappedText(record.report.redFlagRecognition.summary, 8.6, SLATE, 'normal', 0, 4);
  }
  record.report.potentialRedFlags.forEach((rf) => {
    const rec = rf.recognizedByStudent ? ` | ${rf.recognizedByStudent}` : '';
    addWrappedText(`${rf.finding}  [${rf.urgency}${rec}]`, 8.8, NAVY, 'bold', 0, 1.5);
    addWrappedText(rf.educationalNote, 8.5, SLATE, 'normal', 8, 4);
  });

  // Missing Information & Evidence
  addSectionHeading('06.', 'Missing Information & Evidence Balance');
  record.report.missingInformation.forEach((item) => {
    addWrappedText(item.title, 8.8, NAVY, 'bold', 0, 1.5);
    addWrappedText(item.detail, 8.5, SLATE, 'normal', 8, 3);
  });
  y += 3;
  addWrappedText("Evidence Supporting Student's Diagnosis:", 8.8, NAVY, 'bold', 0, 2);
  record.report.supportingEvidence.forEach((item) =>
    addWrappedText(`+ ${item}`, 8.5, SLATE, 'normal', 8, 1.5)
  );
  y += 3;
  addWrappedText("Evidence Against Student's Diagnosis:", 8.8, NAVY, 'bold', 0, 2);
  record.report.contradictingEvidence.forEach((item) =>
    addWrappedText(`- ${item}`, 8.5, SLATE, 'normal', 8, 1.5)
  );

  // Structured Issues (6-Part Evidence/Uncertainty Framework)
  if (record.report.identifiedIssues && record.report.identifiedIssues.length > 0) {
    addSectionHeading('07.', 'Detailed Issue-Level Evidence & Uncertainty Breakdown');
    record.report.identifiedIssues.forEach((issue, idx) => {
      ensureSpace(70);
      addWrappedText(`${idx + 1}. ${issue.title}  (${issue.dimension})`, 9, NAVY, 'bold', 0, 2);
      addWrappedText(`Student statement: ${issue.relevantStudentStatement}`, 8.2, SLATE, 'normal', 8, 1.5);
      addWrappedText(`Clinical evidence: ${issue.supportingClinicalEvidence}`, 8.2, SLATE, 'normal', 8, 1.5);
      addWrappedText(`Potential gap: ${issue.explanation}`, 8.2, SLATE, 'normal', 8, 1.5);
      addWrappedText(`Alternative interpretation: ${issue.alternativeInterpretation}`, 8.2, SLATE, 'normal', 8, 1.5);
      addWrappedText(`Reflective question: ${issue.challengeQuestion}`, 8.2, TEAL, 'bold', 8, 1.5);
      addWrappedText(`Uncertainty note: ${issue.uncertaintyStatement}`, 8.0, MUTED, 'normal', 8, 5);
    });
  }

  // Confidence Calibration
  addSectionHeading('08.', 'Confidence Calibration');
  addWrappedText(
    `Stated Confidence: ${record.report.confidenceCalibration.statedConfidence}%   |   ${record.report.confidenceCalibration.estimatedAlignment}`,
    9,
    TEAL,
    'bold',
    0,
    2
  );
  addWrappedText(record.report.confidenceCalibration.summary, 8.8, SLATE, 'normal', 0, 3);
  record.report.confidenceCalibration.considerations.forEach((c) =>
    addWrappedText(`- ${c}`, 8.5, SLATE, 'normal', 8, 1.5)
  );

  // Learning Points & Challenge Questions
  addSectionHeading('09.', 'Suggested Learning Points & Reflective Questions');
  record.report.learningPoints.forEach((lp) => {
    addWrappedText(lp.title, 8.8, NAVY, 'bold', 0, 1.5);
    addWrappedText(lp.detail, 8.5, SLATE, 'normal', 8, 3);
  });
  y += 4;
  record.report.challengeQuestions.forEach((q, idx) => {
    addWrappedText(`${idx + 1}. ${q.prompt}`, 8.8, NAVY, 'bold', 0, 1.5);
    addWrappedText(`Focus: ${q.focusArea} — ${q.hint}`, 8.2, MUTED, 'normal', 8, 4);
  });

  // Human Expert Paired Assessment (if logged)
  if (record.expertReview) {
    addSectionHeading('10.', 'Paired Human Expert Assessment');
    addWrappedText(
      `Reviewer: ${record.expertReview.reviewerName} (${record.expertReview.reviewerRole})  |  Reviewed: ${new Date(record.expertReview.reviewedAt).toLocaleDateString('en-US')}`,
      8.6,
      NAVY,
      'bold',
      0,
      2
    );
    addWrappedText(
      `Premature closure: ${record.expertReview.prematureClosureRating}  |  Anchoring bias: ${record.expertReview.anchoringBiasRating}  |  Differential coverage: ${record.expertReview.differentialCoverageRating}  |  Red-flag recognition: ${record.expertReview.redFlagRecognition}`,
      8.4,
      TEAL,
      'normal',
      0,
      2
    );
    if (record.expertReview.overallNotes) {
      addWrappedText(`Notes: ${record.expertReview.overallNotes}`, 8.5, SLATE, 'normal', 0, 4);
    }
  }

  addFooter();

  const safeSlug = record.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40);
  doc.save(`cliniclens-research-report-${safeSlug || 'case'}.pdf`);
}
