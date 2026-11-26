import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Database,
  Download,
  Droplets,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  FileText,
  Layers,
  LayoutGrid,
  Lock,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  Satellite,
  Search,
  Settings,
  ShieldCheck,
  Trees,
  User,
  Users,
} from 'lucide-react';
import { CoffeeLot, DesktopSection, FarmPlot } from '../../types';
import {
  buildGeoJsonForLots,
  downloadGeoJsonFile,
  exportVerificationPdfReport,
} from '../../utils/exportUtils';

interface ExporterDashboardProps {
  lots: CoffeeLot[];
  farms: FarmPlot[];
  selectedLotId: string;
  onSelectLotId: (id: string) => void;
}

type LotFilter = 'all' | 'siap_uji_tuntas' | 'perlu_tindak_lanjut';

export const ExporterDashboard: React.FC<ExporterDashboardProps> = ({
  lots,
  farms,
  selectedLotId,
  onSelectLotId,
}) => {
  const [section, setSection] = useState<DesktopSection>('ringkasan');
  const [filter, setFilter] = useState<LotFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [previewTab, setPreviewTab] = useState<'berkas' | 'geojson'>('geojson');
  const [gisSyncTime, setGisSyncTime] = useState('Hari ini 08:30 WIB');
  const [isRefreshingGis, setIsRefreshingGis] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const pageSize = 4;

  const readyLots = useMemo(
    () => lots.filter((l) => l.status === 'siap_uji_tuntas'),
    [lots]
  );
  const pendingLots = useMemo(
    () => lots.filter((l) => l.status === 'perlu_tindak_lanjut'),
    [lots]
  );
  const aplClearLots = useMemo(
    () => lots.filter((l) => l.forestStatus === 'apl_clear'),
    [lots]
  );

  const filteredLots = useMemo(() => {
    return lots.filter((lot) => {
      if (filter !== 'all' && lot.status !== filter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          lot.lotCode.toLowerCase().includes(q) ||
          lot.farmerName.toLowerCase().includes(q) ||
          lot.gapoktan.toLowerCase().includes(q) ||
          lot.variety.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [lots, filter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLots.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedLots = filteredLots.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedLot = lots.find((l) => l.id === selectedLotId) || filteredLots[0] || lots[0];

  const totalKg = useMemo(() => lots.reduce((sum, l) => sum + l.weightKg, 0), [lots]);
  const avgMoisture = useMemo(
    () =>
      lots.length > 0
        ? (lots.reduce((sum, l) => sum + l.moisturePct, 0) / lots.length).toFixed(1)
        : '0.0',
    [lots]
  );

  const readinessPct = lots.length > 0 ? Math.round((readyLots.length / lots.length) * 100) : 0;

  const selectedGeoJsonText = useMemo(() => {
    if (!selectedLot) return '';
    return JSON.stringify(buildGeoJsonForLots([selectedLot]), null, 2);
  }, [selectedLot]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3600);
  };

  const handleRefreshGis = () => {
    setIsRefreshingGis(true);
    setTimeout(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      setGisSyncTime(`Hari ini ${hh}:${mm} WIB`);
      setIsRefreshingGis(false);
      showToast('Citra GIS Sentinel-2 & lapisan batas kawasan hutan APL berhasil diperbarui.');
    }, 650);
  };

  const handleFilterChange = (next: LotFilter) => {
    setFilter(next);
    setPage(1);
  };

  return (
    <div className="min-h-[calc(100vh-52px)] flex bg-[#FAF7F2] text-[#1A241E]">
      {/* Left Forest Green Sidebar */}
      <aside className="w-[240px] shrink-0 bg-[#1B4332] text-white flex flex-col justify-between hidden lg:flex">
        <div>
          {/* Brand */}
          <div className="px-5 py-5 flex items-center gap-3 border-b border-white/10">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#A7F3D0]" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
            <div>
              <p className="font-display text-[17px] font-bold leading-tight">NusaTrace</p>
              <p className="text-[11px] text-[#B7D7C5]">Portal Eksportir B2B</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="p-3 space-y-1" aria-label="Menu Portal Eksportir">
            {[
              { id: 'ringkasan' as const, label: 'Ringkasan Lot', icon: LayoutGrid },
              { id: 'peta' as const, label: 'Peta Sebaran Kebun', icon: MapIcon },
              { id: 'paket' as const, label: 'Paket Data Uji Tuntas', icon: FileCheck2 },
              { id: 'mitra' as const, label: 'Mitra Gapoktan', icon: Users },
              { id: 'pengaturan' as const, label: 'Pengaturan Akun', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2C5D47] text-white shadow-xs'
                      : 'text-[#C8DED1] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Exporter Profile */}
        <div className="p-4 border-t border-white/10 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-white">PT Kopi Nusantara</p>
              <p className="text-[11px] text-[#B7D7C5]">(Simulasi)</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#A7F3D0] pt-1">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Akun Eksportir Terverifikasi</span>
          </div>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Demo Strip inside Portal matching Screenshot 4 */}
        <div className="bg-[#F9EFE0] border-b border-[#EAE0CF] px-6 py-1.5 text-center">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#92400E] uppercase">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>DATA ILUSTRASI — SIMULASI PROTOTYPE NBMCC 1.0 (BUKAN DATA PILOT AKTUAL)</span>
          </p>
        </div>

        {/* Sub-header */}
        <div className="bg-white/75 border-b border-[#E6E0D4] px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#526058]">
            Sesi Aktif: <span className="text-[#1A241E]">Audit Ekspor EUDR-ID</span>
          </p>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3EC] text-[#15803D] px-3 py-1 text-[11px] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Node Gapoktan Online</span>
            </span>
            <div className="w-8 h-8 rounded-full bg-[#1B4332] text-white flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Section Switcher when sidebar hidden */}
        <div className="lg:hidden px-6 pt-3 flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'ringkasan' as const, label: 'Ringkasan Lot' },
            { id: 'peta' as const, label: 'Peta Kebun' },
            { id: 'paket' as const, label: 'Paket Data' },
            { id: 'mitra' as const, label: 'Mitra Gapoktan' },
            { id: 'pengaturan' as const, label: 'Pengaturan' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                section === item.id
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-white border border-[#E6E0D4] text-[#1A241E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="p-5 sm:p-6 max-w-[1280px] w-full mx-auto space-y-5">
          {toastMessage && (
            <div className="rounded-xl bg-[#E8F3EC] border border-[#BCE0C9] px-4 py-2.5 text-xs font-semibold text-[#1B4332] flex items-center gap-2 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* EUDR Info Strip */}
          <div className="bg-white rounded-2xl border border-[#E6E0D4] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_2px_rgba(27,67,50,0.03)]">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="font-display text-xs font-bold text-[#1A241E]">
                  Status Portofolio Ekspor: Regulasi Anti-Deforestasi Uni Eropa (EUDR 2023/1115)
                </p>
                <p className="text-[11.5px] text-[#526058]">
                  Batas waktu non-deforestasi: 31 Desember 2020 · Skema Verifikasi Geolocation Mandiri Kopi Rakyat Indonesia
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] border border-[#E6E0D4] px-3 py-1 text-[11px] font-semibold text-[#1B4332] whitespace-nowrap">
              <Satellite className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Citra GIS Sentinel-2 Tersinkron: {gisSyncTime}</span>
            </span>
          </div>

          {section === 'ringkasan' && (
            <>
              {/* Hero Header & Primary Actions */}
              <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold tracking-wider uppercase text-[#6F4E37] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>PORTAL EKSPORTIR B2B · PT KOPI NUSANTARA</span>
                  </p>
                  <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#1A241E] tracking-tight mt-1 text-balance">
                    Monitoring Kesiapan Ekspor &amp; Uji Tuntas EUDR
                  </h1>
                  <p className="text-sm text-[#526058] mt-1 max-w-2xl">
                    Verifikasi geolocation lahan petani rakyat (≤ 4 Ha), kadar air SNI, dan persetujuan UU PDP sebelum pengiriman ke Uni Eropa.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleRefreshGis}
                    className="h-10 px-4 rounded-xl bg-white hover:bg-[#F5F1E8] border border-[#D8D0C2] text-xs font-semibold text-[#1A241E] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingGis ? 'animate-spin' : ''}`} />
                    <span>Perbarui GIS</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      downloadGeoJsonFile(readyLots, 'NusaTrace-Semua-Lot-Siap-Uji-Tuntas.geojson');
                      showToast(`Berhasil mengunduh paket gabungan ${readyLots.length} lot (.geojson).`);
                    }}
                    className="h-10 px-4 rounded-xl bg-[#1B4332] hover:bg-[#133124] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Semua Paket GeoJSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      exportVerificationPdfReport(lots, farms);
                      showToast('Laporan Mandiri Verifikasi PDF berhasil dibuat dan diunduh.');
                    }}
                    className="h-10 px-4 rounded-xl bg-[#6F4E37] hover:bg-[#5A3E2B] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Ekspor Laporan PDF</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI Summary Cards */}
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-[#E6E0D4] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#526058]">Total Lot Terlacak</span>
                    <span className="w-8 h-8 rounded-xl bg-[#FAF7F2] text-[#6F4E37] flex items-center justify-center">
                      <Archive className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-display text-[28px] font-extrabold text-[#1A241E] mt-2 tabular-nums">
                    {lots.length} Lot
                  </p>
                  <div className="mt-3 pt-2.5 border-t border-[#F3EFE7] flex items-center justify-between text-[11.5px]">
                    <span className="text-[#6F4E37] font-medium tabular-nums">
                      {(totalKg / 1000).toFixed(1).replace('.', ',')} Ton Biji Kopi Hijau
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FAF7F2] text-[#526058] font-medium">
                      2 Gapoktan
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E6E0D4] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#526058]">Lolos Cek Kawasan Hutan (APL)</span>
                    <span className="w-8 h-8 rounded-xl bg-[#E8F3EC] text-[#15803D] flex items-center justify-center">
                      <Trees className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                    <span className="font-display text-[28px] font-extrabold text-[#1A241E] tabular-nums">
                      {aplClearLots.length} / {lots.length} Lot
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EC] text-[#15803D] px-2 py-0.5 text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      {readinessPct}% Siap Uji Tuntas
                    </span>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#F3EFE7] flex items-center gap-1.5 text-[11.5px] text-[#526058]">
                    <Layers className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>Lolos batas non-deforestasi EUDR</span>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E6E0D4] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#526058]">Menunggu Verifikasi GIS</span>
                    <span className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5">
                    <span className="font-display text-[28px] font-extrabold text-[#1A241E] tabular-nums">
                      {pendingLots.length} Lot
                    </span>
                    <span className="rounded-lg bg-[#FEF3C7] text-[#B45309] px-2.5 py-0.5 text-[11px] font-semibold">
                      Perlu Verifikasi
                    </span>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#F3EFE7] text-[11.5px] text-[#526058]">
                    Indikasi dekat batas KPH / kadar air &gt; 12,5%
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E6E0D4] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#526058]">Rata-rata Kadar Air</span>
                    <span className="w-8 h-8 rounded-xl bg-[#FAF7F2] text-[#6F4E37] flex items-center justify-center">
                      <Droplets className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5">
                    <span className="font-display text-[28px] font-extrabold text-[#1A241E] tabular-nums">
                      {avgMoisture.replace('.', ',')}%
                    </span>
                    <span className="rounded-full bg-[#E8F3EC] text-[#15803D] px-2.5 py-0.5 text-[11px] font-semibold">
                      Optimal SNI
                    </span>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#F3EFE7] text-[11.5px] text-[#526058]">
                    Memenuhi SNI 2907:2008 (≤ 12,5%)
                  </div>
                </div>
              </section>

              {/* Main 2-Column Split: Lot Table + Pratinjau Uji Tuntas */}
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* Left Table (7 cols on xl) */}
                <div className="xl:col-span-7 bg-white rounded-2xl border border-[#E6E0D4] overflow-hidden shadow-[0_1px_2px_rgba(27,67,50,0.03)]">
                  <div className="p-4 border-b border-[#EFE9DD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-[15px] font-bold text-[#1A241E]">
                        Daftar Lot Kopi Rakyat
                      </h2>
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E6E0D4] text-[11px] font-semibold text-[#526058] tabular-nums">
                        {lots.length} Total Lot
                      </span>
                    </div>

                    {/* Filter Tabs */}
                    <div className="inline-flex items-center rounded-xl bg-[#FAF7F2] p-1 border border-[#E6E0D4] flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleFilterChange('all')}
                        className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
                          filter === 'all'
                            ? 'bg-[#1B4332] text-white'
                            : 'text-[#526058] hover:text-[#1A241E]'
                        }`}
                      >
                        Semua ({lots.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFilterChange('siap_uji_tuntas')}
                        className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
                          filter === 'siap_uji_tuntas'
                            ? 'bg-[#1B4332] text-white'
                            : 'text-[#526058] hover:text-[#1A241E]'
                        }`}
                      >
                        Siap Uji Tuntas ({readyLots.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFilterChange('perlu_tindak_lanjut')}
                        className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
                          filter === 'perlu_tindak_lanjut'
                            ? 'bg-[#1B4332] text-white'
                            : 'text-[#526058] hover:text-[#1A241E]'
                        }`}
                      >
                        Perlu Tindak Lanjut ({pendingLots.length})
                      </button>
                    </div>
                  </div>

                  {/* Search Strip */}
                  <div className="px-4 py-2.5 bg-[#FAF7F2]/60 border-b border-[#EFE9DD] flex items-center gap-2">
                    <Search className="w-4 h-4 text-[#5F6C64]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Cari kode lot, nama petani, atau Gapoktan..."
                      className="w-full bg-transparent text-xs text-[#1A241E] placeholder:text-[#7B8780] focus:outline-none"
                    />
                  </div>

                  {/* Responsive Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#EFE9DD] text-[10.5px] font-bold tracking-wider uppercase text-[#5F6C64] bg-[#FAF7F2]/50">
                          <th className="py-2.5 px-4">Kode Lot</th>
                          <th className="py-2.5 px-3">Varietas &amp; Olah</th>
                          <th className="py-2.5 px-3">Gapoktan Asal</th>
                          <th className="py-2.5 px-3">Bobot</th>
                          <th className="py-2.5 px-3">Kadar Air</th>
                          <th className="py-2.5 px-3">Status Uji Tuntas</th>
                          <th className="py-2.5 px-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2ECE1] text-xs">
                        {paginatedLots.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-[#526058]">
                              Tidak ada lot yang cocok dengan filter pencarian.
                            </td>
                          </tr>
                        ) : (
                          paginatedLots.map((lot) => {
                            const isSelected = lot.id === selectedLot?.id;
                            const isReady = lot.status === 'siap_uji_tuntas';
                            const isMoistureOk = lot.moisturePct <= 12.5;
                            return (
                              <tr
                                key={lot.id}
                                onClick={() => onSelectLotId(lot.id)}
                                className={`transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#E8F3EC]/55'
                                    : 'hover:bg-[#FAF7F2]'
                                }`}
                              >
                                <td className="py-3 px-4 align-top">
                                  <p className="font-mono font-bold text-[#1A241E] whitespace-nowrap">
                                    {lot.lotCode}
                                  </p>
                                  <p className="text-[11px] text-[#5F6C64] mt-0.5 whitespace-nowrap">
                                    {lot.farmerCount} Petani · {lot.areaHa.toFixed(1).replace('.', ',')} Ha
                                  </p>
                                </td>
                                <td className="py-3 px-3 align-top">
                                  <p className="font-semibold text-[#1A241E] whitespace-nowrap">
                                    {lot.variety} {lot.processMethod}
                                  </p>
                                  <p className="text-[11px] text-[#6F4E37] mt-0.5 whitespace-nowrap">
                                    {lot.gradeLabel}
                                  </p>
                                </td>
                                <td className="py-3 px-3 align-top">
                                  <p className="font-medium text-[#1A241E]">
                                    {lot.gapoktan}
                                  </p>
                                  <p className="text-[11px] text-[#5F6C64] mt-0.5">
                                    {lot.region}
                                  </p>
                                </td>
                                <td className="py-3 px-3 align-top font-mono font-semibold text-[#1A241E] whitespace-nowrap tabular-nums">
                                  {lot.weightKg.toLocaleString('id-ID')} Kg
                                </td>
                                <td className="py-3 px-3 align-top whitespace-nowrap">
                                  <p
                                    className={`font-mono font-bold tabular-nums ${
                                      isMoistureOk ? 'text-[#15803D]' : 'text-[#DC2626]'
                                    }`}
                                  >
                                    {lot.moisturePct.toFixed(1).replace('.', ',')}%
                                  </p>
                                  <p
                                    className={`text-[10.5px] ${
                                      isMoistureOk ? 'text-[#526058]' : 'text-[#DC2626]'
                                    }`}
                                  >
                                    {isMoistureOk ? 'Lolos SNI' : '> Ambang 12,5%'}
                                  </p>
                                </td>
                                <td className="py-3 px-3 align-top">
                                  {isReady ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EC] text-[#15803D] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap">
                                      <CheckCircle2 className="w-3 h-3" />
                                      Siap Uji Tuntas
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] text-[#B45309] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap">
                                      <AlertTriangle className="w-3 h-3" />
                                      Cek GIS &amp; Jemur
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-3 align-top text-right">
                                  {isReady ? (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        downloadGeoJsonFile([lot], `${lot.lotCode}.geojson`);
                                        showToast(`Berkas ${lot.lotCode}.geojson berhasil diunduh.`);
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#1B4332] hover:text-white border border-[#D8D0C2] text-[11px] font-semibold text-[#1A241E] transition-colors cursor-pointer whitespace-nowrap"
                                    >
                                      <Download className="w-3 h-3" />
                                      <span>GeoJSON</span>
                                    </button>
                                  ) : (
                                    <span
                                      title="Perlu verifikasi GIS / kadar air SNI terlebih dahulu"
                                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#F5F2EB] text-[#94A3B8]"
                                    >
                                      <Ban className="w-3.5 h-3.5" />
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="px-4 py-3 border-t border-[#EFE9DD] flex items-center justify-between text-xs text-[#526058]">
                    <span>
                      Menampilkan <strong className="text-[#1A241E]">{paginatedLots.length}</strong> dari{' '}
                      <strong className="text-[#1A241E]">{filteredLots.length}</strong> lot aktif
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={safePage <= 1}
                        className="w-7 h-7 rounded-lg border border-[#E6E0D4] flex items-center justify-center hover:bg-[#FAF7F2] disabled:opacity-40 cursor-pointer"
                        aria-label="Halaman sebelumnya"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setPage(num)}
                          className={`w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer ${
                            num === safePage
                              ? 'bg-[#1B4332] text-white'
                              : 'border border-[#E6E0D4] hover:bg-[#FAF7F2] text-[#1A241E]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={safePage >= totalPages}
                        className="w-7 h-7 rounded-lg border border-[#E6E0D4] flex items-center justify-center hover:bg-[#FAF7F2] disabled:opacity-40 cursor-pointer"
                        aria-label="Halaman berikutnya"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Side Panel: Pratinjau Uji Tuntas + Isi File GeoJSON (5 cols on xl) */}
                {selectedLot && (
                  <aside className="xl:col-span-5 bg-white rounded-2xl border border-[#E6E0D4] p-4 space-y-4 shadow-[0_1px_2px_rgba(27,67,50,0.03)]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#1B4332]" />
                        <h2 className="font-display text-[15px] font-bold text-[#1A241E]">
                          Pratinjau Uji Tuntas
                        </h2>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-[#1B4332] text-white font-mono text-[11px] font-bold">
                        {selectedLot.lotCode}
                      </span>
                    </div>

                    {/* Mini Geolocation Card */}
                    <div className="rounded-2xl border border-[#DCE5DC] overflow-hidden bg-[#E5EDE4]">
                      <div className="relative h-[132px] p-3 flex flex-col justify-between">
                        <svg
                          viewBox="0 0 320 130"
                          className="absolute inset-0 w-full h-full object-cover"
                          preserveAspectRatio="xMidYMid slice"
                        >
                          <rect width="320" height="130" fill="#DFECE0" />
                          <path d="M0 0 L80 0 L62 130 L0 130 Z" fill="#EDEAE0" />
                          <path
                            d="M80 0 L62 130"
                            stroke="#8D6E53"
                            strokeWidth="1.5"
                            strokeDasharray="5 4"
                          />
                          <circle cx="170" cy="64" r="34" fill="#1B4332" opacity="0.12" />
                          <circle
                            cx="170"
                            cy="64"
                            r="6"
                            fill={selectedLot.forestStatus === 'apl_clear' ? '#1B4332' : '#D97706'}
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />
                        </svg>

                        <div className="relative z-10 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D] shadow-2xs">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>
                              {selectedLot.forestStatus === 'apl_clear'
                                ? 'Status Lahan: APL'
                                : 'Status: Cek Batas GIS'}
                            </span>
                          </span>
                          <span className="rounded-md bg-white/90 px-2 py-0.5 text-[10.5px] font-mono text-[#1A241E]">
                            Akurasi ±{selectedLot.accuracyMeters}m
                          </span>
                        </div>

                        <div className="relative z-10 rounded-xl bg-white/95 border border-[#DCE5DC] px-3 py-1.5 flex items-center justify-between text-[11px]">
                          <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#1A241E] tabular-nums">
                            <MapPin className="w-3 h-3 text-[#1B4332]" />
                            {selectedLot.lat.toFixed(6)}, {selectedLot.lng.toFixed(6)}
                          </span>
                          <span className="text-[#526058]">
                            Elevasi: {selectedLot.elevationMdpl} mdpl
                          </span>
                        </div>
                      </div>

                      <div className="bg-[#FAF7F2] px-3 py-2 border-t border-[#E6E0D4] flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#1A241E]">
                          {selectedLot.farmerName} ({selectedLot.ktpTaniId})
                        </span>
                        <span className="text-[#6F4E37] font-mono font-semibold">
                          {selectedLot.areaHa.toFixed(1).replace('.', ',')} Ha · WGS 84
                        </span>
                      </div>
                    </div>

                    {/* Tabs: Pratinjau Isi GeoJSON vs Kompilasi Berkas */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-bold tracking-wider uppercase text-[#5F6C64]">
                          KOMPILASI BERKAS UJI TUNTAS
                        </span>
                        <div className="inline-flex rounded-lg bg-[#FAF7F2] p-0.5 border border-[#E6E0D4]">
                          <button
                            type="button"
                            onClick={() => setPreviewTab('geojson')}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                              previewTab === 'geojson'
                                ? 'bg-[#1B4332] text-white'
                                : 'text-[#526058]'
                            }`}
                          >
                            <Code2 className="w-3 h-3" />
                            <span>Isi .GeoJSON</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewTab('berkas')}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                              previewTab === 'berkas'
                                ? 'bg-[#1B4332] text-white'
                                : 'text-[#526058]'
                            }`}
                          >
                            <Database className="w-3 h-3" />
                            <span>3 Berkas</span>
                          </button>
                        </div>
                      </div>

                      {previewTab === 'geojson' ? (
                        <div className="rounded-xl bg-[#132A1F] text-[#D8F3DC] p-3 border border-[#1B4332]">
                          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-[10.5px] font-mono text-[#95D5B2]">
                            <span>koordinat_kebun_{selectedLot.lotCode.toLowerCase()}.geojson</span>
                            <span>RFC 7946 · WGS 84</span>
                          </div>
                          <pre className="font-mono text-[10.5px] leading-relaxed overflow-x-auto max-h-[205px] nusa-scroll">
                            {selectedGeoJsonText}
                          </pre>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                                <MapPin className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="font-mono text-xs font-bold text-[#1A241E] truncate">
                                  koordinat_kebun.geojson
                                </p>
                                <p className="text-[11px] text-[#526058]">
                                  1 titik GPS 6 desimal · WGS 84
                                </p>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-[#E8F3EC] text-[#15803D] text-[10.5px] font-bold">
                              {selectedLot.forestStatus === 'apl_clear' ? 'Valid APL' : 'Cek GIS'}
                            </span>
                          </div>

                          <div className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg bg-[#F7EDE2] text-[#6F4E37] flex items-center justify-center shrink-0">
                                <FileSpreadsheet className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="font-mono text-xs font-bold text-[#1A241E] truncate">
                                  riwayat_kadar_air_sni.csv
                                </p>
                                <p className="text-[11px] text-[#526058]">
                                  Kadar air {selectedLot.moisturePct.toFixed(1).replace('.', ',')}% · Alat Terkalibrasi
                                </p>
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                                selectedLot.moisturePct <= 12.5
                                  ? 'bg-[#E8F3EC] text-[#15803D]'
                                  : 'bg-[#FEF3C7] text-[#B45309]'
                              }`}
                            >
                              {selectedLot.moisturePct <= 12.5 ? 'Lolos SNI' : 'Jemur'}
                            </span>
                          </div>

                          <div className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                                <Lock className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="font-mono text-xs font-bold text-[#1A241E] truncate">
                                  rekap_consent_uupdp.pdf
                                </p>
                                <p className="text-[11px] text-[#526058]">
                                  Persetujuan UU PDP terenkripsi
                                </p>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-[#E8F3EC] text-[#15803D] text-[10.5px] font-bold">
                              Lengkap
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Download Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          downloadGeoJsonFile([selectedLot], `${selectedLot.lotCode}.geojson`);
                          showToast(`Simulasi ${selectedLot.lotCode}.geojson berhasil diunduh.`);
                        }}
                        className="h-11 rounded-xl bg-[#6F4E37] hover:bg-[#5A3E2B] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Unduh .GeoJSON Simulasi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportVerificationPdfReport(lots, farms);
                          showToast('Laporan Mandiri Verifikasi PDF berhasil diunduh.');
                        }}
                        className="h-11 rounded-xl bg-[#1B4332] hover:bg-[#133124] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <FileDown className="w-4 h-4" />
                        <span>Laporan Mandiri (PDF)</span>
                      </button>
                    </div>

                    <div className="rounded-xl bg-[#FAF7F2] border border-[#EDE7DC] p-3 text-[11.5px] text-[#526058] leading-relaxed">
                      Data siap diimpor langsung ke <strong>EU Information System</strong> untuk penyusunan Pernyataan Uji Tuntas impor Uni Eropa.
                    </div>
                  </aside>
                )}
              </section>
            </>
          )}

          {/* Sidebar Secondary Sections so every nav button is genuinely functional */}
          {section === 'peta' && (
            <section className="bg-white rounded-2xl border border-[#E6E0D4] p-5 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1A241E]">
                    Peta Sebaran Kebun Rakyat (≤ 4 Ha)
                  </h2>
                  <p className="text-xs text-[#526058]">
                    Visualisasi titik GPS 6 desimal terhadap batas Kawasan Hutan Lindung / KPH.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSection('ringkasan')}
                  className="px-3 py-1.5 rounded-lg bg-[#1B4332] text-white text-xs font-semibold cursor-pointer"
                >
                  Kembali ke Ringkasan Lot
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {farms.map((farm) => (
                  <div
                    key={farm.id}
                    className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#1B4332]">
                        {farm.code}
                      </span>
                      <span
                        className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                          farm.forestStatus === 'apl_clear'
                            ? 'bg-[#E8F3EC] text-[#15803D]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        {farm.forestStatus === 'apl_clear'
                          ? 'Lolos Cek Kawasan Hutan (APL)'
                          : 'Perlu Cek GIS'}
                      </span>
                    </div>
                    <p className="font-display font-bold text-sm text-[#1A241E]">
                      {farm.farmerName}
                    </p>
                    <p className="text-xs text-[#526058]">
                      {farm.gapoktan} · {farm.areaHa.toFixed(2).replace('.', ',')} Ha
                    </p>
                    <p className="font-mono text-[11px] bg-white px-2 py-1 rounded border border-[#E6E0D4] tabular-nums">
                      {farm.lat.toFixed(6)}, {farm.lng.toFixed(6)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {section === 'paket' && (
            <section className="bg-white rounded-2xl border border-[#E6E0D4] p-5 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1A241E]">
                    Paket Data Uji Tuntas &amp; Ekspor Laporan Mandiri
                  </h2>
                  <p className="text-xs text-[#526058]">
                    Unduh berkas koordinat GeoJSON untuk EU Information System dan laporan mandiri PDF.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadGeoJsonFile(readyLots, 'NusaTrace-EU-Info-System.geojson')}
                    className="h-10 px-4 rounded-xl bg-[#1B4332] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh GeoJSON Siap Uji Tuntas ({readyLots.length} Lot)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportVerificationPdfReport(lots, farms)}
                    className="h-10 px-4 rounded-xl bg-[#6F4E37] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>Ekspor Laporan Mandiri (PDF)</span>
                  </button>
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-4 text-xs text-[#526058] space-y-1.5">
                <p>
                  <strong>Cakupan Paket:</strong> {readyLots.length} lot berstatus Siap Uji Tuntas dan{' '}
                  {farms.length} titik kebun petani rakyat (≤ 4 Ha).
                </p>
                <p>
                  <strong>Format Standar:</strong> RFC 7946 GeoJSON (CRS84 / WGS 84, 6 desimal) untuk impor ke EU Information System.
                </p>
              </div>
            </section>
          )}

          {section === 'mitra' && (
            <section className="bg-white rounded-2xl border border-[#E6E0D4] p-5 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#1A241E]">
                Mitra Gapoktan Terhubung
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {['Gapoktan Sindoro Makmur', 'Gapoktan Sumbing Lestari'].map((gName) => {
                  const gLots = lots.filter((l) => l.gapoktan === gName);
                  const gKg = gLots.reduce((s, l) => s + l.weightKg, 0);
                  return (
                    <div
                      key={gName}
                      className="rounded-2xl bg-[#FAF7F2] border border-[#E6E0D4] p-4 space-y-2"
                    >
                      <h3 className="font-display text-base font-bold text-[#1B4332]">{gName}</h3>
                      <p className="text-xs text-[#526058]">
                        {gLots.length} Lot tercatat · Total {gKg.toLocaleString('id-ID')} Kg Biji Kopi Hijau
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EC] text-[#15803D] px-2.5 py-0.5 text-[11px] font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        Persetujuan UU PDP Aktif
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {section === 'pengaturan' && (
            <section className="bg-white rounded-2xl border border-[#E6E0D4] p-5 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#1A241E]">
                Pengaturan Akun Eksportir (Simulasi)
              </h2>
              <div className="text-xs text-[#526058] space-y-1.5">
                <p>
                  <strong>Nama Perusahaan:</strong> PT Kopi Nusantara (Simulasi)
                </p>
                <p>
                  <strong>Sistem Tujuan Impor UE:</strong> EU Information System
                </p>
                <p>
                  <strong>Standar Ambang Kadar Air:</strong> ≤ 12,5% (SNI 2907:2008)
                </p>
                <p>
                  <strong>Kebijakan Data Petani:</strong> Enkripsi SHA-256 &amp; Persetujuan UU No. 27/2022 (UU PDP)
                </p>
              </div>
            </section>
          )}

          {/* Bottom Supply Chain Integrity Banner */}
          <footer className="bg-white rounded-2xl border border-[#E6E0D4] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E8F3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#1A241E]">
                  Integritas Rantai Pasok Kopi Rakyat Terjamin
                </h3>
                <p className="text-xs text-[#526058]">
                  Seluruh koordinat geolocation diproteksi enkripsi SHA-256 dan telah diaudit bebas tumpang tindih kawasan hutan lindung sesuai SK MenLHK No. 661/2023.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#E8F3EC] text-[#15803D] px-3 py-1.5 text-[11px] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Selaras EUDR 2023/1115
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF2EA] text-[#6F4E37] px-3 py-1.5 text-[11px] font-semibold">
                <Lock className="w-3.5 h-3.5" />
                Persetujuan UU No. 27/2022 (PDP)
              </span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
};
