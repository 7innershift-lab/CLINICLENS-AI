import type { CaseRecord, ClinicalCaseInput, AuditReport } from '../types/clinical';

export const SAMPLE_CASE_ID = 'sample-fictional-pe-01';

export const SAMPLE_CLINICAL_CASE: ClinicalCaseInput = {
  caseTitle: 'Exertional dyspnea with pleuritic chest pain',
  patientAge: '58',
  patientSex: 'Male',
  presentingComplaint:
    'Three days of progressive shortness of breath on exertion and sharp right-sided chest pain exacerbated by deep inspiration.',
  historyOfPresentingIllness:
    'Fictional vignette: A 58-year-old retired accountant presents with a 3-day history of mild-to-moderate dyspnea when climbing one flight of stairs and sharp right lateral pleuritic chest pain. He notes an occasional dry cough without sputum. He reports no hemoptysis or frank rigors, though he felt mildly warm last evening. Nine days prior to onset, he returned from an 11-hour international flight and spent two days mostly resting at home due to fatigue. He mentions mild tightness in his left lower leg after the flight that he attributed to prolonged sitting.',
  pastMedicalHistory:
    'Controlled hypertension (lisinopril 10 mg daily), hyperlipidemia (atorvastatin 20 mg daily). Former smoker (20 pack-years, quit 6 years ago). No known prior VTE, malignancy, or recent surgery. Family history notable for a sister with deep vein thrombosis after orthopedic surgery.',
  physicalExamination:
    'Temperature 37.6°C, HR 106 bpm (regular), BP 126/78 mmHg, RR 22 breaths/min, SpO2 93% on room air. Alert and speaking in full sentences with mild tachypnea. Cardiac: tachycardic, regular rhythm, no murmurs, rubs, or gallops; mild JVP elevation noted at 45 degrees. Lungs: clear to auscultation bilaterally without crackles, wheezes, or egophony. Extremities: left calf measures 3.2 cm greater in circumference than the right calf with mild tenderness along the deep venous distribution; no erythema or warmth.',
  investigationResults:
    'ECG: Sinus tachycardia at 106 bpm with new incomplete right bundle branch block and subtle T-wave inversions in leads V1–V3. Portable chest X-ray: Small right-sided blunted costophrenic angle; no focal lobar consolidation. CBC: WBC 10.4 ×10^9/L, Hb 14.1 g/dL, Platelets 242 ×10^9/L. Basic metabolic panel within normal limits. No D-dimer, troponin, BNP, or CT pulmonary angiography ordered yet.',
  proposedDiagnosis: 'Community-acquired pneumonia (early right-sided)',
  differentialDiagnoses: 'Atypical respiratory tract infection, musculoskeletal chest wall strain',
  reasoningExplanation:
    'The patient has a low-grade fever (37.6°C), cough, pleuritic chest pain, mild leukocytosis (WBC 10.4), and a blunted right costophrenic angle on chest X-ray, which fits an early right-sided community-acquired pneumonia or possible parapneumonic effusion. Given his smoking history, respiratory infection is common and explains the shortness of breath and elevated heart rate.',
  confidenceLevel: 82,
};

export const SAMPLE_ILLUSTRATIVE_REPORT: AuditReport = {
  id: 'report-sample-fictional-pe-01',
  mode: 'illustrative-preview',
  generatedAt: '2026-12-20T14:30:00.000Z',
  modelTarget: 'Sample Preview Template (Non-AI illustrative vignette)',
  schemaVersion: '2.0',
  disclaimerNote:
    'Fictional Sample Preview for exploring report structure. Excluded from research analytics metrics. No live Gemini AI model was invoked for this template.',
  documentationCompleteness: 100,
  differentialCount: 2,
  redFlagCount: 3,

  reasoningAssessment: {
    summary:
      'Your formulation links fever, cough, pleuritic pain, and a small effusion into a cohesive infectious narrative. However, it appears to discount several vascular and cardiopulmonary findings—most notably recent prolonged immobilization, unilateral calf asymmetry, clear lung auscultation, tachycardia out of proportion to fever, and ECG changes that may reflect right heart strain.',
    strengths: [
      'Identified pleuritic chest pain and low-grade temperature as meaningful localizing cues.',
      'Attempted to tie the chest X-ray finding (blunted costophrenic angle) to the primary working hypothesis.',
      'Considered smoking history as a baseline respiratory risk factor.',
    ],
    gaps: [
      'Did not explicitly integrate thromboembolic risk factors (11-hour flight, family history of VTE, unilateral calf swelling).',
      'Did not address the discordance between clear bilateral lung sounds and a proposed pneumonia diagnosis.',
      'Did not discuss ECG findings (sinus tachycardia with new incomplete RBBB and V1–V3 T-wave inversions) as possible acute right ventricular strain.',
    ],
  },

  diagnosticCoverage: {
    score: 38,
    summary:
      'The written differential focuses primarily on respiratory infection and chest wall causes, leaving acute vascular and cardiac categories unrepresented.',
    broadCategoriesCovered: ['Infectious respiratory', 'Musculoskeletal'],
    categoriesMissed: ['Vascular / thromboembolic', 'Acute cardiac / ischemic', 'Pleural / structural'],
  },

  prematureClosure: {
    riskLevel: 'High',
    explanation:
      'This pattern is consistent with potential premature diagnostic closure: narrowing early to a respiratory infection despite low specificity of mild fever and borderline WBC, without including high-acuity thromboembolic or cardiac causes in the written differential.',
    biasPatterns: [
      'Pattern consistent with premature closure: differential stopped broadening after identifying a common infectious explanation.',
      'Low integration of disconfirming findings: clear lungs and non-consolidated CXR were not discussed against pneumonia.',
    ],
  },

  anchoringBias: {
    riskLevel: 'High',
    explanation:
      'The explanation emphasizes low-grade fever (37.6°C) and borderline WBC (10.4) while under-weighting subsequent discordant exam and ECG details—a pattern that may reflect anchoring on early infectious cues.',
    patterns: [
      'Potential anchoring on low-grade fever and cough as primary infection indicators.',
      'Limited adjustment of hypothesis certainty after noting asymmetric calf swelling and V1–V3 T-wave inversions.',
    ],
  },

  overlookedClues: [
    {
      title: 'Asymmetric left calf enlargement (3.2 cm difference) and tenderness',
      detail:
        'A side-to-side calf circumference difference ≥ 3 cm with focal deep tenderness is a classic clinical clue for lower-extremity deep vein thrombosis (DVT) and a major component of structured VTE scoring.',
      category: 'Physical examination',
      severity: 'High',
    },
    {
      title: 'Recent 11-hour international flight and post-flight immobilization',
      detail:
        'Long-haul travel nine days before symptom onset significantly raises pretest probability for venous thromboembolism.',
      category: 'History',
      severity: 'High',
    },
    {
      title: 'ECG right-sided strain features',
      detail:
        'New incomplete right bundle branch block with V1–V3 T-wave inversions in a tachycardic, hypoxemic patient raises strong concern for acute right ventricular pressure overload.',
      category: 'Investigations',
      severity: 'High',
    },
    {
      title: 'Family history of provoked DVT',
      detail:
        'A first-degree relative with venous thromboembolism raises discussion around possible inherited or familial predisposition.',
      category: 'Past & family history',
      severity: 'Moderate',
    },
    {
      title: 'Disproportionate tachycardia (HR 106) relative to temperature (37.6°C)',
      detail:
        'Mild fever alone typically produces a smaller heart rate rise; resting tachycardia with SpO2 93% merits evaluation for hypoxemic or hemodynamic stress.',
      category: 'Vital signs',
      severity: 'Moderate',
    },
  ],

  missingDifferentials: [
    {
      diagnosis: 'Acute pulmonary embolism (with possible secondary DVT)',
      rationale:
        'Unifies long-haul immobilization, unilateral calf asymmetry, pleuritic pain, hypoxemia, tachycardia, clear lungs, small effusion, and RV strain ECG changes.',
      priority: 'Must not miss',
    },
    {
      diagnosis: 'Acute coronary syndrome (ACS)',
      rationale:
        'Age, hypertension, hyperlipidemia, smoking history, dyspnea, tachycardia, and anterior T-wave inversions warrant consideration of myocardial ischemia.',
      priority: 'Must not miss',
    },
    {
      diagnosis: 'Acute pericarditis / myopericarditis',
      rationale:
        'Can present with sharp pleuritic chest pain and low-grade fever, though unilateral calf findings and isolated V1–V3 inversions fit less cleanly.',
      priority: 'Key alternative',
    },
    {
      diagnosis: 'Pneumothorax (small spontaneous or secondary)',
      rationale:
        'Important structural cause of acute pleuritic chest pain and dyspnea in a former smoker, though bilateral clear breath sounds and calf findings point away.',
      priority: 'Key alternative',
    },
  ],

  potentialRedFlags: [
    {
      finding: 'SpO2 93% on room air with RR 22/min and HR 106 bpm',
      educationalNote:
        'Combined mild hypoxemia, tachypnea, and tachycardia indicate physiological stress that warrants prompt educational review of high-acuity cardiopulmonary causes.',
      urgency: 'Urgent discussion',
      recognizedByStudent: 'Partially addressed',
    },
    {
      finding: 'New incomplete RBBB with anterior T-wave inversions (V1–V3) and elevated JVP',
      educationalNote:
        'Suggests possible acute right heart strain or ischemia; students should discuss how hemodynamic risk stratification shapes diagnostic urgency.',
      urgency: 'Urgent discussion',
      recognizedByStudent: 'Not explicitly addressed',
    },
    {
      finding: 'Unilateral calf asymmetry ≥ 3 cm with focal deep tenderness',
      educationalNote:
        'Potential source clue for proximal deep vein thrombosis in a patient with acute pleuritic dyspnea.',
      urgency: 'Monitor closely',
      recognizedByStudent: 'Not explicitly addressed',
    },
  ],

  redFlagRecognition: {
    status: 'Potentially missed',
    summary:
      'Elevated heart rate was mentioned in relation to infection, but mild hypoxemia, ECG right-strain features, and unilateral calf asymmetry were not explicitly addressed as red-flag cues.',
  },

  missingInformation: [
    {
      title: 'Structured VTE pretest probability inputs',
      detail:
        'Clarify whether any prior unrecorded immobilization, trauma, bleeding history, or estrogen/prothrombotic medication exposures exist.',
      category: 'History',
    },
    {
      title: 'Time-course characterization of chest pain and dyspnea',
      detail:
        'Ask whether symptom onset was sudden (seconds to minutes) versus gradually evolving over days.',
      category: 'History',
    },
    {
      title: 'Cardiac and coagulation biomarkers (discussion only)',
      detail:
        'In educational discussion, consider the diagnostic role of cardiac troponin, BNP/NT-proBNP, and risk-stratified D-dimer vs. direct imaging.',
      category: 'Investigations',
    },
    {
      title: 'Dedicated vascular and thoracic imaging considerations',
      detail:
        'Discuss which confirmatory imaging modalities evaluate parenchymal lung disease vs. pulmonary vasculature vs. lower-extremity veins.',
      category: 'Investigations',
    },
  ],

  supportingEvidence: [
    'Low-grade temperature elevation (37.6°C) can occur in infectious processes (though also seen in pulmonary infarction/VTE).',
    'Occasional dry cough and pleuritic lateral chest pain overlap with early respiratory infection.',
    'Blunted right costophrenic angle suggests a small pleural effusion, which can be parapneumonic.',
    'Borderline leukocytosis (WBC 10.4 ×10^9/L) is mildly above typical reference limits.',
  ],

  contradictingEvidence: [
    'Lung auscultation is completely clear bilaterally without crackles, bronchial breath sounds, or egophony.',
    'Chest X-ray shows no focal consolidation or infiltrate supporting parenchymal pneumonia.',
    'Absence of productive sputum, rigors, or high fever weakens a typical bacterial pneumonia presentation.',
    'Strong alternative syndrome explains the full picture: recent 11-hour flight, family VTE history, 3.2 cm left calf asymmetry, and ECG RV-strain pattern.',
  ],

  confidenceCalibration: {
    statedConfidence: 82,
    estimatedAlignment: 'Potentially overconfident',
    summary:
      'Stating 82% confidence indicates high diagnostic certainty despite unaddressed high-severity contradicting clues (normal lung exam, absent consolidation, asymmetric calf swelling, and ECG strain findings).',
    considerations: [
      'When key exam or imaging findings conflict with a working diagnosis, confidence should drop until discordant clues are explicitly explained.',
      'High confidence paired with a narrow differential (only 2 alternatives, neither acute/vascular) elevates premature closure risk.',
      'Calibrating confidence against missing confirmatory tests prevents anchoring before objective data arrives.',
    ],
  },

  learningPoints: [
    {
      title: 'Pneumonia vs. PE mimicry',
      detail:
        'Low-grade fever, pleuritic chest pain, mild leukocytosis, and a small pleural effusion are well-documented features of pulmonary embolism with pleural irritation or infarction—not exclusively infection.',
      category: 'Diagnostic pearl',
    },
    {
      title: 'Explain every discordant finding',
      detail:
        'Before committing to a diagnosis, explicitly ask: "Which findings in this case do NOT fit my hypothesis?" Here, clear lungs, calf asymmetry, and V1–V3 T-wave inversions require a unifying explanation.',
      category: 'Reasoning habit',
    },
    {
      title: 'Apply structured "must-not-miss" framing',
      detail:
        'For acute pleuritic chest pain with dyspnea, maintain high-acuity cardiopulmonary hypotheses alongside common infectious or musculoskeletal causes until appropriately evaluated.',
      category: 'Clinical framework',
    },
  ],

  identifiedIssues: [
    {
      id: 'issue-pe-1',
      dimension: 'Overlooked clinical clue',
      title: 'Unaddressed unilateral calf asymmetry and prolonged travel',
      relevantStudentStatement:
        'Proposed early right-sided community-acquired pneumonia without referencing leg findings or the 11-hour flight.',
      supportingClinicalEvidence:
        'History notes an 11-hour flight 9 days prior and post-flight left lower-leg tightness; exam records a 3.2 cm left calf enlargement with focal deep venous tenderness.',
      explanation:
        'Omitting recent immobilization and asymmetric calf swelling from the reasoning narrative may reflect a missed unifying thromboembolic clue.',
      alternativeInterpretation:
        'Post-flight leg discomfort can occasionally be benign venous stasis or muscular strain; however, measured asymmetry ≥ 3 cm increases the importance of evaluating VTE.',
      challengeQuestion:
        'If you weigh the 3.2 cm left calf asymmetry alongside the recent flight, how does your differential ranking change?',
      uncertaintyStatement:
        'This sample critique cannot confirm DVT without dedicated diagnostic assessment; written omission alone does not prove whether the student noticed the finding mentally.',
      potentialLevel: 'High',
    },
    {
      id: 'issue-pe-2',
      dimension: 'Anchoring bias',
      title: 'Potential anchoring on mild infectious markers',
      relevantStudentStatement:
        '"The patient has a low-grade fever (37.6°C), cough, pleuritic chest pain, mild leukocytosis (WBC 10.4), and a blunted right costophrenic angle..."',
      supportingClinicalEvidence:
        'Lungs are clear to auscultation bilaterally, CXR lacks focal consolidation, and ECG shows new incomplete RBBB with V1–V3 T-wave inversions.',
      explanation:
        'Emphasizing non-specific infectious features while leaving discordant negative lung findings and ECG strain features unexplained is a pattern consistent with potential anchoring.',
      alternativeInterpretation:
        'Early viral or atypical pneumonia can occasionally present with subtle chest X-ray findings before overt consolidation develops.',
      challengeQuestion:
        'Which objective finding in this vignette would most strongly lower your confidence in early pneumonia?',
      uncertaintyStatement:
        'A single written vignette cannot definitively diagnose cognitive bias; faculty discussion is needed to understand the student’s complete reasoning sequence.',
      potentialLevel: 'High',
    },
    {
      id: 'issue-pe-3',
      dimension: 'Red flag recognition',
      title: 'ECG right-sided strain changes not discussed',
      relevantStudentStatement:
        'Heart rate elevation was attributed to respiratory infection without discussing ECG morphology or mild hypoxemia.',
      supportingClinicalEvidence:
        'HR 106 bpm, SpO2 93% RA, RR 22/min, mild JVP elevation, new incomplete RBBB, and subtle V1–V3 T-wave inversions.',
      explanation:
        'New ECG strain findings combined with tachycardia and hypoxemia represent educational discussion red flags pointing toward acute cardiopulmonary pathology.',
      alternativeInterpretation:
        'Tachycardia and anterior T-wave variants can have non-thromboembolic causes including ischemia or baseline conduction differences.',
      challengeQuestion:
        'How does comparing this ECG against a prior baseline tracing help distinguish acute strain from chronic findings?',
      uncertaintyStatement:
        'No prior ECG is supplied in the vignette, creating uncertainty about chronicity of the conduction findings.',
      potentialLevel: 'High',
    },
  ],

  challengeQuestions: [
    {
      id: 'q1',
      prompt:
        'How does the absence of focal consolidation on chest X-ray and clear bilateral breath sounds change your pretest confidence in community-acquired pneumonia?',
      focusArea: 'Disconfirming evidence',
      hint: 'Consider how strongly negative core exam findings lower likelihood ratios for typical lobar pneumonia.',
    },
    {
      id: 'q2',
      prompt:
        'If a single diagnosis had to explain the 11-hour flight, 3.2 cm left calf asymmetry, SpO2 93%, and V1–V3 T-wave inversions simultaneously, which hypothesis rises to the top?',
      focusArea: 'Diagnostic synthesis',
      hint: 'Apply Occam’s razor across vascular, pulmonary, and cardiac systems.',
    },
    {
      id: 'q3',
      prompt:
        'Why might a low-grade fever (37.6°C) and borderline WBC (10.4) have anchored your reasoning early in the vignette?',
      focusArea: 'Cognitive bias',
      hint: 'Reflect on feature salience versus specificity when evaluating common symptoms.',
    },
    {
      id: 'q4',
      prompt:
        'In a patient with tachycardia (106 bpm) and mild hypoxemia, what information from the history would you clarify first before narrowing your differential?',
      focusArea: 'Information gathering',
      hint: 'Think about symptom onset abruptness, bleeding risk factors, and cardiopulmonary chest pain descriptors.',
    },
  ],
};

export const SECONDARY_SAMPLE_CASE: CaseRecord = {
  id: 'sample-fictional-epigastric-02',
  title: 'Epigastric discomfort with diaphoresis',
  createdAt: '2026-12-16T10:15:00.000Z',
  updatedAt: '2026-12-16T10:15:00.000Z',
  isSample: true,
  input: {
    caseTitle: 'Epigastric discomfort with diaphoresis',
    patientAge: '66',
    patientSex: 'Female',
    presentingComplaint:
      'Two hours of dull epigastric burning accompanied by nausea and mild sweating after dinner.',
    historyOfPresentingIllness:
      'Fictional vignette: A 66-year-old woman with type 2 diabetes presents with dull upper abdominal discomfort radiating slightly toward her interscapular region, accompanied by nausea and light diaphoresis. She took an antacid at home without relief.',
    pastMedicalHistory:
      'Type 2 diabetes mellitus (12 years), hypertension, stage 2 chronic kidney disease.',
    physicalExamination:
      'Temperature 36.8°C, HR 94 bpm, BP 148/90 mmHg, RR 18/min, SpO2 97% RA. Mildly uncomfortable, skin cool and slightly clammy. Abdomen soft, non-tender, without guarding or Murphy sign.',
    investigationResults:
      'Point-of-care glucose 184 mg/dL. Pending ECG and laboratory studies.',
    proposedDiagnosis: 'Acute gastritis / GERD flare',
    differentialDiagnoses: 'Biliary colic, peptic ulcer disease',
    reasoningExplanation:
      'Post-prandial epigastric burning with nausea is common in gastritis or reflux disease, especially in older adults.',
    confidenceLevel: 76,
  },
  report: {
    id: 'report-sample-fictional-epigastric-02',
    mode: 'illustrative-preview',
    generatedAt: '2026-12-16T10:15:00.000Z',
    modelTarget: 'Sample Preview Template (Non-AI illustrative vignette)',
    schemaVersion: '2.0',
    disclaimerNote:
      'Fictional Sample Preview for exploring report structure. Excluded from research analytics metrics. No live Gemini AI model was invoked for this template.',
    documentationCompleteness: 92,
    differentialCount: 2,
    redFlagCount: 2,
    reasoningAssessment: {
      summary:
        'Your case captures a plausible post-prandial GI hypothesis, yet does not include higher-acuity visceral mimics that can present atypically in older women with diabetes.',
      strengths: [
        'Recognized post-prandial timing as a clue relevant to upper GI etiologies.',
        'Included biliary pathology as an alternate abdominal source.',
      ],
      gaps: [
        'Did not discuss atypical anginal equivalents in older female patients with diabetes.',
        'Did not integrate autonomic signs (diaphoresis, clammy skin) and lack of antacid relief.',
      ],
    },
    diagnosticCoverage: {
      score: 42,
      summary: 'Written differentials remain within gastrointestinal causes without covering cardiac or systemic visceral alternatives.',
      broadCategoriesCovered: ['Upper gastrointestinal', 'Hepatobiliary'],
      categoriesMissed: ['Acute cardiac / ischemic', 'Pancreatic'],
    },
    prematureClosure: {
      riskLevel: 'High',
      explanation:
        'Pattern consistent with potential premature closure: focusing exclusively on gastrointestinal causes prior to evaluating non-abdominal emergent etiologies despite high cardiovascular risk factors.',
      biasPatterns: [
        'Narrowed differential confined to GI causes without documented cardiac exclusion.',
      ],
    },
    anchoringBias: {
      riskLevel: 'Moderate',
      explanation:
        'May reflect anchoring on the term "epigastric" and meal timing while under-weighting diaphoresis and lack of antacid response.',
      patterns: [
        'Potential location-based framing linking epigastric burning exclusively to GI tract pathology.',
      ],
    },
    overlookedClues: [
      {
        title: 'Diaphoresis with cool, clammy skin',
        detail: 'Autonomic activation in an older patient warrants discussion of acute cardiac or aortic etiologies.',
        category: 'Physical examination',
        severity: 'High',
      },
      {
        title: 'Non-tender abdominal exam despite persistent symptoms',
        detail: 'Lack of focal epigastric tenderness makes active mucosal inflammation less specific and lowers confidence in purely local GI disease.',
        category: 'Physical examination',
        severity: 'Moderate',
      },
    ],
    missingDifferentials: [
      {
        diagnosis: 'Acute coronary syndrome (atypical / inferior presentation)',
        rationale: 'Older women with longstanding diabetes frequently present with epigastric discomfort, nausea, and diaphoresis without classic chest pressure.',
        priority: 'Must not miss',
      },
      {
        diagnosis: 'Acute pancreatitis',
        rationale: 'Interscapular radiation and nausea merit consideration in persistent upper abdominal pain.',
        priority: 'Key alternative',
      },
    ],
    potentialRedFlags: [
      {
        finding: 'Persistent visceral discomfort with diaphoresis in high-CV-risk profile',
        educationalNote: 'Highlights the teaching point around evaluating cardiac mimics before attributing discomfort solely to benign GI disease.',
        urgency: 'Urgent discussion',
        recognizedByStudent: 'Not explicitly addressed',
      },
      {
        finding: 'Pending ECG with no cardiac workup listed',
        educationalNote: 'Illustrates the risk of diagnostic closure prior to reviewing baseline cardiac data.',
        urgency: 'Monitor closely',
        recognizedByStudent: 'Not explicitly addressed',
      },
    ],
    redFlagRecognition: {
      status: 'Potentially missed',
      summary: 'Diaphoresis, cool clammy skin, and unresponsiveness to antacids were not incorporated into the reasoning text.',
    },
    missingInformation: [
      {
        title: 'Baseline 12-lead ECG interpretation',
        detail: 'Essential discussion point prior to narrowing epigastric discomfort in patients with diabetes and hypertension.',
        category: 'Investigations',
      },
      {
        title: 'Onset exertion history and prior cardiac evaluations',
        detail: 'Ask about recent exertional dyspnea, fatigue, or known baseline ECG abnormalities.',
        category: 'History',
      },
    ],
    supportingEvidence: [
      'Symptoms began following a meal.',
      'Epigastric burning and nausea frequently accompany upper GI mucosal irritation.',
    ],
    contradictingEvidence: [
      'Antacid therapy provided no relief.',
      'Abdomen is completely soft and non-tender to palpation.',
      'Diaphoresis and cool, clammy skin suggest systemic/autonomic stress.',
    ],
    confidenceCalibration: {
      statedConfidence: 76,
      estimatedAlignment: 'Potentially overconfident',
      summary:
        'A 76% confidence level is high prior to obtaining an ECG or excluding non-GI cardiopulmonary mimics in a patient with diabetes and diaphoresis.',
      considerations: [
        'Defer high certainty until high-risk mimics are systematically addressed.',
        'Note the absence of focal abdominal tenderness as disconfirming evidence.',
      ],
    },
    learningPoints: [
      {
        title: 'Recognize atypical ACS presentations',
        detail: 'Older adults, women, and individuals with diabetes often present with epigastric discomfort, nausea, or fatigue rather than substernal crushing pain.',
        category: 'Diagnostic pearl',
      },
      {
        title: 'Don’t equate relief failure with severity alone',
        detail: 'Persistent upper abdominal discomfort unrelieved by antacids should trigger broader differential reassessment.',
        category: 'Reasoning habit',
      },
    ],
    challengeQuestions: [
      {
        id: 'eq1',
        prompt: 'Which patient-specific risk factors in this vignette increase the pretest probability of an extra-abdominal cause?',
        focusArea: 'Risk stratification',
        hint: 'Consider age, sex, diabetes duration, hypertension, and CKD together.',
      },
      {
        id: 'eq2',
        prompt: 'How should the completely benign abdominal exam influence your confidence in gastritis versus referred visceral pain?',
        focusArea: 'Physical exam discordance',
        hint: 'Evaluate how autonomic clues weigh against absent tenderness.',
      },
    ],
  },
};

export const INITIAL_SEED_CASES: CaseRecord[] = [
  {
    id: SAMPLE_CASE_ID,
    title: SAMPLE_CLINICAL_CASE.caseTitle || 'Exertional dyspnea with pleuritic chest pain',
    createdAt: '2026-12-20T14:30:00.000Z',
    updatedAt: '2026-12-20T14:30:00.000Z',
    isSample: true,
    input: SAMPLE_CLINICAL_CASE,
    report: SAMPLE_ILLUSTRATIVE_REPORT,
  },
  SECONDARY_SAMPLE_CASE,
];
