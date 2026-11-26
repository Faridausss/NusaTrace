import React, { useState } from 'react';
import {
  CheckCircle2,
  CloudOff,
  FileDown,
  RefreshCw,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { CoffeeLot, FarmPlot, OfflineQueueItem } from '../../types';
import { exportVerificationPdfReport } from '../../utils/exportUtils';

interface Screen4SyncQueueProps {
  isOffline: boolean;
  onToggleOffline: () => void;
  queue: OfflineQueueItem[];
  onSyncQueue: () => void;
  lots: CoffeeLot[];
  farms: FarmPlot[];
}

export const Screen4SyncQueue: React.FC<Screen4SyncQueueProps> = ({
  isOffline,
  onToggleOffline,
  queue,
  onSyncQueue,
  lots,
  farms,
}) => {
  const [syncDone, setSyncDone] = useState(false);

  const handleSync = () => {
    if (isOffline) {
      onToggleOffline();
    }
    onSyncQueue();
    setSyncDone(true);
    setTimeout(() => setSyncDone(false), 3500);
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <section className="bg-white rounded-2xl border border-[#E6E0D4] p-4 space-y-3 shadow-[0_1px_3px_rgba(27,67,50,0.04)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isOffline ? 'bg-[#FEF3C7] text-[#B45309]' : 'bg-[#E8F3EC] text-[#15803D]'
              }`}
            >
              {isOffline ? <CloudOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="font-display text-[15px] font-bold text-[#1A241E]">
                Sinkronisasi Memori Lokal
              </h2>
              <p className="text-[11.5px] text-[#526058]">
                {isOffline ? 'Status Jaringan: Offline Lapangan' : 'Status Jaringan: Online Siap Unggah'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleOffline}
            className="px-2.5 py-1.5 rounded-lg border border-[#D8D0C2] bg-[#FAF7F2] text-[11px] font-semibold text-[#1A241E] cursor-pointer"
          >
            {isOffline ? 'Mode Online' : 'Uji Offline'}
          </button>
        </div>

        {syncDone && (
          <div className="rounded-xl bg-[#E8F3EC] border border-[#BCE0C9] px-3 py-2 text-[12px] font-semibold text-[#1B4332] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
            <span>Seluruh antrean berhasil disinkronkan ke Portal Eksportir.</span>
          </div>
        )}

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#526058]">
            <span>Antrean Tersimpan Lokal</span>
            <span className="font-mono tabular-nums">{queue.length} Berkas</span>
          </div>

          {queue.length === 0 ? (
            <div className="rounded-xl bg-[#FAF7F2] border border-[#EDE7DC] p-4 text-center">
              <ShieldCheck className="w-6 h-6 text-[#15803D] mx-auto mb-1.5" />
              <p className="text-xs font-semibold text-[#1A241E]">
                Semua catatan telah tersinkron
              </p>
              <p className="text-[11px] text-[#526058] mt-0.5">
                Catatan baru saat offline akan otomatis diantrekan di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-[#FAF7F2] border border-[#E6E0D4] p-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#1A241E]">
                      {item.lotData.lotCode}
                    </p>
                    <p className="text-[11px] text-[#526058]">
                      {item.lotData.farmerName} · {item.lotData.weightKg} Kg · KA{' '}
                      {item.lotData.moisturePct.toFixed(1).replace('.', ',')}%
                    </p>
                  </div>
                  <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#B45309]">
                    Lokal
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleSync}
          disabled={queue.length === 0}
          className={`w-full h-11 rounded-xl text-white font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors ${
            queue.length > 0
              ? 'bg-[#1B4332] hover:bg-[#133124] cursor-pointer'
              : 'bg-[#94A39B] cursor-not-allowed'
          }`}
        >
          <RefreshCw className="w-4 h-4" />
          <span>Sinkronkan Antrean Sekarang</span>
        </button>
      </section>

      {/* PDF Report Export Card for Kader Gapoktan */}
      <section className="bg-white rounded-2xl border border-[#E6E0D4] p-4 space-y-2.5 shadow-[0_1px_3px_rgba(27,67,50,0.04)]">
        <h3 className="font-display text-sm font-bold text-[#1A241E]">
          Ekspor Ringkasan Verifikasi Mandiri
        </h3>
        <p className="text-[12px] text-[#526058] leading-relaxed">
          Unduh ringkasan verifikasi geolocation kebun rakyat (≤ 4 Ha), kadar air SNI, dan status persetujuan UU PDP dalam format PDF standar laporan mandiri.
        </p>
        <button
          type="button"
          onClick={() => exportVerificationPdfReport(lots, farms)}
          className="w-full h-11 rounded-xl bg-[#6F4E37] hover:bg-[#5A3E2B] text-white font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <FileDown className="w-4 h-4" />
          <span>Unduh Laporan Mandiri (PDF)</span>
        </button>
      </section>
    </div>
  );
};
