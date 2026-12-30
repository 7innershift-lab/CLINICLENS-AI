import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  AUDIT_API_ENDPOINT,
  AUDIT_SCHEMA_VERSION,
  CLINICAL_AUDIT_RESPONSE_SCHEMA,
  CLINICAL_AUDIT_SYSTEM_INSTRUCTION,
  HEALTH_API_ENDPOINT,
  RECOMMENDED_GEMINI_MODEL,
} from './src/services/auditSchema.ts';
import { validateGeminiAuditPayload } from './src/services/auditValidator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MODEL_ID = process.env.GEMINI_MODEL?.trim() || RECOMMENDED_GEMINI_MODEL;

// Shared server-side Gemini client (API key remains strictly on the server)
function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Lightweight per-IP sliding-window burst limiter (20 audits / 60s)
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, prev);
    return false;
  }
  prev.push(now);
  rateBuckets.set(ip, prev);
  if (rateBuckets.size > 500) {
    for (const [key, list] of rateBuckets.entries()) {
      if (list.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        rateBuckets.delete(key);
      }
    }
  }
  return true;
}

interface SanitizedCaseInput {
  caseTitle: string;
  patientAge: string;
  patientSex: string;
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

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function validateAndSanitizeInput(raw: unknown): {
  ok: true;
  input: SanitizedCaseInput;
} | {
  ok: false;
  error: string;
} {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, error: 'Request body must include a clinical case input object.' };
  }
  const obj = raw as Record<string, unknown>;

  const patientAge = cleanText(obj.patientAge, 10);
  const ageNum = Number(patientAge);
  if (!patientAge || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
    return { ok: false, error: 'Patient age must be a valid number between 0 and 120.' };
  }

  const patientSex = cleanText(obj.patientSex, 40);
  if (!patientSex) {
    return { ok: false, error: 'Patient sex is required.' };
  }

  const presentingComplaint = cleanText(obj.presentingComplaint, 1500);
  if (presentingComplaint.length < 10) {
    return { ok: false, error: 'Presenting complaint must be at least 10 characters.' };
  }

  const historyOfPresentingIllness = cleanText(obj.historyOfPresentingIllness, 5000);
  if (historyOfPresentingIllness.length < 25) {
    return { ok: false, error: 'History of presenting illness must be at least 25 characters.' };
  }

  const physicalExamination = cleanText(obj.physicalExamination, 4000);
  if (physicalExamination.length < 15) {
    return { ok: false, error: 'Physical examination findings must be at least 15 characters.' };
  }

  const proposedDiagnosis = cleanText(obj.proposedDiagnosis, 400);
  if (proposedDiagnosis.length < 3) {
    return { ok: false, error: 'Proposed diagnosis is required.' };
  }

  const differentialDiagnoses = cleanText(obj.differentialDiagnoses, 2000);
  if (differentialDiagnoses.length < 3) {
    return { ok: false, error: 'At least one differential diagnosis is required.' };
  }

  const reasoningExplanation = cleanText(obj.reasoningExplanation, 4000);
  if (reasoningExplanation.length < 20) {
    return { ok: false, error: 'Reasoning explanation must be at least 20 characters.' };
  }

  const confRaw = Number(obj.confidenceLevel);
  if (Number.isNaN(confRaw) || confRaw < 0 || confRaw > 100) {
    return { ok: false, error: 'Confidence level must be a number between 0 and 100.' };
  }

  return {
    ok: true,
    input: {
      caseTitle: cleanText(obj.caseTitle, 200),
      patientAge,
      patientSex,
      presentingComplaint,
      historyOfPresentingIllness,
      pastMedicalHistory: cleanText(obj.pastMedicalHistory, 3000),
      physicalExamination,
      investigationResults: cleanText(obj.investigationResults, 4000),
      proposedDiagnosis,
      differentialDiagnoses,
      reasoningExplanation,
      confidenceLevel: Math.round(confRaw),
    },
  };
}

function computeCompleteness(input: SanitizedCaseInput): number {
  const checks: Array<[string, number]> = [
    [input.patientAge, 6],
    [input.patientSex, 6],
    [input.presentingComplaint, 12],
    [input.historyOfPresentingIllness, 16],
    [input.pastMedicalHistory, 10],
    [input.physicalExamination, 14],
    [input.investigationResults, 12],
    [input.proposedDiagnosis, 8],
    [input.differentialDiagnoses, 8],
    [input.reasoningExplanation, 8],
  ];
  let score = 0;
  for (const [str, weight] of checks) {
    if (str.length >= 25) score += weight;
    else if (str.length > 0) score += Math.round(weight * 0.65);
  }
  return Math.min(100, score);
}

function countDiffs(raw: string): number {
  return raw
    .split(/[\n,;]+/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 1).length;
}

function formatCasePrompt(input: SanitizedCaseInput): string {
  return [
    'Evaluate the following de-identified educational clinical case and student diagnostic formulation.',
    '',
    `Patient Age: ${input.patientAge}`,
    `Patient Sex: ${input.patientSex}`,
    `Presenting Complaint: ${input.presentingComplaint}`,
    `History of Presenting Illness: ${input.historyOfPresentingIllness}`,
    `Relevant Past Medical History: ${input.pastMedicalHistory || 'Not provided'}`,
    `Physical Examination Findings: ${input.physicalExamination}`,
    `Investigation Results: ${input.investigationResults || 'None recorded / pending'}`,
    '',
    '--- Student Formulation ---',
    `Proposed Diagnosis: ${input.proposedDiagnosis}`,
    `Differential Diagnoses: ${input.differentialDiagnoses}`,
    `Student Reasoning & Explanation: ${input.reasoningExplanation}`,
    `Self-Reported Confidence Level: ${input.confidenceLevel}%`,
    '',
    'Return strictly valid JSON conforming to the schema. Ensure every entry in identifiedIssues includes all six required fields and uses cautious non-labeling language (e.g., "potential", "pattern consistent with").',
  ].join('\n');
}

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function classifyGeminiError(err: unknown): {
  status: number;
  code: string;
  message: string;
} {
  const anyErr = err as { status?: number; code?: string | number; message?: string };
  const msg = typeof anyErr?.message === 'string' ? anyErr.message : '';
  const status = typeof anyErr?.status === 'number' ? anyErr.status : 0;

  if (status === 403 || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID') || (status === 400 && msg.toLowerCase().includes('api key'))) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'The server Gemini API key is invalid or unauthorized. Verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota')) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message: 'Gemini API rate limit or quota was reached. Wait briefly and retry, or check billing limits in Settings > Secrets.',
    };
  }
  if (status === 404 || msg.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: `Configured Gemini model "${MODEL_ID}" was not found. Verify the model name configuration.`,
    };
  }
  if (msg.toLowerCase().includes('abort') || msg.toLowerCase().includes('timeout')) {
    return {
      status: 504,
      code: 'TIMEOUT',
      message: 'The Gemini analysis request timed out. Please retry.',
    };
  }
  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: 'The Gemini API could not complete this reasoning analysis. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get(HEALTH_API_ENDPOINT, (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      model: MODEL_ID,
      schemaVersion: AUDIT_SCHEMA_VERSION,
    });
  });

  app.post(AUDIT_API_ENDPOINT, async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many analysis requests from this session. Please wait a moment and retry.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable Live Gemini Analysis.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const validated = validateAndSanitizeInput((req.body as { input?: unknown } | undefined)?.input);
    if (!validated.ok) {
      res.status(400).json({
        error: validated.error,
        code: 'INVALID_INPUT',
      });
      return;
    }

    const caseInput = validated.input;
    const prompt = formatCasePrompt(caseInput);

    let interaction: Awaited<ReturnType<typeof ai.interactions.create>> | null = null;
    let lastError: unknown = null;

    // Retry once on transient 5xx / network failure (never retry 4xx)
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        interaction = await ai.interactions.create({
          model: MODEL_ID,
          input: prompt,
          system_instruction: CLINICAL_AUDIT_SYSTEM_INSTRUCTION,
          store: false,
          generation_config: {
            thinking_level: 'medium',
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: CLINICAL_AUDIT_RESPONSE_SCHEMA,
          },
        });
        lastError = null;
        break;
      } catch (err) {
        lastError = err;
        const anyErr = err as { status?: number };
        const status = typeof anyErr?.status === 'number' ? anyErr.status : 0;
        if (status >= 400 && status < 500) {
          break;
        }
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 650));
        }
      }
    }

    if (lastError || !interaction) {
      const classified = classifyGeminiError(lastError);
      res.status(classified.status).json({
        error: classified.message,
        code: classified.code,
      });
      return;
    }

    const rawOutput = interaction.output_text;
    if (!rawOutput || rawOutput.trim().length === 0) {
      res.status(502).json({
        error: 'Gemini returned an empty response. No fabricated results were generated; please try again.',
        code: 'EMPTY_RESPONSE',
      });
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(extractJsonText(rawOutput));
    } catch {
      res.status(502).json({
        error: 'Gemini returned text that could not be parsed as valid JSON. Please retry the analysis.',
        code: 'INVALID_JSON',
      });
      return;
    }

    const schemaCheck = validateGeminiAuditPayload(parsed);
    if (!schemaCheck.valid) {
      res.status(502).json({
        error: 'Gemini response did not match the required structured assessment schema.',
        code: 'INVALID_SCHEMA',
        details: schemaCheck.errors.slice(0, 8),
      });
      return;
    }

    const payload = parsed as Record<string, unknown>;
    const redFlags = Array.isArray(payload.potentialRedFlags) ? payload.potentialRedFlags : [];

    // Ensure statedConfidence faithfully reflects the student's actual submitted value
    const calibration = payload.confidenceCalibration as Record<string, unknown>;
    calibration.statedConfidence = caseInput.confidenceLevel;

    const report = {
      ...payload,
      id: `report-gemini-${Date.now()}`,
      mode: 'live-gemini',
      generatedAt: new Date().toISOString(),
      modelTarget: MODEL_ID,
      schemaVersion: AUDIT_SCHEMA_VERSION,
      disclaimerNote:
        'Generated by Live Gemini Analysis for educational diagnostic reasoning reflection. AI output may contain errors or omissions, is not clinically validated, and must not guide patient care.',
      documentationCompleteness: computeCompleteness(caseInput),
      differentialCount: countDiffs(caseInput.differentialDiagnoses),
      redFlagCount: redFlags.length,
    };

    res.json(report);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CLINICLENS AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CLINICLENS AI server:', err);
  process.exit(1);
});
