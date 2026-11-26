import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Crosshair,
  Info,
  MapPin,
  Minus,
  Navigation,
  Plus,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { FarmPlot } from '../../types';

interface Screen1PetaKebunProps {
  farms: FarmPlot[];
  onAddFarm: (farm: FarmPlot) => void;
  onSelectFarmForQuality: (farmId: string) => void;
}

export const Screen1PetaKebun: React.FC<Screen1PetaKebunProps> = ({
  farms,
  onAddFarm,
  onSelectFarmForQuality,
}) => {
  const [selectedFarmId, setSelectedFarmId] = useState<string>(farms[0]?.id ?? 'farm-1');
  const [zoom, setZoom] = useState<number>(1);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Farm Modal State
  const [farmerName, setFarmerName] = useState('');
  const [gapoktan, setGapoktan] = useState('Gapoktan Sindoro Makmur');
  const [areaHa, setAreaHa] = useState('0.90');
  const [latStr, setLatStr] = useState('-7.319842');
  const [lngStr, setLngStr] = useState('110.057415');
  const [forestType, setForestType] = useState<'apl_clear' | 'check_gis'>('apl_clear');
  const [uupdpConsent, setUupdpConsent] = useState(false);
  const [formError, setFormError] = useState('');

  const selectedFarm = farms.find((f) => f.id === selectedFarmId) || farms[0];

  const handleRandomizeGps = () => {
    const isNearKph = Math.random() < 0.25;
    const newLat = -7.315 - Math.random() * 0.016;
    const newLng = isNearKph ? 110.047 + Math.random() * 0.003 : 110.053 + Math.random() * 0.009;
    setLatStr(newLat.toFixed(6));
    setLngStr(newLng.toFixed(6));
    setForestType(isNearKph ? 'check_gis' : 'apl_clear');
  };

  const handleSubmitFarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmerName.trim()) {
      setFormError('Nama petani wajib diisi.');
      return;
    }
    const parsedArea = parseFloat(areaHa);
    if (isNaN(parsedArea) || parsedArea <= 0 || parsedArea > 4) {
      setFormError('Luas kebun petani rakyat harus antara 0,10 Ha hingga 4,00 Ha (aturan 1 titik GPS).');
      return;
    }
    if (!uupdpConsent) {
      setFormError('Persetujuan pencatatan data UU PDP wajib dicentang oleh petani.');
      return;
    }

    const nextNum = farms.length + 1;
    const code = `PET-${String(nextNum).padStart(2, '0')}`;
    const lat = Number(parseFloat(latStr).toFixed(6)) || -7.319842;
    const lng = Number(parseFloat(lngStr).toFixed(6)) || 110.057415;

    const newFarm: FarmPlot = {
      id: `farm-${Date.now()}`,
      code,
      farmerName: farmerName.trim(),
      ktpTaniId: `KTP-Tani #0${240 + nextNum}`,
      gapoktan,
      region: gapoktan.includes('Sumbing') ? 'Magelang, Jateng' : 'Temanggung, Jateng',
      areaHa: Number(parsedArea.toFixed(2)),
      lat,
      lng,
      elevationMdpl: 1390 + Math.floor(Math.random() * 90),
      accuracyMeters: Number((2.5 + Math.random() * 1.4).toFixed(1)),
      forestStatus: forestType,
      polygonCode: forestType === 'apl_clear' ? `Poligon APL-0${65 + nextNum}` : `Batas KPH-0${15 + nextNum}`,
      verifiedDate: forestType === 'apl_clear' ? 'Baru Terdata' : 'Perlu Verifikasi Lapangan',
      uupdpConsent: true,
      uupdpConsentTime: 'Baru saja (Simulasi)',
      mapX: forestType === 'apl_clear' ? 42 + ((nextNum * 13) % 42) : 18 + ((nextNum * 7) % 14),
      mapY: 28 + ((nextNum * 17) % 48),
    };

    onAddFarm(newFarm);
    setSelectedFarmId(newFarm.id);
    setFarmerName('');
    setUupdpConsent(false);
    setFormError('');
    setShowAddModal(false);
  };

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Info Card: Pemetaan Titik Kebun */}
      <section className="bg-white rounded-2xl border border-[#E6E0D4] p-4 shadow-[0_1px_3px_rgba(27,67,50,0.04)]">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F7EDE2] text-[#A45D27] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[15px] font-bold text-[#1A241E] leading-snug">
              Pemetaan Titik Kebun
            </h2>
            <p className="text-[12.5px] text-[#526058] leading-relaxed mt-1">
              Kebun ≤ 4 Ha cukup 1 titik GPS (≥ 6 desimal). Data dicatat dengan persetujuan petani sesuai UU Perlindungan Data Pribadi (UU PDP).
            </p>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-[#F0EAE0] flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3EC] text-[#15803D] px-2.5 py-1 text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Persetujuan Petani Aktif</span>
          </span>
          <span className="text-[10px] font-bold tracking-wider text-[#5F6C64] uppercase">
            SESUAI STANDAR EUDR
          </span>
        </div>
      </section>

      {/* Interactive Topographic Map */}
      <section className="relative rounded-2xl border border-[#DCE5DC] overflow-hidden bg-[#E5EDE4] shadow-sm">
        <div className="relative h-[265px] w-full overflow-hidden select-none">
          {/* Zoomable Map Canvas */}
          <div
            className="absolute inset-0 transition-transform duration-200 ease-out origin-center"
            style={{ transform: `scale(${zoom})` }}
          >
            <svg
              viewBox="0 0 400 280"
              className="w-full h-full object-cover"
              preserveAspectRatio="xMidYMid slice"
            >
              {/* Base APL Land (Right) */}
              <rect width="400" height="280" fill="#DFECE0" />
              {/* Forest / KPH Zone (Left) */}
              <path
                d="M 0 0 L 145 0 C 138 65, 118 140, 102 280 L 0 280 Z"
                fill="#EDEAE0"
              />
              {/* Subtle Topographic Contours */}
              <path
                d="M 20 30 Q 120 75 210 40 T 390 85"
                fill="none"
                stroke="#C9D7CA"
                strokeWidth="1.2"
              />
              <path
                d="M -10 110 Q 130 140 240 105 T 410 150"
                fill="none"
                stroke="#C9D7CA"
                strokeWidth="1.2"
              />
              <path
                d="M 10 190 Q 150 220 260 175 T 400 225"
                fill="none"
                stroke="#C9D7CA"
                strokeWidth="1.2"
              />
              <path
                d="M 210 0 Q 250 110 225 280"
                fill="none"
                stroke="#F5F8F4"
                strokeWidth="3.5"
                opacity="0.7"
              />
              <path
                d="M 140 150 Q 260 120 390 165"
                fill="none"
                stroke="#F5F8F4"
                strokeWidth="2.5"
                opacity="0.6"
              />
              {/* Dashed KPH Boundary Line */}
              <path
                d="M 145 0 C 138 65, 118 140, 102 280"
                fill="none"
                stroke="#8D6E53"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
            </svg>

            {/* Zone Labels */}
            <div className="absolute top-12 left-4 px-2 py-0.5 rounded bg-white/80 backdrop-blur-xs border border-[#D8CBB8] text-[10px] font-semibold text-[#6F4E37] shadow-2xs pointer-events-none">
              Batas Kawasan Hutan (KPH)
            </div>
            <div className="absolute top-12 right-14 px-2 py-0.5 rounded bg-[#E8F3EC]/90 border border-[#BFE0CA] text-[10px] font-semibold text-[#1B4332] pointer-events-none">
              Zona APL (Kebun Rakyat)
            </div>

            {/* Interactive Farm Pins */}
            {farms.map((farm) => {
              const isSelected = farm.id === selectedFarm?.id;
              const isCheckGis = farm.forestStatus === 'check_gis';
              return (
                <button
                  key={farm.id}
                  type="button"
                  onClick={() => setSelectedFarmId(farm.id)}
                  style={{ left: `${farm.mapX}%`, top: `${farm.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer focus:outline-none z-10"
                  aria-label={`Pilih pin ${farm.code} - ${farm.farmerName}`}
                >
                  <span
                    className={`mb-1 px-2 py-0.5 rounded-md text-[10px] font-bold shadow-sm whitespace-nowrap transition-transform ${
                      isSelected
                        ? 'bg-[#1B4332] text-white scale-105'
                        : 'bg-white/95 text-[#1A241E] border border-[#DCE3DC]'
                    }`}
                  >
                    {farm.code}{' '}
                    <span className={isCheckGis && !isSelected ? 'text-[#D97706]' : 'font-normal opacity-80'}>
                      {isCheckGis ? 'Cek GIS' : `(${farm.areaHa.toFixed(2).replace('.', ',')} Ha)`}
                    </span>
                  </span>
                  {isCheckGis ? (
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 transition-transform ${
                        isSelected
                          ? 'bg-[#D97706] text-white border-white scale-110'
                          : 'bg-[#FEF3C7] text-[#D97706] border-[#F59E0B] group-hover:scale-105'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                  ) : (
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 transition-transform ${
                        isSelected
                          ? 'bg-[#1B4332] text-white border-white scale-110 ring-4 ring-[#1B4332]/20'
                          : 'bg-white text-[#1B4332] border-[#1B4332] group-hover:scale-105'
                      }`}
                    >
                      <MapPin className="w-4 h-4" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Top-left GPS Accuracy Pill */}
          <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#1A241E] shadow-sm border border-[#E6E0D4]">
            <Crosshair className="w-3.5 h-3.5 text-[#15803D]" />
            <span className="tabular-nums">Akurasi ±{selectedFarm?.accuracyMeters ?? 3.2}m</span>
          </div>

          {/* Top-right Zoom Controls */}
          <div className="absolute top-3 right-3 z-20 flex flex-col rounded-xl bg-white/95 shadow-sm border border-[#E6E0D4] overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.25).toFixed(2))))}
              className="w-9 h-9 flex items-center justify-center text-[#1A241E] hover:bg-[#FAF7F2] border-b border-[#E6E0D4] cursor-pointer"
              aria-label="Perbesar peta"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              className="w-9 h-9 flex items-center justify-center text-[#1A241E] hover:bg-[#FAF7F2] cursor-pointer"
              aria-label="Perkecil peta"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>

          {/* Floating Bottom Map CTA */}
          <div className="absolute bottom-3 left-3 right-3 z-20">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="w-full h-11 rounded-xl bg-[#1B4332] hover:bg-[#133124] text-white font-semibold text-[13px] flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              <span>+ Tandai Titik Kebun (GPS)</span>
            </button>
          </div>
        </div>

        {/* Selected Pin Detail Strip */}
        {selectedFarm && (
          <div className="bg-white border-t border-[#DCE5DC] p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#E8F3EC] text-[#1B4332]">
                    {selectedFarm.code}
                  </span>
                  <h3 className="font-display text-sm font-bold text-[#1A241E]">
                    {selectedFarm.farmerName}
                  </h3>
                </div>
                <p className="text-[12px] text-[#526058] mt-1">
                  {selectedFarm.gapoktan} · {selectedFarm.areaHa.toFixed(2).replace('.', ',')} Ha ({selectedFarm.polygonCode})
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectFarmForQuality(selectedFarm.id)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#1B4332] text-white px-2.5 py-1.5 text-[11px] font-semibold hover:bg-[#133124] transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>Catat Mutu</span>
              </button>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] bg-[#FAF7F2] rounded-lg px-2.5 py-1.5 border border-[#EDE7DC]">
              <span className="font-mono font-semibold text-[#1A241E] tabular-nums">
                {selectedFarm.lat.toFixed(6)}, {selectedFarm.lng.toFixed(6)}
              </span>
              <span className="text-[#526058]">
                {selectedFarm.elevationMdpl} mdpl · UU PDP OK
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Kebun Terdata List */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[15px] font-bold text-[#1A241E]">
              Kebun Terdata
            </h2>
            <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#ECE7DD] text-[#1A241E] text-[11px] font-bold tabular-nums">
              {farms.length}
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-[#FDE68A]/60 text-[#92400E] text-[11px] font-semibold">
            Data Ilustrasi
          </span>
        </div>

        <div className="space-y-2.5">
          {farms.map((farm) => {
            const isSelected = farm.id === selectedFarm?.id;
            const isClear = farm.forestStatus === 'apl_clear';
            return (
              <button
                key={farm.id}
                type="button"
                onClick={() => setSelectedFarmId(farm.id)}
                className={`w-full text-left bg-white rounded-2xl border p-3.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#1B4332] ring-2 ring-[#1B4332]/12 shadow-sm'
                    : 'border-[#E6E0D4] hover:border-[#C9BFA9]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-bold text-[14px] text-[#1A241E]">
                      {farm.farmerName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold ${
                        isClear
                          ? 'bg-[#E8F3EC] text-[#1B4332]'
                          : 'bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      {farm.code}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                      isClear
                        ? 'bg-[#E8F3EC] text-[#15803D]'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                    }`}
                  >
                    {isClear ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Info className="w-3 h-3" />
                    )}
                    <span>
                      {isClear ? 'Lolos Cek Kawasan Hutan (APL)' : 'Perlu Cek Batas GIS'}
                    </span>
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#526058]">
                  <Users className="w-3.5 h-3.5 text-[#6F4E37] shrink-0" />
                  <span>{farm.gapoktan}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#1A241E] tabular-nums">
                    {farm.areaHa.toFixed(2).replace('.', ',')} Ha
                  </span>
                  <span className="text-[11px] text-[#6F7A73]">(≤ 4 Ha)</span>
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#F3EFE7] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[11.5px] bg-[#F7F4EE] px-2 py-0.5 rounded text-[#1A241E] tabular-nums">
                    <MapPin className="w-3 h-3 text-[#5F6C64]" />
                    {farm.lat.toFixed(6)}, {farm.lng.toFixed(6)}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      isClear ? 'text-[#5F6C64]' : 'text-[#D97706]'
                    }`}
                  >
                    {isClear ? `Verifikasi: ${farm.verifiedDate}` : farm.verifiedDate}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Modal Tambah Titik Kebun (GPS + Persetujuan UU PDP) */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-add-farm-title"
        >
          <div className="bg-[#FAF7F2] w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-[#E6E0D4] shadow-xl overflow-hidden">
            <div className="bg-[#1B4332] text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4" />
                <h3 id="modal-add-farm-title" className="font-display text-sm font-bold">
                  Tambah Titik Kebun Baru (GPS)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitFarm} className="p-4 space-y-3.5 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-[#1A241E] mb-1">
                  Nama Petani Kopi
                </label>
                <input
                  type="text"
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  placeholder="Contoh: Pak Budi Santoso"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D8D0C2] text-sm focus:outline-none focus:border-[#1B4332]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1A241E] mb-1">
                    Gapoktan Asal
                  </label>
                  <select
                    value={gapoktan}
                    onChange={(e) => setGapoktan(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl bg-white border border-[#D8D0C2] text-xs font-medium focus:outline-none focus:border-[#1B4332]"
                  >
                    <option value="Gapoktan Sindoro Makmur">Sindoro Makmur</option>
                    <option value="Gapoktan Sumbing Lestari">Sumbing Lestari</option>
                    <option value="Gapoktan Ijen Sejahtera">Ijen Sejahtera</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A241E] mb-1">
                    Luas Lahan (Ha, ≤ 4 Ha)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    max="4.0"
                    value={areaHa}
                    onChange={(e) => setAreaHa(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#D8D0C2] text-sm font-mono tabular-nums focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#E6E0D4] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1A241E]">
                    Koordinat GPS (6 Desimal WGS 84)
                  </span>
                  <button
                    type="button"
                    onClick={handleRandomizeGps}
                    className="text-[11px] font-semibold text-[#1B4332] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Crosshair className="w-3 h-3" />
                    <span>Ambil Titik Baru</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={latStr}
                    onChange={(e) => setLatStr(e.target.value)}
                    className="h-9 px-2.5 rounded-lg bg-[#FAF7F2] border border-[#E6E0D4] font-mono text-xs tabular-nums"
                  />
                  <input
                    type="text"
                    value={lngStr}
                    onChange={(e) => setLngStr(e.target.value)}
                    className="h-9 px-2.5 rounded-lg bg-[#FAF7F2] border border-[#E6E0D4] font-mono text-xs tabular-nums"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="text-[#526058]">Hasil Cek Tumpang Tindih GIS:</span>
                  <span
                    className={`font-semibold ${
                      forestType === 'apl_clear' ? 'text-[#15803D]' : 'text-[#D97706]'
                    }`}
                  >
                    {forestType === 'apl_clear'
                      ? 'Lolos Cek Kawasan Hutan (APL)'
                      : 'Perlu Cek Batas GIS'}
                  </span>
                </div>
              </div>

              {/* UU PDP Consent Checkbox */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#E8F3EC]/65 border border-[#C3DFCC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={uupdpConsent}
                  onChange={(e) => setUupdpConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#1B4332] rounded cursor-pointer"
                />
                <span className="text-[11.5px] text-[#1A241E] leading-relaxed">
                  <strong>Persetujuan Data (UU PDP No. 27/2022):</strong> Petani menyetujui pencatatan titik GPS dan identitas kebun untuk uji tuntas rantai pasok kopi ekspor.
                </span>
              </label>

              {formError && (
                <p className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 h-11 rounded-xl border border-[#D8D0C2] bg-white text-[#1A241E] text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!uupdpConsent}
                  className={`flex-[2] h-11 rounded-xl text-white text-xs font-semibold transition-colors cursor-pointer ${
                    uupdpConsent
                      ? 'bg-[#1B4332] hover:bg-[#133124]'
                      : 'bg-[#94A39B] cursor-not-allowed'
                  }`}
                >
                  Simpan Titik Kebun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
