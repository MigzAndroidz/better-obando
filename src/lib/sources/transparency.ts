import { asRecord, isObandoName, num, requestJson, str } from './shared.ts';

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

export interface PerCapita {
  referencePopulation: number | null;
  assets: number | null;
  revenue: number | null;
  expenses: number | null;
  debtToAssetsPct: number | null;
  peerGroup: string | null;
  peerCount: number | null;
  peerMedianAssets: number | null;
  peerMedianRevenue: number | null;
  peerMedianDebtRatio: number | null;
}

export interface BarangayAggregate {
  fy: number;
  totalBarangays: number | null;
  withStatements: number | null;
  revenue: number | null;
  expenses: number | null;
  assets: number | null;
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
  population2015?: number | null;
  assetsCagrPct: number | null;
  revenueYoyPct?: number | null;
  perCapita?: PerCapita | null;
  barangayAggregates?: BarangayAggregate[];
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
  programName?: string | null;
  sourceOfFunds?: string | null;
}

export interface DpwhFile {
  snapshotAt: string;
  source: string;
  projects: DpwhProject[];
}

export const AUDIT_URL =
  'https://audits.bettergov.ph/api/v1/lgus/mun-obando-bulacan';
export const BUDGET_URL =
  'https://budget.bettergov.ph/api/v1/gaa/search?q=obando&limit=100';
export const DPWH_SOURCE =
  'https://api.dpwh.bettergov.ph/projects?search=obando,%20bulacan';
const DPWH_PAGE_URL = `${DPWH_SOURCE}&limit=50&page=`;

function clip(value: string): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= 280) return clean;
  return `${clean.slice(0, 277).trimEnd()}…`;
}

function parsePerCapita(value: unknown): PerCapita | null {
  const row = asRecord(value);
  if (!row) return null;
  const peer = asRecord(row.peer_benchmark);
  return {
    referencePopulation: num(row.reference_population),
    assets: num(row.assets_per_capita_php),
    revenue: num(row.revenue_per_capita_php),
    expenses: num(row.expenses_per_capita_php),
    debtToAssetsPct: num(row.debt_to_assets_pct),
    peerGroup: str(row.peer_benchmark_group),
    peerCount: num(peer?.count),
    peerMedianAssets: num(peer?.medianAssetsPc),
    peerMedianRevenue: num(peer?.medianRevPc),
    peerMedianDebtRatio: num(peer?.medianDebtRatio),
  };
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

  const aggregateRows = Array.isArray(data?.barangay_aggregates)
    ? data.barangay_aggregates
    : [];
  const barangayAggregates: BarangayAggregate[] = aggregateRows
    .map(row => {
      const item = asRecord(row) ?? {};
      return {
        fy: num(item.fy) ?? 0,
        totalBarangays: num(item.totalBrgys),
        withStatements: num(item.withFs),
        revenue: num(item.revenue),
        expenses: num(item.expenses),
        assets: num(item.assets),
      };
    })
    .filter(row => row.fy > 0 && row.revenue != null);

  const summary = asRecord(data?.audit_findings_summary);
  const statement = asRecord(data?.reconstructed_statement);
  const performance = asRecord(statement?.statement_of_financial_performance);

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
    population2015: num(profile.pop2015),
    assetsCagrPct: num(profile.assets_cagr_pct),
    revenueYoyPct: num(performance?.revenue_yoy_pct),
    perCapita: parsePerCapita(data?.per_capita_metrics),
    barangayAggregates,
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
    programName: str(item.programName),
    sourceOfFunds: str(item.sourceOfFunds),
  };
}

export async function loadAudit(signal: AbortSignal): Promise<AuditDossier> {
  return parseAudit(await requestJson(AUDIT_URL, signal));
}

export async function loadBudget(signal: AbortSignal): Promise<BudgetFile> {
  return parseBudget(await requestJson(BUDGET_URL, signal));
}

export async function loadDpwh(signal: AbortSignal): Promise<DpwhFile> {
  const projects: DpwhProject[] = [];
  const seen = new Set<string>();
  let page = 1;
  let hasNext = true;
  while (hasNext && page <= 6) {
    const payload = asRecord(
      await requestJson(`${DPWH_PAGE_URL}${page}`, signal)
    );
    const block = asRecord(payload?.data);
    const rows = block?.data;
    if (!Array.isArray(rows))
      throw new Error('DPWH project list was incomplete');
    for (const row of rows) {
      const project = parseProject(row);
      if (project && !seen.has(project.contractId)) {
        seen.add(project.contractId);
        projects.push(project);
      }
    }
    hasNext = Boolean(asRecord(block?.pagination)?.hasNext);
    page += 1;
  }
  if (projects.length === 0) throw new Error('No DPWH projects returned');
  projects.sort((a, b) => (b.budget ?? 0) - (a.budget ?? 0));
  return {
    snapshotAt: new Date().toISOString(),
    source: DPWH_SOURCE,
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
