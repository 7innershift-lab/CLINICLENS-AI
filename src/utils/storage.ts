import { INITIAL_SEED_CASES } from '../data/sampleCase';
import type { CaseRecord } from '../types/clinical';

const STORAGE_KEY = 'cliniclens_cases_v1';

export function loadSavedCases(): CaseRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_CASES));
      return INITIAL_SEED_CASES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return INITIAL_SEED_CASES;
    }
    return parsed as CaseRecord[];
  } catch {
    return INITIAL_SEED_CASES;
  }
}

export function saveCases(cases: CaseRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function resetToSampleCases(): CaseRecord[] {
  saveCases(INITIAL_SEED_CASES);
  return INITIAL_SEED_CASES;
}
