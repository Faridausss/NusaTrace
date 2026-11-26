import React from 'react';
import { Camera, Eye, Monitor, Smartphone } from 'lucide-react';
import { AppMode } from '../types';

interface TopControlBarProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  cleanScreenshotMode: boolean;
  onToggleCleanScreenshot: () => void;
}

export const TopControlBar: React.FC<TopControlBarProps> = ({
  mode,
  onModeChange,
  cleanScreenshotMode,
  onToggleCleanScreenshot,
}) => {
  if (cleanScreenshotMode) {
    return (
      <button
        onClick={onToggleCleanScreenshot}
        title="Kembalikan Bar Kontrol Demo (Esc)"
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#1B4332]/85 hover:bg-[#1B4332] text-white px-3 py-1.5 text-xs font-medium shadow-md backdrop-blur-sm transition-opacity opacity-65 hover:opacity-100 cursor-pointer"
      >
        <Eye className="w-3.5 h-3.5" />
        <span>Tampilkan Bar Kontrol</span>
      </button>
    );
  }

  return (
    <div className="sticky top-0 z-50 w-full bg-[#132A1F] text-[#FAF7F2] border-b border-white/10 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Penanda Wajib */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FDE68A] text-[#78350F] px-2.5 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap">
            DATA ILUSTRASI — SIMULASI PROTOTYPE NBMCC 1.0
          </span>
        </div>

        {/* Switcher Mode */}
        <div
          className="inline-flex items-center rounded-lg bg-black/25 p-1 border border-white/10"
          role="tablist"
          aria-label="Pilih tampilan prototipe"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'mobile'}
            onClick={() => onModeChange('mobile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'mobile'
                ? 'bg-[#FAF7F2] text-[#1B4332] shadow-sm'
                : 'text-[#D8E5DD] hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile: Kader Gapoktan (3 Layar)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'desktop'}
            onClick={() => onModeChange('desktop')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'desktop'
                ? 'bg-[#FAF7F2] text-[#1B4332] shadow-sm'
                : 'text-[#D8E5DD] hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Web: Dashboard Eksportir</span>
          </button>
        </div>

        {/* Tombol Mode Screenshot Bersih */}
        <button
          type="button"
          onClick={onToggleCleanScreenshot}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Mode Screenshot Bersih</span>
        </button>
      </div>
    </div>
  );
};
