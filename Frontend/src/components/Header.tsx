import React from 'react';
import { Menu, Plus, Calendar, AlertTriangle } from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import { SectionId } from '../types';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenNewOrderModal?: () => void;
  onOpenNewFailureModal?: () => void;
}

const SECTION_TITLES: Record<SectionId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Panel Principal',
    subtitle: 'Consolidado operacional y resumen de mantenimiento',
  },
  assets: {
    title: 'Activos y Equipos',
    subtitle: 'Catálogo de maquinaria e inventario técnico en planta',
  },
  lifesheet: {
    title: 'Hojas de Vida',
    subtitle: 'Expediente histórico, ficha técnica y trazabilidad de activos',
  },
  failures: {
    title: 'Fallas e Intervenciones',
    subtitle: 'Bitácora de eventos no programados y mantenimiento ejecutado',
  },
  workorders: {
    title: 'Órdenes de Trabajo',
    subtitle: 'Programación, asignación de responsables y ciclo de vida de OTs',
  },
  criticality: {
    title: 'Criticidad y Priorización',
    subtitle: 'Matriz de ponderación preliminar basada en reglas de demostración',
  },
  analytics: {
    title: 'Indicadores y Análisis',
    subtitle: 'Estimaciones de disponibilidad, MTTR y MTBF con fines académicos',
  },
};

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onOpenNewOrderModal,
  onOpenNewFailureModal,
}) => {
  const { currentSection, setCurrentSection } = useMaintenance();
  const currentInfo = SECTION_TITLES[currentSection] || SECTION_TITLES.dashboard;

  const todayFormatted = new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Zone 1: Mobile toggle & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="hidden sm:inline">Mantenimiento Inteligente</span>
            <span className="hidden sm:inline" aria-hidden="true">/</span>
            <span className="text-teal-700 font-medium truncate">{currentInfo.title}</span>
          </div>
          <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
            {currentInfo.title}
          </h1>
        </div>
      </div>

      {/* Zone 2 & 3: Context date and direct actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <span className="font-mono text-[11px] capitalize">{todayFormatted}</span>
          <span className="text-slate-400" aria-hidden="true">·</span>
          <span>Yarumal (Ant.)</span>
        </div>

        {/* Quick action buttons depending on section or general */}
        {currentSection !== 'workorders' && onOpenNewOrderModal && (
          <button
            onClick={onOpenNewOrderModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded transition-colors shadow-xs whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Nueva</span> Orden
          </button>
        )}

        {currentSection !== 'failures' && onOpenNewFailureModal && (
          <button
            onClick={onOpenNewFailureModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-medium rounded transition-colors whitespace-nowrap"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Reportar</span> Falla
          </button>
        )}
      </div>
    </header>
  );
};
