import React from 'react';
import {
  LayoutDashboard,
  Cpu,
  FileSpreadsheet,
  AlertOctagon,
  ClipboardList,
  ShieldCheck,
  LineChart,
  Building2,
  X,
} from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import { SectionId } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { currentSection, setCurrentSection, workOrders, assets } = useMaintenance();

  const pendingOrdersCount = workOrders.filter((o) => o.status === 'Pendiente' || o.status === 'En ejecución').length;
  const criticalAssetsCount = assets.filter((a) => a.criticality === 'Crítica' || a.criticality === 'Alta').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Panel principal', icon: LayoutDashboard },
    { id: 'assets', label: 'Activos y equipos', icon: Cpu, badgeCount: assets.length },
    { id: 'lifesheet', label: 'Hojas de vida', icon: FileSpreadsheet },
    { id: 'failures', label: 'Fallas e intervenciones', icon: AlertOctagon },
    { id: 'workorders', label: 'Órdenes de trabajo', icon: ClipboardList, badgeCount: pendingOrdersCount },
    { id: 'criticality', label: 'Criticidad y priorización', icon: ShieldCheck, badgeCount: criticalAssetsCount },
    { id: 'analytics', label: 'Indicadores y análisis', icon: LineChart },
  ];

  const handleSelect = (id: SectionId) => {
    setCurrentSection(id);
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-200 border-r border-slate-800 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-teal-600 flex items-center justify-center text-white font-bold text-sm tracking-wider shadow-xs">
              MI
            </div>
            <div>
              <span className="font-semibold text-white text-sm tracking-tight block">
                Mantenimiento Inteligente
              </span>
              <span className="text-[11px] text-slate-400 block font-normal">
                CMMS · Yarumal, Antioquia
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-slate-400 hover:text-white rounded"
            aria-label="Cerrar navegación lateral"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-semibold text-slate-400 tracking-wider uppercase">
            Módulos del Sistema
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-xs font-medium transition-colors text-left group ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badgeCount !== undefined && (
                  <span
                    className={`text-[11px] tabular-nums px-1.5 py-0.2 rounded font-mono ${
                      isActive
                        ? 'bg-teal-700/80 text-white'
                        : 'text-slate-400 bg-slate-800 group-hover:text-slate-300'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Academic context footer card */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-start gap-2 text-xs text-slate-400">
            <Building2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-slate-200 font-medium text-[11px]">UNAD · Proyecto de Grado</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Ingeniería de Sistemas</p>
              <p className="text-[10px] text-slate-500 mt-1 font-mono">
                Contexto: Pymes manufactureras y agroindustriales de Yarumal
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
