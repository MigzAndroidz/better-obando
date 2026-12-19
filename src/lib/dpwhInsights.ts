import type { DpwhProject } from './sources/transparency.ts';

export type InfraCategory = 'flood' | 'buildings' | 'roads' | 'other';
export type InfraStatus = 'completed' | 'ongoing' | 'procurement' | 'other';

export const INFRA_CATEGORIES: InfraCategory[] = [
  'flood',
  'buildings',
  'roads',
  'other',
];

export const TOWN_WIDE = 'town-wide';

const BARANGAY_PATTERNS: [string, RegExp][] = [
  ['Binuangan', /\bBINUANGAN\b/],
  ['Catanghalan', /\bCATANGHALAN\b/],
  ['Hulo', /(?<![A-Z])HULO\b/],
  ['Lawa', /\bLAWA\b/],
  ['Paco', /\bPACO\b/],
  ['Pag-asa', /\bPAG-?ASA\b|\bPOBLACION\b/],
  ['Paliwas', /\bPALIWAS\b/],
  ['Panghulo', /\bPANGHULO\b/],
  ['Salambao', /\bSALAMBAO\b/],
  ['San Pascual', /\bSAN PASCUAL\b/],
  ['Tawiran', /\bTAWIRAN\b/],
];

export const BARANGAY_NAMES = BARANGAY_PATTERNS.map(([name]) => name);

/**
 * DPWH records have no barangay field. Names that appear in the contract
 * description are used instead; a record can name several barangays.
 */
export function barangaysNamed(description: string): string[] {
  const text = description.toUpperCase();
  return BARANGAY_PATTERNS.filter(([, pattern]) => pattern.test(text)).map(
    ([name]) => name
  );
}

export function infraCategory(project: DpwhProject): InfraCategory {
  const text = `${project.category ?? ''} ${project.description}`.toUpperCase();
  if (
    /FLOOD|DRAINAGE|RIVER ?WALL|DIKE|PUMPING|FLOODGATE|SLOPE PROTECTION|REVETMENT|SEAWALL/.test(
      text
    )
  ) {
    return 'flood';
  }
  if (
    /BUILDING|FACILIT|SCHOOL|CLASSROOM|COURT|GYM|HALL|HEALTH|MULTI-PURPOSE/.test(
      text
    )
  ) {
    return 'buildings';
  }
  if (/ROAD|BRIDGE|PCCP|HIGHWAY|ASPHALT|PAVEMENT|STREET/.test(text)) {
    return 'roads';
  }
  return 'other';
}

export function infraStatus(project: DpwhProject): InfraStatus {
  const status = (project.status ?? '').toLowerCase();
  if (status.includes('complete')) return 'completed';
  if (status.includes('going')) return 'ongoing';
  if (status.includes('procure')) return 'procurement';
  return 'other';
}

export interface InfraProject extends DpwhProject {
  barangays: string[];
  group: InfraCategory;
  phase: InfraStatus;
}

export function enrichProjects(projects: DpwhProject[]): InfraProject[] {
  return projects.map(project => ({
    ...project,
    barangays: barangaysNamed(project.description),
    group: infraCategory(project),
    phase: infraStatus(project),
  }));
}

export function googleMapsUrl(latitude: number, longitude: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}
