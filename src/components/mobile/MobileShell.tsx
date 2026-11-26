import React, { useState } from 'react';
import {
  ClipboardCheck,
  Cloud,
  CloudOff,
  MapPin,
  QrCode,
  RefreshCw,
  User,
  X,
} from 'lucide-react';
import { CoffeeLot, FarmPlot, MobileTab, OfflineQueueItem } from '../../types';
import { Screen1PetaKebun } from './Screen1PetaKebun';
import { Screen2CatatMutu } from './Screen2CatatMutu';
import { Screen3LabelQr } from './Screen3LabelQr';
import { Screen4SyncQueue } from './Screen4SyncQueue';

interface MobileShellProps {
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
  farms: FarmPlot[];
  onAddFarm: (farm: FarmPlot) => void;
  lots: CoffeeLot[];
  selectedLotId: string;
  onSelectLotId: (id: string) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  queue: OfflineQueueItem[];
  onSyncQueue: () => void;
  onSaveLotRecord: (lot: CoffeeLot) => void;
  onDispatchToExporter: (lotId: string) => void;
  cleanScreenshotMode: boolean;
}

export const MobileShell: React.FC<MobileShellProps> = ({
  activeTab,
  onTabChange,
  farms,
  onAddFarm,
  lots,
  selectedLotId,
  onSelectLotId,
  isOffline,
  onToggleOffline,
  queue,
  onSyncQueue,
  onSaveLotRecord,
  onDispatchToExporter,
  cleanScreenshotMode,
}) => {
  const [selectedFarmIdForQuality, setSelectedFarmIdForQuality] = useState<string>(
    farms[0]?.id ?? 'farm-1'
  );
  const [showProfileModal, setShowProfileModal] = useState(false);

  const handleSelectFarmForQuality = (farmId: string) => {
    setSelectedFarmIdForQuality(farmId);
    onTabChange('mutu');
  };

  return (
    <div className="min-h-[calc(100vh-52px)] bg-[#ECE7DD] py-4 sm:py-6 px-2 sm:px-4 flex flex-col items-center">
      {/* Screen Quick-Jump Pills above phone frame (hidden in clean screenshot mode) */}
      {!cleanScreenshotMode && (
        <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => onTabChange('peta')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'peta'
                ? 'bg-[#1B4332] text-white shadow-xs'
                : 'bg-white text-[#1A241E] border border-[#D8D0C2] hover:bg-[#FAF7F2]'
            }`}
          >
            Layar 1: Peta Kebun
          </button>
          <button
            type="button"
            onClick={() => onTabChange('mutu')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'mutu'
                ? 'bg-[#1B4332] text-white shadow-xs'
                : 'bg-white text-[#1A241E] border border-[#D8D0C2] hover:bg-[#FAF7F2]'
            }`}
          >
            Layar 2: Catat Mutu
          </button>
          <button
            type="button"
            onClick={() => onTabChange('qr')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'qr'
                ? 'bg-[#1B4332] text-white shadow-xs'
                : 'bg-white text-[#1A241E] border border-[#D8D0C2] hover:bg-[#FAF7F2]'
            }`}
          >
            Layar 3: Label QR Lot
          </button>
        </div>
      )}

      {/* Mobile Device Frame (410px width matching Google Stitch screenshots) */}
      <div className="w-full max-w-[410px] bg-[#FAF7F2] rounded-[28px] border-[4px] border-[#1F2D24] shadow-[0_24px_60px_rgba(27,67,50,0.18)] overflow-hidden flex flex-col">
        {/* Top Demo Strip inside phone matching screenshots */}
        <div className="bg-[#FBF3E4] border-b border-[#EFE2CA] py-1 px-3 text-center">
          <p className="text-[9.5px] font-bold tracking-wider text-[#92400E] uppercase">
            DATA ILUSTRASI — SIMULASI PROTOTYPE NBMCC 1.0
          </p>
        </div>

        {/* Mobile Forest Green Header */}
        <header className="bg-[#1B4332] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#A7F3D0]" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-[16px] font-bold tracking-tight whitespace-nowrap">
                  NusaTrace
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-[9.5px] font-bold text-[#D1FAE5] whitespace-nowrap">
                  KTP Digital
                </span>
              </div>
              <p className="text-[11px] text-[#B7D7C5] leading-tight">
                Mode Kader Gapoktan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleOffline}
              title="Ubah status koneksi Offline/Online"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                isOffline
                  ? 'bg-[#78350F] text-[#FDE68A] border-[#F59E0B]/40'
                  : 'bg-white/15 text-white border-white/15 hover:bg-white/25'
              }`}
            >
              {isOffline ? <CloudOff className="w-3.5 h-3.5" /> : <Cloud className="w-3.5 h-3.5" />}
              <span>{isOffline ? 'Mode Offline' : 'Offline Siap'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Profil Kader Gapoktan"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Screen Body */}
        <div className="flex-1 overflow-y-auto max-h-[680px] nusa-scroll">
          {activeTab === 'peta' && (
            <Screen1PetaKebun
              farms={farms}
              onAddFarm={onAddFarm}
              onSelectFarmForQuality={handleSelectFarmForQuality}
            />
          )}

          {activeTab === 'mutu' && (
            <Screen2CatatMutu
              farms={farms}
              selectedFarmId={selectedFarmIdForQuality}
              onSelectFarmId={setSelectedFarmIdForQuality}
              isOffline={isOffline}
              onToggleOffline={onToggleOffline}
              queue={queue}
              onSyncQueue={onSyncQueue}
              onSaveLotRecord={onSaveLotRecord}
              nextLotNumber={lots.length + queue.length + 1}
            />
          )}

          {activeTab === 'qr' && (
            <Screen3LabelQr
              lots={lots}
              selectedLotId={selectedLotId}
              onSelectLotId={onSelectLotId}
              onDispatchToExporter={onDispatchToExporter}
            />
          )}

          {activeTab === 'sinkron' && (
            <Screen4SyncQueue
              isOffline={isOffline}
              onToggleOffline={onToggleOffline}
              queue={queue}
              onSyncQueue={onSyncQueue}
              lots={lots}
              farms={farms}
            />
          )}
        </div>

        {/* Bottom 4-Tab Mobile Navigation */}
        <nav
          className="bg-white border-t border-[#E6E0D4] grid grid-cols-4 h-[62px] shrink-0"
          aria-label="Navigasi aplikasi mobile NusaTrace"
        >
          <button
            type="button"
            onClick={() => onTabChange('peta')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'peta'
                ? 'text-[#1B4332]'
                : 'text-[#64748B] hover:text-[#1A241E]'
            }`}
          >
            <MapPin className="w-[19px] h-[19px]" />
            <span>Peta Kebun</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('mutu')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'mutu'
                ? 'text-[#1B4332]'
                : 'text-[#64748B] hover:text-[#1A241E]'
            }`}
          >
            <ClipboardCheck className="w-[19px] h-[19px]" />
            <span>Catat Mutu</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('qr')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'qr'
                ? 'text-[#1B4332]'
                : 'text-[#64748B] hover:text-[#1A241E]'
            }`}
          >
            <QrCode className="w-[19px] h-[19px]" />
            <span>Label QR</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('sinkron')}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'sinkron'
                ? 'text-[#1B4332]'
                : 'text-[#64748B] hover:text-[#1A241E]'
            }`}
          >
            <div className="relative">
              <RefreshCw className="w-[19px] h-[19px]" />
              {queue.length > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#D97706] text-white text-[9px] font-bold flex items-center justify-center">
                  {queue.length}
                </span>
              )}
            </div>
            <span>Sinkronisasi</span>
          </button>
        </nav>
      </div>

      {/* Kader Profile Sheet Modal */}
      {showProfileModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-xs rounded-2xl border border-[#E6E0D4] shadow-xl overflow-hidden">
            <div className="bg-[#1B4332] text-white px-4 py-3 flex items-center justify-between">
              <span className="font-display text-sm font-bold">Profil Kader Gapoktan</span>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2 text-xs text-[#1A241E]">
              <p>
                <strong>Nama Kader:</strong> Ahmad Fauzan (Simulasi)
              </p>
              <p>
                <strong>Unit Kumpul:</strong> Titik Kumpul #04 Pegunungan Ijen & Sindoro
              </p>
              <p>
                <strong>Kemitraan:</strong> PT Kopi Nusantara (Eksportir B2B)
              </p>
              <p className="text-[#526058] pt-1">
                Perangkat terkalibrasi dengan GPS akurasi ±3,2m dan Bluetooth Thermal Printer POS-5802.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
