export type AppMode = 'mobile' | 'desktop';
export type MobileTab = 'peta' | 'mutu' | 'qr' | 'sinkron';
export type DesktopSection = 'ringkasan' | 'peta' | 'paket' | 'mitra' | 'pengaturan';

export type ForestStatus = 'apl_clear' | 'check_gis';
export type LotStatus = 'siap_uji_tuntas' | 'perlu_tindak_lanjut';

export interface FarmPlot {
  id: string;
  code: string; // e.g., PET-01
  farmerName: string;
  ktpTaniId: string;
  gapoktan: string;
  region: string;
  areaHa: number;
  lat: number;
  lng: number;
  elevationMdpl: number;
  accuracyMeters: number;
  forestStatus: ForestStatus;
  polygonCode: string;
  verifiedDate: string;
  uupdpConsent: boolean;
  uupdpConsentTime: string;
  // Map placement percentages (0-100) for interactive visual canvas
  mapX: number;
  mapY: number;
}

export interface CoffeeLot {
  id: string;
  lotCode: string; // e.g., LOT-NT-2026-001
  farmId: string;
  farmerName: string;
  ktpTaniId: string;
  farmerCount: number;
  areaHa: number;
  gapoktan: string;
  region: string;
  variety: 'Arabika' | 'Robusta';
  processMethod: 'Full Wash' | 'Natural' | 'Honey';
  gradeLabel: string;
  harvestDate: string;
  weightKg: number;
  sacksCount: number;
  moisturePct: number;
  scaScore: number;
  defectGrade: string;
  beanSize: string;
  foreignOdor: string;
  lat: number;
  lng: number;
  elevationMdpl: number;
  accuracyMeters: number;
  forestStatus: ForestStatus;
  status: LotStatus;
  uupdpConsent: boolean;
  dispatchedToExporter: boolean;
  syncedAt: string;
  sha256Hash: string;
}

export interface OfflineQueueItem {
  id: string;
  createdAt: string;
  lotData: CoffeeLot;
}
