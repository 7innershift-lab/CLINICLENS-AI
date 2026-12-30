import React from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import {
  AUDIT_API_ENDPOINT,
  AUDIT_SCHEMA_VERSION,
  CLINICAL_AUDIT_RESPONSE_SCHEMA,
  RECOMMENDED_GEMINI_MODEL,
} from '../services/auditSchema';
import type { AuditHealthStatus } from '../types/clinical';
import { DisclaimerBanner } from './DisclaimerBanner';

interface IntegrationArchitectureViewProps {
  apiHealth: AuditHealthStatus;
  onRefreshHealth: () => void;
  onStartNewCase: () => void;
  onLoadSampleCase: () => void;
}

const SECTION_KEYS = Object.keys(CLINICAL_AUDIT_RESPONSE_SCHEMA.properties);

export const IntegrationArchitectureView: React.FC<IntegrationArchitectureViewProps> = ({
  apiHealth,
  onRefreshHealth,
  onStartNewCase,
  onLoadSampleCase,
}) => {
  const isReady = apiHealth.serverReachable && apiHealth.geminiConfigured;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-teal-700">
            Server-Side Architecture · Schema v{AUDIT_SCHEMA_VERSION}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-navy-900">
            Gemini API Integration Blueprint
          </h1>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-600">
            Live clinical reasoning analysis runs exclusively on the backend Express route using
            structured JSON output and runtime schema validation. API credentials remain strictly
            in server-side environment variables.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefreshHealth}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Check Status</span>
          </button>
          <button
            type="button"
            onClick={onLoadSampleCase}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Sample Case
          </button>
          <button
            type="button"
            onClick={onStartNewCase}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs sm:text-sm font-medium hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>New Case</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-200 rounded-xl overflow-hidden border border-slate-200">
        <div className="bg-white p-6">
          <p className="text-xs font-medium text-slate-500">Live Gemini Endpoint</p>
          <div className="mt-2 flex items-center gap-2 text-base font-semibold text-navy-900">
            {isReady ? (
              <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            )}
            <span>
              {!apiHealth.checked
                ? 'Checking...'
                : isReady
                  ? 'Server Ready'
                  : apiHealth.serverReachable
                    ? 'Key Not Configured'
                    : 'Server Unreachable'}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            {isReady
              ? 'Server-side GEMINI_API_KEY detected without exposing it to the browser.'
              : apiHealth.message ||
                'Add GEMINI_API_KEY in Settings > Secrets to enable Live Gemini Analysis.'}
          </p>
        </div>

        <div className="bg-white p-6">
          <p className="text-xs font-medium text-slate-500">Backend Route</p>
          <p className="mt-2 font-mono text-sm font-medium text-navy-900">
            POST {AUDIT_API_ENDPOINT}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Validates payload bounds, rate limits bursts, enforces JSON schema, and sets{' '}
            <code className="font-mono text-[11px]">store: false</code>.
          </p>
        </div>

        <div className="bg-white p-6">
          <p className="text-xs font-medium text-slate-500">Configured Model</p>
          <p className="mt-2 font-mono text-sm font-medium text-teal-700">
            {apiHealth.model || RECOMMENDED_GEMINI_MODEL}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            No fabricated results are generated if the model call fails or fails validation.
          </p>
        </div>
      </div>

      {/* Schema & Implementation Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-display text-lg font-semibold text-navy-900">
            Validated Structured Output Schema
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Responses from Gemini are parsed and validated on both server and client against all{' '}
            {SECTION_KEYS.length} required top-level properties.
          </p>

          <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
            {SECTION_KEYS.map((key, idx) => (
              <div
                key={key}
                className="py-2.5 flex items-center justify-between gap-4 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs text-slate-400 tabular-nums w-6">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-xs sm:text-[13px] text-navy-900 truncate">
                    {key}
                  </span>
                </div>
                <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                  {CLINICAL_AUDIT_RESPONSE_SCHEMA.properties[
                    key as keyof typeof CLINICAL_AUDIT_RESPONSE_SCHEMA.properties
                  ]?.type ?? 'object'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy-900">
              Platform Status Breakdown
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Transparent overview of connected versus planned capabilities.
            </p>
          </div>

          <div className="space-y-3 text-sm text-slate-600">
            <div className="pb-3 border-b border-slate-100">
              <p className="font-semibold text-teal-800 text-xs mb-1">Connected Now</p>
              <ul className="space-y-1.5 text-xs sm:text-sm">
                <li>· Server-side Express Gemini API route (`POST /api/audit`)</li>
                <li>· Structured JSON schema &amp; dual server/client validation</li>
                <li>· Clear error reporting with zero fabricated fallback results</li>
                <li>· Research analytics separating real vs. sample cohorts</li>
                <li>· Optional paired human expert review entry &amp; agreement math</li>
                <li>· Complete research PDF export with model provenance</li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-slate-700 text-xs mb-1">Not Yet Implemented</p>
              <ul className="space-y-1.5 text-xs sm:text-sm">
                <li>· Persistent multi-user database &amp; authentication</li>
                <li>· Multi-reviewer blinded IRB study workflow</li>
                <li>· Empirical clinical validation against reference panels</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <DisclaimerBanner compact />
    </div>
  );
};
