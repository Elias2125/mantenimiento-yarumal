import React from 'react';
import {
  Boxes,
  Clock,
  AlertTriangle,
  CalendarCheck2,
  ArrowRight,
  CheckCircle2,
  PlayCircle,
  FileText,
} from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import { SimpleBarChart } from '../components/charts/SimpleBarChart';
import { SimpleDonutChart } from '../components/charts/SimpleDonutChart';
import { AcademicDisclaimer } from '../components/AcademicDisclaimer';

interface DashboardViewProps {
  onOpenNewOrderModal: () => void;
  onOpenNewFailureModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenNewOrderModal,
  onOpenNewFailureModal,
}) => {
  const {
    assets,
    workOrders,
    setCurrentSection,
    navigateToLifeSheet,
    updateWorkOrderStatus,
  } = useMaintenance();

  // Metrics
  const totalAssets = assets.length;
  const pendingOrders = workOrders.filter(
    (o) => o.status === 'Pendiente' || o.status === 'En ejecución'
  ).length;
  const criticalAssets = assets.filter(
    (a) => a.criticality === 'Crítica' || a.criticality === 'Alta'
  ).length;

  // Let's identify scheduled orders due soon or overdue
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueOrDueOrders = workOrders.filter(
    (o) => o.status !== 'Completada' && o.scheduledDate <= todayStr
  ).length;

  // Chart 1: Orders by status
  const ordersByStatusData = [
    {
      label: 'Pendiente',
      value: workOrders.filter((o) => o.status === 'Pendiente').length,
      color: '#f59e0b', // amber
    },
    {
      label: 'Programada',
      value: workOrders.filter((o) => o.status === 'Programada').length,
      color: '#0284c7', // sky
    },
    {
      label: 'En ejecución',
      value: workOrders.filter((o) => o.status === 'En ejecución').length,
      color: '#0d9488', // teal
    },
    {
      label: 'Completada',
      value: workOrders.filter((o) => o.status === 'Completada').length,
      color: '#16a34a', // green
    },
  ];

  // Chart 2: Activities by maintenance type
  const ordersByTypeData = [
    {
      label: 'Preventivo',
      value: workOrders.filter((o) => o.maintenanceType === 'Preventivo').length,
      color: '#0d9488',
    },
    {
      label: 'Correctivo',
      value: workOrders.filter((o) => o.maintenanceType === 'Correctivo').length,
      color: '#e11d48',
    },
    {
      label: 'Inspección',
      value: workOrders.filter(
        (o) =>
          o.maintenanceType === 'Inspección / basada en condición' ||
          o.maintenanceType === 'Inspección' ||
          (o.maintenanceType as string) === 'Predictivo / Inspección'
      ).length,
      color: '#4f46e5',
    },
  ];

  return (
    <div className="space-y-6">
      <AcademicDisclaimer />

      {/* Hero Overview Bar for Yarumal SMEs */}
      <div className="bg-slate-900 text-white rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800 shadow-xs">
        <div>
          <span className="text-teal-400 text-xs font-semibold uppercase tracking-wider block">
            Contexto: Pymes de Yarumal · PROTOTIPO ACADÉMICO INTERACTIVO
          </span>
          <h2 className="text-lg font-bold mt-1 text-white">
            Monitoreo Centralizado de Mantenimiento
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Herramienta orientada a sistematizar activos, hojas de vida, órdenes de trabajo y cálculo preliminar de indicadores sin requerir infraestructura compleja.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenNewOrderModal}
            className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded transition-colors"
          >
            Nueva Orden
          </button>
          <button
            onClick={onOpenNewFailureModal}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded border border-slate-700 transition-colors"
          >
            Reportar Falla
          </button>
        </div>
      </div>

      {/* Metric summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Activos Registrados</span>
            <div className="p-1.5 bg-slate-100 rounded text-slate-700">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {totalAssets}
            </span>
            <span className="text-[11px] text-slate-500">en inventario</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">100% categorizados</span>
            <button
              onClick={() => setCurrentSection('assets')}
              className="text-teal-700 hover:text-teal-800 font-medium hover:underline inline-flex items-center gap-1"
            >
              Ver activos <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">OTs Pendientes / Proceso</span>
            <div className="p-1.5 bg-amber-50 rounded text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-amber-700">
              {pendingOrders}
            </span>
            <span className="text-[11px] text-slate-500">de {workOrders.length} totales</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Requieren gestión</span>
            <button
              onClick={() => setCurrentSection('workorders')}
              className="text-teal-700 hover:text-teal-800 font-medium hover:underline inline-flex items-center gap-1"
            >
              Gestionar <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Criticidad Alta o Crítica</span>
            <div className="p-1.5 bg-rose-50 rounded text-rose-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-rose-700">
              {criticalAssets}
            </span>
            <span className="text-[11px] text-slate-500">
              ({totalAssets > 0 ? Math.round((criticalAssets / totalAssets) * 100) : 0}% de planta)
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Mayor riesgo operativo</span>
            <button
              onClick={() => setCurrentSection('criticality')}
              className="text-teal-700 hover:text-teal-800 font-medium hover:underline inline-flex items-center gap-1"
            >
              Matriz <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Mantenimientos Vencidos / Hoy</span>
            <div className="p-1.5 bg-teal-50 rounded text-teal-700">
              <CalendarCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {overdueOrDueOrders}
            </span>
            <span className="text-[11px] text-slate-500">actividades activas</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Control de cronograma</span>
            <button
              onClick={() => setCurrentSection('workorders')}
              className="text-teal-700 hover:text-teal-800 font-medium hover:underline inline-flex items-center gap-1"
            >
              Revisar <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Órdenes de Trabajo por Estado
              </h3>
              <p className="text-[11px] text-slate-500">
                Distribución del flujo operativo de órdenes en curso
              </p>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">Demostración</span>
          </div>
          <SimpleBarChart data={ordersByStatusData} height={170} unit=" OTs" />
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Actividades por Tipo de Mantenimiento
              </h3>
              <p className="text-[11px] text-slate-500">
                Proporción preventiva vs correctiva en los equipos
              </p>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">Demostración</span>
          </div>
          <div className="pt-2">
            <SimpleDonutChart data={ordersByTypeData} size={150} />
          </div>
        </div>
      </div>

      {/* Recent work orders table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Órdenes de Trabajo Recientes
            </h3>
            <p className="text-xs text-slate-500">
              Seguimiento de intervenciones programadas y correctivos en curso
            </p>
          </div>
          <button
            onClick={() => setCurrentSection('workorders')}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            Ver todas las órdenes ({workOrders.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-2.5 px-4 font-semibold">Código</th>
                <th className="py-2.5 px-4 font-semibold">Activo Asociado</th>
                <th className="py-2.5 px-4 font-semibold">Tipo</th>
                <th className="py-2.5 px-4 font-semibold">Prioridad</th>
                <th className="py-2.5 px-4 font-semibold">Programación</th>
                <th className="py-2.5 px-4 font-semibold">Responsable</th>
                <th className="py-2.5 px-4 font-semibold">Estado</th>
                <th className="py-2.5 px-4 font-semibold text-right">Acción Rápida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workOrders.slice(0, 5).map((order) => {
                const asset = assets.find((a) => a.id === order.assetId);

                return (
                  <tr key={order.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                      {order.code}
                    </td>
                    <td className="py-3 px-4 max-w-[220px]">
                      <button
                        onClick={() => asset && navigateToLifeSheet(asset.id)}
                        className="font-medium text-slate-900 hover:text-teal-700 text-left truncate block max-w-full"
                        title={asset?.name}
                      >
                        {asset?.name || 'Activo no asignado'}
                      </button>
                      <span className="text-[11px] text-slate-400 block truncate">
                        {asset?.code} · {asset?.internalLocation}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-medium ${
                          order.maintenanceType === 'Correctivo'
                            ? 'text-rose-700'
                            : order.maintenanceType === 'Preventivo'
                            ? 'text-teal-700'
                            : 'text-indigo-700'
                        }`}
                      >
                        {order.maintenanceType}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-medium ${
                          order.priority === 'Crítica'
                            ? 'text-rose-700'
                            : order.priority === 'Alta'
                            ? 'text-amber-700'
                            : order.priority === 'Media'
                            ? 'text-sky-700'
                            : 'text-slate-600'
                        }`}
                      >
                        {order.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-600">
                      {order.scheduledDate}
                    </td>
                    <td className="py-3 px-4 text-slate-600 truncate max-w-[150px]">
                      {order.assignedRole}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        aria-label={`Cambiar estado de orden ${order.code}`}
                        value={order.status}
                        onChange={(e) =>
                          updateWorkOrderStatus(order.id, e.target.value as any)
                        }
                        className={`text-[11px] font-medium rounded border px-2 py-1 bg-white cursor-pointer transition-colors ${
                          order.status === 'Completada'
                            ? 'border-emerald-300 text-emerald-800 bg-emerald-50/50'
                            : order.status === 'En ejecución'
                            ? 'border-teal-300 text-teal-800 bg-teal-50/50'
                            : order.status === 'Programada'
                            ? 'border-sky-300 text-sky-800'
                            : 'border-amber-300 text-amber-800 bg-amber-50/50'
                        }`}
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="Programada">Programada</option>
                        <option value="En ejecución">En ejecución</option>
                        <option value="Completada">Completada</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {asset && (
                        <button
                          onClick={() => navigateToLifeSheet(asset.id)}
                          className="p-1.5 text-slate-500 hover:text-teal-700 hover:bg-slate-100 rounded transition-colors"
                          title="Consultar hoja de vida del equipo"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
