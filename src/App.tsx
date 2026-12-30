import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AnalysisLoadingOverlay } from './components/AnalysisLoadingOverlay';
import { AnalysisReportView } from './components/AnalysisReportView';
import { AppShell } from './components/AppShell';
import { CaseAnalysisForm } from './components/CaseAnalysisForm';
import { DashboardView } from './components/DashboardView';
import { IntegrationArchitectureView } from './components/IntegrationArchitectureView';
import { MethodologyView } from './components/MethodologyView';
import { SAMPLE_CLINICAL_CASE } from './data/sampleCase';
import { RECOMMENDED_GEMINI_MODEL } from './services/auditSchema';
import {
  AuditApiError,
  buildLocalStructuralReport,
  buildSamplePreviewReport,
  checkAuditApiHealth,
  runLiveGeminiAudit,
} from './services/auditService';
import type {
  AppView,
  AuditHealthStatus,
  AuditMode,
  AuditReport,
  CaseRecord,
  ClinicalCaseInput,
  HumanExpertReview,
} from './types/clinical';
import { loadSavedCases, resetToSampleCases, saveCases } from './utils/storage';

const BLANK_INPUT: ClinicalCaseInput = {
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

export default function App() {
  const [cases, setCases] = useState<CaseRecord[]>(() => loadSavedCases());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [draftInput, setDraftInput] = useState<ClinicalCaseInput>(BLANK_INPUT);
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [activeReportId, setActiveReportId] = useState<string | null>(() => {
    const initial = loadSavedCases();
    return initial.length > 0 ? initial[0].id : null;
  });
  const [loadingMode, setLoadingMode] = useState<AuditMode | null>(null);
  const [analysisError, setAnalysisError] = useState<{
    message: string;
    details?: string[];
  } | null>(null);
  const [formSessionKey, setFormSessionKey] = useState(0);
  const [apiHealth, setApiHealth] = useState<AuditHealthStatus>({
    checked: false,
    geminiConfigured: false,
    model: RECOMMENDED_GEMINI_MODEL,
    serverReachable: false,
  });

  const refreshHealth = useCallback(async () => {
    const status = await checkAuditApiHealth();
    setApiHealth(status);
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    saveCases(cases);
  }, [cases]);

  const activeReportRecord =
    cases.find((c) => c.id === activeReportId) || (cases.length > 0 ? cases[0] : null);

  const handleStartNewCase = () => {
    setEditingCaseId(null);
    setDraftInput(BLANK_INPUT);
    setFormSessionKey((k) => k + 1);
    setAnalysisError(null);
    setActiveView('case-form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSampleCase = () => {
    setEditingCaseId(null);
    setDraftInput(SAMPLE_CLINICAL_CASE);
    setFormSessionKey((k) => k + 1);
    setAnalysisError(null);
    setActiveView('case-form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReport = (record: CaseRecord) => {
    setActiveReportId(record.id);
    setAnalysisError(null);
    setActiveView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditCase = (record: CaseRecord) => {
    setEditingCaseId(record.id);
    setDraftInput(record.input);
    setFormSessionKey((k) => k + 1);
    setAnalysisError(null);
    setActiveView('case-form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCase = (id: string) => {
    setCases((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeReportId === id) {
        setActiveReportId(next[0]?.id ?? null);
        if (activeView === 'report' && next.length === 0) {
          setActiveView('dashboard');
        }
      }
      return next;
    });
  };

  const handleResetSamples = () => {
    const restored = resetToSampleCases();
    setCases(restored);
    setActiveReportId(restored[0]?.id ?? null);
  };

  const handleSaveExpertReview = (caseId: string, review: HumanExpertReview) => {
    setCases((prev) =>
      prev.map((item) =>
        item.id === caseId
          ? { ...item, expertReview: review, updatedAt: new Date().toISOString() }
          : item
      )
    );
  };

  const handleClearExpertReview = (caseId: string) => {
    setCases((prev) =>
      prev.map((item) =>
        item.id === caseId
          ? { ...item, expertReview: undefined, updatedAt: new Date().toISOString() }
          : item
      )
    );
  };

  const handleSubmitAnalysis = async (input: ClinicalCaseInput, mode: AuditMode) => {
    setLoadingMode(mode);
    setAnalysisError(null);
    try {
      let report: AuditReport;
      if (mode === 'live-gemini') {
        report = await runLiveGeminiAudit(input);
      } else if (mode === 'illustrative-preview') {
        await new Promise((resolve) => setTimeout(resolve, 450));
        report = buildSamplePreviewReport(input);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 500));
        report = buildLocalStructuralReport(input);
      }

      const now = new Date().toISOString();
      const computedTitle =
        input.caseTitle?.trim() ||
        (input.presentingComplaint.trim().length > 52
          ? `${input.presentingComplaint.trim().slice(0, 52)}...`
          : input.presentingComplaint.trim());

      const existing = editingCaseId ? cases.find((c) => c.id === editingCaseId) : undefined;
      const newRecord: CaseRecord = {
        id: editingCaseId || `case-${Date.now()}`,
        title: computedTitle,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        isSample: mode === 'illustrative-preview',
        input,
        report,
        expertReview: existing?.expertReview,
      };

      setCases((prev) => {
        if (editingCaseId) {
          return prev.map((item) => (item.id === editingCaseId ? newRecord : item));
        }
        return [newRecord, ...prev];
      });
      setActiveReportId(newRecord.id);
      setEditingCaseId(null);
      setActiveView('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      // Never fabricate AI results when the API fails — report clearly and keep user's form intact.
      if (err instanceof AuditApiError) {
        setAnalysisError({
          message: err.message,
          details: err.details,
        });
      } else {
        setAnalysisError({
          message:
            err instanceof Error
              ? err.message
              : 'Live Gemini analysis could not be completed. Please try again.',
        });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoadingMode(null);
    }
  };

  const breadcrumbTitle =
    activeView === 'case-form'
      ? editingCaseId
        ? 'Edit Clinical Case'
        : 'New Clinical Case'
      : activeView === 'report'
        ? activeReportRecord?.title
        : undefined;

  return (
    <>
      <AppShell
        activeView={activeView}
        onNavigate={(view) => {
          setAnalysisError(null);
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onStartNewCase={handleStartNewCase}
        onLoadSampleCase={handleLoadSampleCase}
        breadcrumbTitle={breadcrumbTitle}
        hasActiveReport={Boolean(activeReportRecord)}
        savedCount={cases.length}
      >
        {analysisError && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 flex items-start gap-3"
          >
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            <div className="space-y-1.5 min-w-0">
              <p className="font-semibold">Analysis Error — No AI results were fabricated</p>
              <p className="leading-relaxed">{analysisError.message}</p>
              {analysisError.details && analysisError.details.length > 0 && (
                <ul className="text-xs text-red-800 space-y-0.5 pt-1">
                  {analysisError.details.map((d) => (
                    <li key={d}>· {d}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            cases={cases}
            apiHealth={apiHealth}
            onStartNewCase={handleStartNewCase}
            onLoadSampleCase={handleLoadSampleCase}
            onOpenReport={handleOpenReport}
            onEditCase={handleEditCase}
            onDeleteCase={handleDeleteCase}
            onResetSamples={handleResetSamples}
            onOpenMethodology={() => {
              setActiveView('methodology');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'case-form' && (
          <CaseAnalysisForm
            key={formSessionKey}
            initialInput={draftInput}
            isEditing={Boolean(editingCaseId)}
            apiHealth={apiHealth}
            onSubmit={handleSubmitAnalysis}
            onCancel={() => {
              setAnalysisError(null);
              setActiveView('dashboard');
            }}
          />
        )}

        {activeView === 'report' && activeReportRecord && (
          <AnalysisReportView
            record={activeReportRecord}
            onEditAndReanalyze={handleEditCase}
            onBackToDashboard={() => setActiveView('dashboard')}
            onSaveExpertReview={handleSaveExpertReview}
            onClearExpertReview={handleClearExpertReview}
          />
        )}

        {activeView === 'methodology' && (
          <MethodologyView
            onStartNewCase={handleStartNewCase}
            onOpenBlueprint={() => {
              setActiveView('architecture');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'architecture' && (
          <IntegrationArchitectureView
            apiHealth={apiHealth}
            onRefreshHealth={refreshHealth}
            onStartNewCase={handleStartNewCase}
            onLoadSampleCase={handleLoadSampleCase}
          />
        )}
      </AppShell>

      {loadingMode && <AnalysisLoadingOverlay mode={loadingMode} />}
    </>
  );
}
