import procurementJson from '../data/fallbacks/procurement.json';
import type { ProcurementFile } from './sources/procurement.ts';

export * from './sources/procurement.ts';

export const procurementFallback = procurementJson as ProcurementFile;
