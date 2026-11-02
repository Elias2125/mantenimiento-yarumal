import React, { useState } from 'react';
import { MaintenanceProvider, useMaintenance } from './context/MaintenanceContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { NotificationToast } from './components/NotificationToast';
import { DashboardView } from './views/DashboardView';
import { AssetsView } from './views/AssetsView';
import { LifeSheetView } from './views/LifeSheetView';
import { FailuresInterventionsView } from './views/FailuresInterventionsView';
import { WorkOrdersView } from './views/WorkOrdersView';
import { CriticalityView } from './views/CriticalityView';
import { KpiAnalyticsView } from './views/KpiAnalyticsView';

const MainLayout: React.FC = () => {
  const { currentSection, setCurrentSection, setSelectedAssetId } = useMaintenance();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [openOrderModalSignal, setOpenOrderModalSignal] = useState(false);
  const [openFailureModalSignal, setOpenFailureModalSignal] = useState(false);

  const handleOpenNewOrderModal = () => {
    setCurrentSection('workorders');
    setOpenOrderModalSignal(true);
  };

  const handleOpenNewFailureModal = () => {
    setCurrentSection('failures');
    setOpenFailureModalSignal(true);
  };

  const handleOpenNewOrderForAsset = (assetId: string) => {
    setSelectedAssetId(assetId);
    setCurrentSection('workorders');
    setOpenOrderModalSignal(true);
  };

  const handleOpenNewFailureForAsset = (assetId: string) => {
    setSelectedAssetId(assetId);
    setCurrentSection('failures');
    setOpenFailureModalSignal(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Container */}
      <div className="lg:pl-64 flex flex-col flex-1 min-w-0">
        <Header
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onOpenNewOrderModal={handleOpenNewOrderModal}
          onOpenNewFailureModal={handleOpenNewFailureModal}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {currentSection === 'dashboard' && (
            <DashboardView
              onOpenNewOrderModal={handleOpenNewOrderModal}
              onOpenNewFailureModal={handleOpenNewFailureModal}
            />
          )}

          {currentSection === 'assets' && (
            <AssetsView />
          )}

          {currentSection === 'lifesheet' && (
            <LifeSheetView
              onOpenNewOrderForAsset={handleOpenNewOrderForAsset}
              onOpenNewFailureForAsset={handleOpenNewFailureForAsset}
            />
          )}

          {currentSection === 'failures' && (
            <FailuresInterventionsView
              initialFailureModalOpen={openFailureModalSignal}
            />
          )}

          {currentSection === 'workorders' && (
            <WorkOrdersView
              initialNewOrderModalOpen={openOrderModalSignal}
            />
          )}

          {currentSection === 'criticality' && (
            <CriticalityView />
          )}

          {currentSection === 'analytics' && (
            <KpiAnalyticsView />
          )}
        </main>

        {/* Discreet Academic Footer */}
        <footer className="py-4 px-6 border-t border-slate-200 text-center text-xs text-slate-500 bg-white">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl mx-auto">
            <span>
              Mantenimiento Inteligente · Prototipo preliminar para pymes de Yarumal, Antioquia
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              UNAD — Ingeniería de Sistemas · Proyecto de Grado
            </span>
          </div>
        </footer>
      </div>

      {/* Global Notifications */}
      <NotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <MaintenanceProvider>
      <MainLayout />
    </MaintenanceProvider>
  );
}
