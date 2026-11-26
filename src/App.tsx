import { useEffect, useState } from 'react';
import { TopControlBar } from './components/TopControlBar';
import { ExporterDashboard } from './components/desktop/ExporterDashboard';
import { MobileShell } from './components/mobile/MobileShell';
import { INITIAL_FARMS, INITIAL_LOTS, INITIAL_QUEUE } from './data/mockData';
import { AppMode, CoffeeLot, FarmPlot, MobileTab, OfflineQueueItem } from './types';

export default function App() {
  const [mode, setMode] = useState<AppMode>('mobile');
  const [mobileTab, setMobileTab] = useState<MobileTab>('peta');
  const [cleanScreenshotMode, setCleanScreenshotMode] = useState<boolean>(false);

  const [farms, setFarms] = useState<FarmPlot[]>(INITIAL_FARMS);
  const [lots, setLots] = useState<CoffeeLot[]>(INITIAL_LOTS);
  const [queue, setQueue] = useState<OfflineQueueItem[]>(INITIAL_QUEUE);
  const [isOffline, setIsOffline] = useState<boolean>(true);
  const [selectedLotId, setSelectedLotId] = useState<string>(INITIAL_LOTS[0].id);

  // Restore control bar on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && cleanScreenshotMode) {
        setCleanScreenshotMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cleanScreenshotMode]);

  const handleAddFarm = (newFarm: FarmPlot) => {
    setFarms((prev) => [newFarm, ...prev]);
  };

  const handleSyncQueue = () => {
    if (queue.length === 0) return;
    const syncedLots = queue.map((item) => ({
      ...item.lotData,
      dispatchedToExporter: true,
      syncedAt: 'Baru saja (Tersinkron)',
    }));
    setLots((prev) => [...syncedLots, ...prev]);
    setSelectedLotId(syncedLots[0].id);
    setQueue([]);
  };

  const handleToggleOffline = () => {
    setIsOffline((prev) => {
      const nextOffline = !prev;
      if (!nextOffline && queue.length > 0) {
        // Switching back online automatically offers/triggers sync if desired
      }
      return nextOffline;
    });
  };

  const handleSaveLotRecord = (lot: CoffeeLot) => {
    if (isOffline) {
      const newQueueItem: OfflineQueueItem = {
        id: `q-${Date.now()}`,
        createdAt: 'Baru saja',
        lotData: lot,
      };
      setQueue((prev) => [newQueueItem, ...prev]);
    } else {
      setLots((prev) => [lot, ...prev]);
      setSelectedLotId(lot.id);
    }
  };

  const handleDispatchToExporter = (lotId: string) => {
    setLots((prev) =>
      prev.map((l) =>
        l.id === lotId
          ? { ...l, dispatchedToExporter: true, syncedAt: 'Baru saja (Dikirim ke Eksportir)' }
          : l
      )
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1A241E]">
      <TopControlBar
        mode={mode}
        onModeChange={setMode}
        cleanScreenshotMode={cleanScreenshotMode}
        onToggleCleanScreenshot={() => setCleanScreenshotMode((prev) => !prev)}
      />

      {mode === 'mobile' ? (
        <MobileShell
          activeTab={mobileTab}
          onTabChange={setMobileTab}
          farms={farms}
          onAddFarm={handleAddFarm}
          lots={lots}
          selectedLotId={selectedLotId}
          onSelectLotId={setSelectedLotId}
          isOffline={isOffline}
          onToggleOffline={handleToggleOffline}
          queue={queue}
          onSyncQueue={handleSyncQueue}
          onSaveLotRecord={handleSaveLotRecord}
          onDispatchToExporter={handleDispatchToExporter}
          cleanScreenshotMode={cleanScreenshotMode}
        />
      ) : (
        <ExporterDashboard
          lots={lots}
          farms={farms}
          selectedLotId={selectedLotId}
          onSelectLotId={setSelectedLotId}
        />
      )}
    </div>
  );
}
