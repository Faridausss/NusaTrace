import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bluetooth,
  CheckCircle2,
  ChevronDown,
  Coffee,
  Droplets,
  FileBadge2,
  MapPin,
  Printer,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CoffeeLot } from '../../types';
import { QrCodeSvg } from '../QrCodeSvg';

interface Screen3LabelQrProps {
  lots: CoffeeLot[];
  selectedLotId: string;
  onSelectLotId: (id: string) => void;
  onDispatchToExporter: (lotId: string) => void;
}

export const Screen3LabelQr: React.FC<Screen3LabelQrProps> = ({
  lots,
  selectedLotId,
  onSelectLotId,
  onDispatchToExporter,
}) => {
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [dispatchMessage, setDispatchMessage] = useState('');

  const selectedLot = lots.find((l) => l.id === selectedLotId) || lots[0];
  if (!selectedLot) return null;

  const isAplClear = selectedLot.forestStatus === 'apl_clear';
  const isMoistureOk = selectedLot.moisturePct <= 12.5;
  const isReady = selectedLot.status === 'siap_uji_tuntas';

  const handleDispatch = () => {
    onDispatchToExporter(selectedLot.id);
    setDispatchMessage(
      `Paket KTP Digital ${selectedLot.lotCode} dikirim ke Portal Eksportir PT Kopi Nusantara.`
    );
    setTimeout(() => setDispatchMessage(''), 4000);
  };

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Selector Card */}
      <section className="bg-white rounded-2xl border border-[#E6E0D4] p-3.5 shadow-[0_1px_3px_rgba(27,67,50,0.04)] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-bold tracking-wider text-[#5F6C64] uppercase">
            PILIH LOT KARUNG KOPI
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EC] text-[#15803D] px-2.5 py-0.5 text-[11px] font-semibold">
            {lots.length} Lot Aktif
          </span>
        </div>

        <div className="relative flex items-center gap-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] px-3 py-2">
          <div className="w-9 h-9 rounded-lg bg-[#F0E6DA] text-[#6F4E37] flex items-center justify-center shrink-0">
            <Coffee className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <select
              aria-label="Pilih Lot Karung Kopi"
              value={selectedLot.id}
              onChange={(e) => onSelectLotId(e.target.value)}
              className="w-full appearance-none bg-transparent font-display text-[13.5px] font-bold text-[#1A241E] pr-6 focus:outline-none cursor-pointer truncate"
            >
              {lots.map((lot) => (
                <option key={lot.id} value={lot.id}>
                  {lot.lotCode} · {lot.variety} {lot.processMethod} ({lot.farmerName})
                </option>
              ))}
            </select>
            <p className="text-[11.5px] text-[#526058] truncate">
              {selectedLot.farmerName} · {selectedLot.sacksCount} Karung ({selectedLot.weightKg.toLocaleString('id-ID')} Kg)
            </p>
          </div>
          <ChevronDown className="w-4 h-4 text-[#526058] shrink-0 pointer-events-none" />
        </div>
      </section>

      {/* KTP Digital Kopi Ticket */}
      <section className="relative bg-white rounded-3xl border border-[#E2DDD2] shadow-md overflow-hidden">
        {/* Ticket Top Notch */}
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#FAF7F2] border border-[#E2DDD2] z-10" />

        {/* Forest Green Header */}
        <div className="bg-[#1B4332] text-white px-4 pt-5 pb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#A7F3D0]" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="font-display text-[13px] font-bold tracking-wide leading-tight">
                KTP DIGITAL KOPI
              </p>
              <p className="text-[9.5px] tracking-wider text-[#B7D7C5] uppercase mt-0.5">
                PASPOR KETELUSURAN LOT · NUSATRACE
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold shrink-0 border ${
              isAplClear
                ? 'bg-[#255A43] text-[#D1FAE5] border-white/15'
                : 'bg-[#78350F] text-[#FDE68A] border-[#F59E0B]/40'
            }`}
          >
            {isAplClear ? <ShieldCheck className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
            <span>{isAplClear ? 'Lolos Cek Kawasan Hutan (APL)' : 'Perlu Cek Batas GIS'}</span>
          </span>
        </div>

        {/* Ticket Body */}
        <div className="p-4 space-y-4">
          {/* QR Code & Lot ID */}
          <div className="flex flex-col items-center text-center pt-1">
            <QrCodeSvg value={selectedLot.lotCode} size={172} />

            <h3 className="font-mono text-[20px] font-bold tracking-wider text-[#1A241E] mt-3 tabular-nums">
              {selectedLot.lotCode}
            </h3>

            <span
              className={`mt-1.5 inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[10.5px] font-bold tracking-wide uppercase ${
                isReady
                  ? 'bg-[#F7EDE2] text-[#6F4E37]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              <FileBadge2 className="w-3.5 h-3.5" />
              <span>
                {isReady
                  ? 'SIAP UJI TUNTAS & TERSINKRON'
                  : 'MENUNGGU VERIFIKASI GIS / JEMUR'}
              </span>
            </span>
          </div>

          {/* 2x2 Summary Info Box */}
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#EDE7DC] p-3.5 grid grid-cols-2 gap-y-3 gap-x-3">
            <div>
              <p className="text-[11px] text-[#5F6C64]">Gapoktan Asal</p>
              <p className="font-display text-[13px] font-bold text-[#1A241E] mt-0.5">
                {selectedLot.gapoktan.replace('Gapoktan ', '')}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#5F6C64]">Tanggal Panen</p>
              <p className="font-display text-[13px] font-bold text-[#1A241E] mt-0.5 tabular-nums">
                {selectedLot.harvestDate}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#5F6C64]">Varietas & Olah</p>
              <p className="font-display text-[13px] font-bold text-[#1A241E] mt-0.5">
                {selectedLot.variety} · {selectedLot.processMethod}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#5F6C64]">Bobot Total</p>
              <p className="font-display text-[13px] font-bold text-[#1A241E] mt-0.5 tabular-nums">
                {selectedLot.weightKg.toLocaleString('id-ID')} Kg ({selectedLot.sacksCount} Karung)
              </p>
            </div>
          </div>

          {/* Kadar Air & Skor SCA Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <div
              className={`rounded-2xl border p-3 ${
                isMoistureOk
                  ? 'bg-[#EDF7F0] border-[#CDE6D5]'
                  : 'bg-[#FEF3C7] border-[#FCD34D]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-[#526058]">
                <span>Kadar Air (SNI)</span>
                <Droplets className={`w-3.5 h-3.5 ${isMoistureOk ? 'text-[#15803D]' : 'text-[#B45309]'}`} />
              </div>
              <p
                className={`font-mono text-[24px] font-bold mt-1 tabular-nums leading-tight ${
                  isMoistureOk ? 'text-[#15803D]' : 'text-[#B45309]'
                }`}
              >
                {selectedLot.moisturePct.toFixed(1).replace('.', ',')}%
              </p>
              <p
                className={`text-[11px] font-semibold mt-1 ${
                  isMoistureOk ? 'text-[#15803D]' : 'text-[#B45309]'
                }`}
              >
                {isMoistureOk ? 'Kering Optimal' : 'Perlu Jemur (> 12,5%)'}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF2EA] border border-[#EADBC8] p-3">
              <div className="flex items-center justify-between text-[11px] text-[#6F4E37]">
                <span>Skor SCA Mutu</span>
                <Award className="w-3.5 h-3.5 text-[#A45D27]" />
              </div>
              <p className="font-mono text-[24px] font-bold text-[#6F4E37] mt-1 tabular-nums leading-tight">
                {selectedLot.scaScore.toFixed(2).replace('.', ',')}
              </p>
              <p className="text-[11px] font-semibold text-[#A45D27] mt-1">
                {selectedLot.gradeLabel}
              </p>
            </div>
          </div>

          {/* GPS & UU PDP Verification Strip */}
          <div className="rounded-xl bg-[#F7F4EE] border border-[#EAE4D8] px-3 py-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#E8F3EC] text-[#1B4332] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11.5px] font-bold text-[#1A241E] tabular-nums">
                {selectedLot.lat.toFixed(6)}, {selectedLot.lng.toFixed(6)}{' '}
                <span className="font-sans font-normal text-[#526058]">(≤ 4 Ha)</span>
              </p>
              <p className="text-[11px] text-[#526058]">
                Akurasi ±{selectedLot.accuracyMeters}m · Persetujuan UU PDP & Siap Uji Tuntas
              </p>
            </div>
          </div>

          {/* Perforated Ticket Line */}
          <div className="border-t-2 border-dashed border-[#E6E0D4] pt-1" />
        </div>
      </section>

      {dispatchMessage && (
        <div className="rounded-xl bg-[#E8F3EC] border border-[#BCE0C9] px-3.5 py-2.5 text-[12px] font-semibold text-[#1B4332] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>{dispatchMessage}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setShowPrintModal(true)}
          className="h-11 rounded-xl bg-white hover:bg-[#F5F1E8] border border-[#D8D0C2] text-[#1A241E] font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Stiker QR</span>
        </button>

        <button
          type="button"
          onClick={handleDispatch}
          className="h-11 rounded-xl bg-[#1B4332] hover:bg-[#133124] text-white font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>{selectedLot.dispatchedToExporter ? 'Terkirim Eksportir' : 'Kirim Eksportir'}</span>
        </button>
      </div>

      <p className="text-center text-[11px] text-[#5F6C64] flex items-center justify-center gap-1.5 pb-1">
        <Bluetooth className="w-3.5 h-3.5 text-[#1B4332]" />
        <span>Printer Thermal Mini Terhubung (BT: POS-5802)</span>
      </p>

      {/* Thermal 58mm Sticker Preview Modal */}
      {showPrintModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="thermal-preview-title"
        >
          <div className="bg-[#FAF7F2] w-full max-w-xs rounded-2xl border border-[#E6E0D4] shadow-xl overflow-hidden">
            <div className="bg-[#1B4332] text-white px-4 py-3 flex items-center justify-between">
              <h4 id="thermal-preview-title" className="font-display text-sm font-bold">
                Pratinjau Stiker Thermal 58mm
              </h4>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex flex-col items-center">
              <div className="w-full bg-white border-2 border-dashed border-[#CBD5E1] rounded-xl p-4 text-center space-y-2.5">
                <p className="font-display text-xs font-extrabold tracking-widest uppercase text-[#1A241E]">
                  NUSATRACE · KTP DIGITAL KOPI
                </p>
                <QrCodeSvg value={selectedLot.lotCode} size={132} />
                <p className="font-mono text-sm font-bold text-[#1A241E]">
                  {selectedLot.lotCode}
                </p>
                <div className="text-[11px] font-mono text-[#334155] border-t border-dashed border-[#CBD5E1] pt-2 space-y-0.5">
                  <p>{selectedLot.gapoktan}</p>
                  <p>
                    {selectedLot.variety} ({selectedLot.processMethod}) · {selectedLot.weightKg} Kg
                  </p>
                  <p>
                    GPS: {selectedLot.lat.toFixed(6)}, {selectedLot.lng.toFixed(6)}
                  </p>
                  <p className="font-bold">
                    {isAplClear ? 'APL: Lolos Cek Hutan' : 'Perlu Cek GIS'} | KA: {selectedLot.moisturePct}%
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="mt-4 w-full h-10 rounded-xl bg-[#1B4332] text-white text-xs font-semibold cursor-pointer"
              >
                Simulasi Cetak ke BT: POS-5802
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
