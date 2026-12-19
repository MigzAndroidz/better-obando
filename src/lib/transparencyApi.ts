import auditJson from '../data/fallbacks/audit.json';
import budgetJson from '../data/fallbacks/budget.json';
import dpwhJson from '../data/fallbacks/dpwh.json';
import type {
  AuditDossier,
  BudgetFile,
  DpwhFile,
} from './sources/transparency.ts';

export * from './sources/transparency.ts';

export const auditFallback = auditJson as AuditDossier;
export const budgetFallback = budgetJson as BudgetFile;
export const dpwhFallback = dpwhJson as DpwhFile;
