import auditJson from '../data/fallbacks/audit.json';
import budgetJson from '../data/fallbacks/budget.json';
import dpwhJson from '../data/fallbacks/dpwh.json';
import { fetchJson } from './useLiveResource';

export interface AuditYear {
  fy: number;
  revenue: number | null;
  expenses: number | null;
  assets: number | null;
  liabilities: number | null;
  equity: number | null;
  surplus: number | null;
  standard: string | null;
}

export interface AuditFinding {
  category: string;
  amount: number | null;
  text: string;
  page: number | null;
}

export interface AuditOpinion {
  fy: number;
  opinion: string;
  findings: AuditFinding[];
}

export interface AuditDossier {
  snapshotAt: string;
  slug: string;
  url: string;
  sourceFile: string | null;
  sourcePage: number | null;
  inspectedYear: number | null;
  name: string;
  province: string;
  type: string;
  psgc: string;
  incomeClass: string | null;
  population2024: number | null;
  population2020: number | null;
  assetsCagrPct: number | null;
  timeline: AuditYear[];
  opinions: AuditOpinion[];
  findingsTotal: number | null;
}

export interface BudgetAppropriation {
  year: number;
  amount: number;
}

export interface BudgetItem {
  name: string;
  department: string;
  appropriations: BudgetAppropriation[];
}

export interface BudgetFile {
  snapshotAt: string;
  source: string;
  docs: string;
  years: number[];
  currency: string;
  items: BudgetItem[];
}

export interface DpwhProject {
  contractId: string;
  description: string;
  category: string | null;
  status: string | null;
  budget: number | null;
  progress: number | null;
  contractor: string | null;
  latitude: number | null;
  longitude: number | null;
  startDate: string | null;
  completionDate: string | null;
  infraYear: string | null;
  province: string | null;
  region: string | null;
}

export interface DpwhFile {
  snapshotAt: string;
  source: string;
  projects: DpwhProject[];
}

const AUDIT_URL = 'https://audits.bettergov.ph/api/v1/lgus/mun-obando-bulacan';
const BUDGET_URL =
  'https://budget.bettergov.ph/api/v1/gaa/search?q=obando&limit=100';
const DPWH_URL =
  'https://api.dpwh.bettergov.ph/projects?search=obando,%20bulacan&limit=50&page=';

export const auditFallback = auditJson as AuditDossier;
export const budgetFallback = budgetJson as BudgetFile;
export const dpwhFallback = dpwhJson as DpwhFile;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  return value as Record<string, unknown>;
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function clip(value: string): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= 280) return clean;
  return `${clean.slice(0, 277).trimEnd()}…`;
}

function isObandoName(name: string): boolean {
  const low = name.toLowerCase();
  if (!low.includes('obando')) return false;
  if (
    low.includes('lipa') ||
    low.includes('batangas') ||
    low.includes('jose k')
  ) {
    return false;
  }
  return true;
}

export function parseAudit(payload: unknown): AuditDossier {
  const root = asRecord(payload);
  const meta = asRecord(root?.meta);
  const data = asRecord(root?.data);
  const profile = asRecord(data?.profile);
  const rows = data?.timeline_financials;
  if (!meta || !profile || !Array.isArray(rows) || rows.length === 0) {
    throw new Error('Audit dossier was incomplete');
  }

  const timeline: AuditYear[] = rows.map(row => {
    const item = asRecord(row) ?? {};
    return {
      fy: num(item.fy) ?? 0,
      revenue: num(item.revenue),
      expenses: num(item.expenses),
      assets: num(item.assets),
      liabilities: num(item.liabilities),
      equity: num(item.equity),
      surplus: num(item.surplus),
      standard: str(item.std),
    };
  });

  const opinionRows = Array.isArray(data?.audit_opinions)
    ? data.audit_opinions
    : [];
  const opinions: AuditOpinion[] = opinionRows.map(row => {
    const item = asRecord(row) ?? {};
    const findings = Array.isArray(item.findings) ? item.findings : [];
    return {
      fy: num(item.fy) ?? 0,
      opinion: str(item.opinion) ?? 'Unstated',
      findings: findings.map(finding => {
        const f = asRecord(finding) ?? {};
        return {
          category: str(f.cat) ?? 'Finding',
          amount: num(f.amt),
          text: clip(str(f.text) ?? ''),
          page: num(f.pg),
        };
      }),
    };
  });

  const summary = asRecord(data?.audit_findings_summary);

  return {
    snapshotAt: new Date().toISOString(),
    slug: str(meta.slug) ?? 'mun-obando-bulacan',
    url: str(meta.url) ?? 'https://audits.bettergov.ph/lgu/mun-obando-bulacan',
    sourceFile: str(meta.source_file),
    sourcePage: num(meta.source_page),
    inspectedYear: num(meta.inspected_year),
    name: str(profile.name) ?? 'Obando',
    province: str(profile.province) ?? 'Bulacan',
    type: str(profile.type) ?? 'municipality',
    psgc: str(profile.psgc) ?? '0301414000',
    incomeClass: str(profile.incomeClass),
    population2024: num(profile.pop2024),
    population2020: num(profile.pop2020),
    assetsCagrPct: num(profile.assets_cagr_pct),
    timeline,
    opinions,
    findingsTotal: num(summary?.total_findings),
  };
}

export function parseBudget(payload: unknown): BudgetFile {
  const root = asRecord(payload);
  const meta = asRecord(root?.meta);
  const rows = root?.data;
  if (!Array.isArray(rows)) throw new Error('Budget search was incomplete');

  const items: BudgetItem[] = [];
  for (const row of rows) {
    const item = asRecord(row);
    const name = str(item?.name);
    if (!item || !name || !isObandoName(name)) continue;
    const years = asRecord(item.years) ?? {};
    const appropriations: BudgetAppropriation[] = [];
    for (const [year, cell] of Object.entries(years)) {
      const amount = num(asRecord(cell)?.amount) ?? 0;
      const parsedYear = Number(year);
      if (amount > 0 && Number.isFinite(parsedYear)) {
        appropriations.push({ year: parsedYear, amount });
      }
    }
    appropriations.sort((a, b) => a.year - b.year);
    if (appropriations.length === 0) continue;
    items.push({
      name,
      department: str(item.department) ?? 'National government',
      appropriations,
    });
  }

  items.sort((a, b) => {
    const aMax = Math.max(...a.appropriations.map(row => row.amount));
    const bMax = Math.max(...b.appropriations.map(row => row.amount));
    return bMax - aMax;
  });

  const yearList = Array.isArray(meta?.years)
    ? meta.years.filter((year): year is number => typeof year === 'number')
    : [];

  return {
    snapshotAt: new Date().toISOString(),
    source: BUDGET_URL,
    docs: 'https://budget.bettergov.ph/docs',
    years: yearList,
    currency: 'PHP',
    items,
  };
}

function parseProject(row: unknown): DpwhProject | null {
  const item = asRecord(row);
  const description = str(item?.description);
  if (!item || !description || !isObandoName(description)) return null;
  const location = asRecord(item.location);
  return {
    contractId: str(item.contractId) ?? description.slice(0, 12),
    description,
    category: str(item.category),
    status: str(item.status),
    budget: num(item.budget),
    progress: num(item.progress),
    contractor: str(item.contractor),
    latitude: num(item.latitude),
    longitude: num(item.longitude),
    startDate: str(item.startDate),
    completionDate: str(item.completionDate),
    infraYear: str(item.infraYear),
    province: str(location?.province),
    region: str(location?.region),
  };
}

export async function loadAudit(signal: AbortSignal): Promise<AuditDossier> {
  return parseAudit(await fetchJson(AUDIT_URL, signal));
}

export async function loadBudget(signal: AbortSignal): Promise<BudgetFile> {
  return parseBudget(await fetchJson(BUDGET_URL, signal));
}

export async function loadDpwh(signal: AbortSignal): Promise<DpwhFile> {
  const projects: DpwhProject[] = [];
  let page = 1;
  let hasNext = true;
  while (hasNext && page <= 6) {
    const payload = asRecord(await fetchJson(`${DPWH_URL}${page}`, signal));
    const block = asRecord(payload?.data);
    const rows = block?.data;
    if (!Array.isArray(rows))
      throw new Error('DPWH project list was incomplete');
    for (const row of rows) {
      const project = parseProject(row);
      if (project) projects.push(project);
    }
    hasNext = Boolean(asRecord(block?.pagination)?.hasNext);
    page += 1;
  }
  projects.sort((a, b) => (b.budget ?? 0) - (a.budget ?? 0));
  return {
    snapshotAt: new Date().toISOString(),
    source: 'https://api.dpwh.bettergov.ph/projects?search=obando,%20bulacan',
    projects,
  };
}

export function latestFinancials(dossier: AuditDossier): AuditYear | null {
  for (let index = dossier.timeline.length - 1; index >= 0; index -= 1) {
    const row = dossier.timeline[index];
    if (row.revenue != null && row.expenses != null) return row;
  }
  return dossier.timeline.at(-1) ?? null;
}
