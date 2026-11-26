import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  CloudOff,
  Droplets,
  MapPin,
  RefreshCw,
  Save,
  Scale,
  ShieldCheck,
  Sprout,
  Wifi,
} from 'lucide-react';
import { CoffeeLot, FarmPlot, OfflineQueueItem } from '../../types';

interface Screen2CatatMutuProps {
  farms: FarmPlot[];
  selectedFarmId: string;
  onSelectFarmId: (id: string) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  queue: OfflineQueueItem[];
  onSyncQueue: () => void;
  onSaveLotRecord: (lot: CoffeeLot) => void;
  nextLotNumber: number;
}

export const Screen2CatatMutu: React.FC<Screen2CatatMutuProps> = ({
  farms,
  selectedFarmId,
  onSelectFarmId,
  isOffline,
  onToggleOffline,
  queue,
  onSyncQueue,
  onSaveLotRecord,
  nextLotNumber,
}) => {
  const [variety, setVariety] = useState<'Arabika' | 'Robusta'>('Arabika');
  const [processMethod, setProcessMethod] = useState<'Full Wash' | 'Natural' | 'Honey'>('Full Wash');
  const [moisturePct, setMoisturePct] = useState<number>(11.4);
  const [weightKg, setWeightKg] = useState<number>(1250);
  const [defectGrade, setDefectGrade] = useState<string>('Mutu 1');
  const [beanSize, setBeanSize] = useState<string>('> 6,5 mm');
  const [foreignOdor, setForeignOdor] = useState<string>('Nihil (Bersih)');
  const [saveNotice, setSaveNotice] = useState<string>('');

  const activeFarm = farms.find((f) => f.id === selectedFarmId) || farms[0];
  const nextLotCode = `LOT-NT-2026-${String(nextLotNumber).padStart(3, '0')}`;

  // Moisture SNI 2907:2008 Evaluation (<= 12.5%)
  const moistureStatus = useMemo(() => {
    if (moisturePct <= 12.5) {
      return {
        tone: 'green' as const,
        label: 'Kering Optimal',
        badge: 'Memenuhi Batas Aman SNI (≤ 12,5%)',
        desc: 'Kadar air memenuhi syarat mutu ekspor, aman disimpan dan siap dikemas ke karung lot.',
        textColor: 'text-[#15803D]',
        boxBg: 'bg-[#E8F3EC]',
        boxBorder: 'border-[#BCE0C9]',
        sliderColor: '#15803D',
      };
    }
    if (moisturePct <= 13.5) {
      return {
        tone: 'amber' as const,
        label: 'Perlu Jemur Tambahan',
        badge: 'Melebihi Ambang SNI (> 12,5%)',
        desc: 'Kadar air sedikit di atas batas SNI 2907:2008. Disarankan penjemuran ulang sebelum dikemas.',
        textColor: 'text-[#B45309]',
        boxBg: 'bg-[#FEF3C7]',
        boxBorder: 'border-[#FCD34D]',
        sliderColor: '#D97706',
      };
    }
    return {
      tone: 'red' as const,
      label: 'Terlalu Basah (Risiko Jamur)',
      badge: 'Tidak Lolos Batas SNI (> 12,5%)',
      desc: 'Risiko jamur dan cacat mutu tinggi. Wajib dikeringkan ulang di titik kumpul sebelum dikemas.',
      textColor: 'text-[#DC2626]',
      boxBg: 'bg-[#FEE2E2]',
      boxBorder: 'border-[#FCA5A5]',
      sliderColor: '#DC2626',
    };
  }, [moisturePct]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFarm) return;

    const sniPass = moisturePct <= 12.5;
    const isReady = sniPass && activeFarm.forestStatus === 'apl_clear';
    const sacksCount = Math.max(1, Math.ceil(weightKg / 60));

    const newLot: CoffeeLot = {
      id: `lot-${Date.now()}`,
      lotCode: nextLotCode,
      farmId: activeFarm.id,
      farmerName: activeFarm.farmerName,
      ktpTaniId: activeFarm.ktpTaniId,
      farmerCount: 1,
      areaHa: activeFarm.areaHa,
      gapoktan: activeFarm.gapoktan,
      region: activeFarm.region,
      variety,
      processMethod,
      gradeLabel: defectGrade === 'Mutu 1' ? 'Mutu 1 Spesialti' : 'Mutu 2 Komersial',
      harvestDate: '26 Nov 2026',
      weightKg: Number(weightKg) || 1000,
      sacksCount,
      moisturePct: Number(moisturePct.toFixed(1)),
      scaScore: variety === 'Arabika' ? (sniPass ? 85.25 : 82.5) : 81.75,
      defectGrade,
      beanSize,
      foreignOdor,
      lat: activeFarm.lat,
      lng: activeFarm.lng,
      elevationMdpl: activeFarm.elevationMdpl,
      accuracyMeters: activeFarm.accuracyMeters,
      forestStatus: activeFarm.forestStatus,
      status: isReady ? 'siap_uji_tuntas' : 'perlu_tindak_lanjut',
      uupdpConsent: true,
      dispatchedToExporter: !isOffline,
      syncedAt: isOffline ? 'Menunggu Sinkronisasi' : 'Baru saja (Online)',
      sha256Hash: `${Date.now().toString(16)}a84c2e1b90f3d49e182c4e6b9d103a8f5e2c7b1`,
    };

    onSaveLotRecord(newLot);
    setSaveNotice(
      isOffline
        ? `${nextLotCode} tersimpan aman di antrean memori lokal.`
        : `${nextLotCode} berhasil disimpan & disinkronkan ke Label QR dan Dashboard Eksportir.`
    );
    setTimeout(() => setSaveNotice(''), 4500);
  };

  // Slider background gradient reflecting <=12.5% green zone vs >12.5% amber/red zone
  const thresholdPct = ((12.5 - 9.0) / (16.0 - 9.0)) * 100; // 50%

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Offline / Online Interactive Mode Banner */}
      <section
        className={`rounded-2xl border p-3 transition-colors ${
          isOffline
            ? 'bg-[#FEF3C7]/85 border-[#F59E0B]/40'
            : 'bg-[#E8F3EC] border-[#BCE0C9]'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isOffline ? 'bg-[#FDE68A] text-[#92400E]' : 'bg-white text-[#15803D]'
              }`}
            >
              {isOffline ? <CloudOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-display text-[13px] font-bold text-[#1A241E]">
                  {isOffline ? 'Mode Offline-First Aktif' : 'Terhubung ke Jaringan (Online)'}
                </p>
              </div>
              <p className="text-[11.5px] text-[#526058] leading-snug">
                {isOffline
                  ? `${queue.length} catatan tersimpan aman di memori lokal`
                  : queue.length > 0
                  ? `${queue.length} catatan antrean siap disinkronkan`
                  : 'Semua catatan mutu telah tersinkron dengan server'}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isOffline) {
                  onToggleOffline();
                } else if (queue.length > 0) {
                  onSyncQueue();
                } else {
                  onToggleOffline();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6F4E37] hover:bg-[#5A3E2B] text-white px-3 py-1.5 text-[11.5px] font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isOffline ? 'Aktifkan & Sinkron' : queue.length > 0 ? 'Sinkronkan' : 'Simulasi Offline'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Station Banner Card (SVG Editorial Illustration of Pos Pantau Pegunungan Ijen) */}
      <section className="relative rounded-2xl overflow-hidden h-[126px] border border-[#2C4235] shadow-sm bg-[#1B4332]">
        <svg viewBox="0 0 400 130" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ijenSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#264D3B" />
              <stop offset="100%" stopColor="#143326" />
            </linearGradient>
          </defs>
          <rect width="400" height="130" fill="url(#ijenSky)" />
          {/* Mountain silhouettes */}
          <path d="M0 95 L70 42 L150 88 L245 30 L335 78 L400 50 L400 130 L0 130 Z" fill="#1F4A37" opacity="0.85" />
          <path d="M0 108 L95 68 L195 102 L295 58 L400 92 L400 130 L0 130 Z" fill="#183A2B" />
          {/* Stylized Burlap Coffee Sacks */}
          <g transform="translate(22, 34)" opacity="0.55">
            <rect x="0" y="10" width="46" height="58" rx="10" fill="#8C6D4F" />
            <rect x="52" y="18" width="44" height="50" rx="10" fill="#7A5D41" />
            <text x="8" y="34" fill="#FAF7F2" fontSize="6" fontFamily="monospace" fontWeight="bold">NUSATRACE</text>
            <text x="8" y="43" fill="#FAF7F2" fontSize="5" fontFamily="monospace">LOT IJEN</text>
          </g>
          {/* Coffee Cherries / Beans Illustration Right */}
          <g transform="translate(295, 22)" opacity="0.35">
            <ellipse cx="26" cy="24" rx="16" ry="11" transform="rotate(-25 26 24)" fill="#C69C6D" />
            <ellipse cx="62" cy="40" rx="14" ry="10" transform="rotate(15 62 40)" fill="#B6895B" />
          </g>
        </svg>
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
        <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold tracking-wider uppercase text-[#FDE68A]">
              TITIK KUMPUL GAPOKTAN #04
            </p>
            <h2 className="font-display text-[17px] font-bold text-white leading-tight">
              Pos Pantau Pegunungan Ijen
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 backdrop-blur-xs border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white shrink-0">
            <MapPin className="w-3 h-3 text-[#86EFAC]" />
            <span>850 m dpl</span>
          </span>
        </div>
      </section>

      {/* Main Quality Form Card */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#E6E0D4] p-4 shadow-[0_1px_3px_rgba(27,67,50,0.04)] space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-[17px] font-bold text-[#1A241E] leading-snug">
              Input Mutu Panen Titik Kumpul
            </h3>
            <p className="text-[12px] text-[#526058] mt-0.5">
              Formulir inspeksi kualitas lot biji kopi pra-kemas
            </p>
          </div>
          <span className="px-2 py-1 rounded-lg bg-[#FAF7F2] border border-[#E6E0D4] font-mono text-[10.5px] font-bold text-[#1B4332] shrink-0">
            {nextLotCode}
          </span>
        </div>

        {/* Farmer / Kebun Sumber Dropdown */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-semibold text-[#1A241E]">
              Petani / Kebun Sumber
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#E8F3EC] px-2 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" />
              Terverifikasi GPS
            </span>
          </div>
          <div className="relative">
            <select
              value={activeFarm?.id ?? ''}
              onChange={(e) => onSelectFarmId(e.target.value)}
              className="w-full appearance-none rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] pl-3.5 pr-9 py-2.5 text-[13px] font-semibold text-[#1A241E] focus:outline-none focus:border-[#1B4332] cursor-pointer"
            >
              {farms.map((farm) => (
                <option key={farm.id} value={farm.id}>
                  {farm.farmerName} — {farm.areaHa.toFixed(2).replace('.', ',')} Ha · {farm.polygonCode}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#526058] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Varietas & Metode Olah */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-semibold text-[#1A241E] mb-1.5">
              Varietas Kopi
            </label>
            <div className="relative">
              <Sprout className="w-4 h-4 text-[#1B4332] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={variety}
                onChange={(e) => setVariety(e.target.value as 'Arabika' | 'Robusta')}
                className="w-full appearance-none rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] pl-9 pr-7 py-2.5 text-[13px] font-semibold text-[#1A241E] focus:outline-none focus:border-[#1B4332] cursor-pointer"
              >
                <option value="Arabika">Arabika</option>
                <option value="Robusta">Robusta</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#526058] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#1A241E] mb-1.5">
              Metode Olah
            </label>
            <div className="relative">
              <Droplets className="w-4 h-4 text-[#6F4E37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={processMethod}
                onChange={(e) =>
                  setProcessMethod(e.target.value as 'Full Wash' | 'Natural' | 'Honey')
                }
                className="w-full appearance-none rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] pl-9 pr-7 py-2.5 text-[13px] font-semibold text-[#1A241E] focus:outline-none focus:border-[#1B4332] cursor-pointer"
              >
                <option value="Full Wash">Full Wash</option>
                <option value="Natural">Natural</option>
                <option value="Honey">Honey</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#526058] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Interactive Moisture Meter Slider (SNI 2907:2008) */}
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6E0D4] p-3.5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-display text-[13.5px] font-bold text-[#1A241E]">
                Kadar Air Biji Kopi
              </h4>
              <p className="text-[11px] text-[#526058]">Alat Ukur Kadar Air Digital</p>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[#E8F3EC] text-[#15803D] text-[10.5px] font-semibold">
              Terkalibrasi
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {moistureStatus.tone === 'green' ? (
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
              ) : (
                <AlertCircle className={`w-4 h-4 ${moistureStatus.textColor}`} />
              )}
              <span className={`text-[13px] font-bold ${moistureStatus.textColor}`}>
                {moistureStatus.label}
              </span>
            </div>
            <div className={`font-mono text-[32px] font-bold leading-none tabular-nums ${moistureStatus.textColor}`}>
              {moisturePct.toFixed(1).replace('.', ',')}
              <span className="text-[18px] ml-0.5">%</span>
            </div>
          </div>

          <div className="relative pt-1">
            <input
              type="range"
              min="9.0"
              max="16.0"
              step="0.1"
              value={moisturePct}
              onChange={(e) => setMoisturePct(parseFloat(e.target.value))}
              aria-label="Slider Kadar Air Biji Kopi"
              className="w-full moisture-slider"
              style={{
                background: `linear-gradient(to right, #16A34A 0%, #16A34A ${thresholdPct}%, #F59E0B ${thresholdPct}%, #EF4444 100%)`,
              }}
            />
            <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-mono text-[#526058]">
              <span>Min. 9%</span>
              <span className="font-bold text-[#1A241E]">Maks. 12,5% (SNI 2907:2008)</span>
              <span>16%</span>
            </div>
          </div>

          <div
            className={`rounded-xl border p-2.5 flex items-start gap-2 transition-colors ${moistureStatus.boxBg} ${moistureStatus.boxBorder}`}
          >
            {moistureStatus.tone === 'green' ? (
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${moistureStatus.textColor}`} />
            )}
            <div>
              <p className={`text-[12px] font-bold ${moistureStatus.textColor}`}>
                {moistureStatus.badge}
              </p>
              <p className="text-[11px] text-[#374151] leading-snug mt-0.5">
                {moistureStatus.desc}
              </p>
            </div>
          </div>
        </div>

        {/* Bobot Bersih Green Bean */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-semibold text-[#1A241E]">
              Bobot Bersih Biji Kopi Hijau (Kg)
            </label>
            <span className="text-[11px] text-[#526058]">Timbangan Digital #02</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] px-3 py-2">
            <Scale className="w-4 h-4 text-[#6F4E37] shrink-0" />
            <input
              type="number"
              min="50"
              max="5000"
              step="10"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full bg-transparent font-mono text-lg font-bold text-[#1A241E] tabular-nums focus:outline-none"
            />
            <span className="px-2.5 py-1 rounded-lg bg-[#EAE4D8] text-[#1A241E] text-xs font-bold shrink-0">
              Kg ({Math.max(1, Math.ceil((weightKg || 0) / 60))} Karung)
            </span>
          </div>
        </div>

        {/* 3 Mini Spec Boxes */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-2 text-center">
            <p className="text-[9.5px] font-bold tracking-wide text-[#5F6C64] uppercase">
              Defect Triase
            </p>
            <select
              value={defectGrade}
              onChange={(e) => setDefectGrade(e.target.value)}
              className="mt-1 w-full bg-transparent text-center text-[12px] font-bold text-[#1A241E] focus:outline-none cursor-pointer"
            >
              <option value="Mutu 1">Mutu 1</option>
              <option value="Mutu 2">Mutu 2</option>
            </select>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-2 text-center">
            <p className="text-[9.5px] font-bold tracking-wide text-[#5F6C64] uppercase">
              Ukuran Biji
            </p>
            <select
              value={beanSize}
              onChange={(e) => setBeanSize(e.target.value)}
              className="mt-1 w-full bg-transparent text-center text-[12px] font-bold text-[#1A241E] font-mono focus:outline-none cursor-pointer"
            >
              <option value="> 6,5 mm">&gt; 6,5 mm</option>
              <option value="5,5 - 6,5 mm">5,5-6,5</option>
            </select>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-2 text-center">
            <p className="text-[9.5px] font-bold tracking-wide text-[#5F6C64] uppercase">
              Bau Asing
            </p>
            <select
              value={foreignOdor}
              onChange={(e) => setForeignOdor(e.target.value)}
              className={`mt-1 w-full bg-transparent text-center text-[12px] font-bold focus:outline-none cursor-pointer ${
                foreignOdor.startsWith('Nihil') ? 'text-[#15803D]' : 'text-[#DC2626]'
              }`}
            >
              <option value="Nihil (Bersih)">Nihil (Bersih)</option>
              <option value="Terdeteksi">Terdeteksi</option>
            </select>
          </div>
        </div>

        {saveNotice && (
          <div className="rounded-xl bg-[#E8F3EC] border border-[#BCE0C9] px-3 py-2 text-[12px] font-semibold text-[#1B4332] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
            <span>{saveNotice}</span>
          </div>
        )}

        <button
          type="submit"
          className="w-full h-12 rounded-xl bg-[#1B4332] hover:bg-[#133124] text-white font-semibold text-[13.5px] flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>
            {isOffline
              ? 'Simpan Data Mutu ke Memori Lokal'
              : 'Simpan & Sinkronkan Catatan Lot'}
          </span>
        </button>

        <p className="text-center text-[11px] text-[#5F6C64]">
          Data otomatis diberi stempel waktu dan dienkripsi lokal.
        </p>
      </form>
    </div>
  );
};
