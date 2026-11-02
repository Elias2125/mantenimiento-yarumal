import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Cpu,
  Clock,
  AlertTriangle,
  ClipboardList,
  Wrench,
  Calendar,
  Layers,
  MapPin,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import { AcademicDisclaimer } from '../components/AcademicDisclaimer';

interface LifeSheetViewProps {
  onOpenNewOrderForAsset?: (assetId: string) => void;
  onOpenNewFailureForAsset?: (assetId: string) => void;
}

export const LifeSheetView: React.FC<LifeSheetViewProps> = ({
  onOpenNewOrderForAsset,
  onOpenNewFailureForAsset,
}) => {
  const { assets, events, workOrders, selectedAssetId, setSelectedAssetId } = useMaintenance();

  const [activeTab, setActiveTab] = useState<'general' | 'failures' | 'interventions' | 'orders'>('general');

  const currentAsset = assets.find((a) => a.id === selectedAssetId) || assets[0];

  // Associated records for current asset
  const assetFailures = events.filter(
    (e) => e.assetId === currentAsset?.id && e.eventType === 'Falla'
  );
  const assetInterventions = events.filter(
    (e) => e.assetId === currentAsset?.id && e.eventType === 'Intervención'
  );
  const assetWorkOrders = workOrders.filter((w) => w.assetId === currentAsset?.id);

  if (!currentAsset) {
    return (
      <div className="p-8 text-center bg-white rounded-lg border border-slate-200">
        <Cpu className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <p className="font-semibold text-slate-700">No hay activos disponibles</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AcademicDisclaimer />

      {/* Selector & Asset Hero Banner */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
        {/* Selector dropdown */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-teal-600" />
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Consultar Hoja de Vida de Equipo
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="asset-select" className="text-xs text-slate-500 whitespace-nowrap">
              Seleccionar equipo:
            </label>
            <select
              id="asset-select"
              aria-label="Seleccionar equipo para consultar su hoja de vida"
              value={currentAsset.id}
              onChange={(e) => setSelectedAssetId(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.code} — {a.name} ({a.category})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Asset Header Card */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
              <span className="bg-slate-100 text-slate-800 font-semibold px-2 py-0.5 rounded border border-slate-200">
                {currentAsset.code}
              </span>
              <span>·</span>
              <span>{currentAsset.category}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1">{currentAsset.name}</h2>
            <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-600 mt-1">
              <span className="flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                {currentAsset.brandModel}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {currentAsset.internalLocation}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Adquisición: {currentAsset.acquisitionDate || 'Sin registro inicial'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded border ${
                currentAsset.criticality === 'Crítica'
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : currentAsset.criticality === 'Alta'
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : currentAsset.criticality === 'Media'
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              Criticidad: {currentAsset.criticality}
            </span>

            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded border ${
                currentAsset.status === 'Operativo'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : currentAsset.status === 'En Mantenimiento'
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : currentAsset.status === 'En Observación'
                  ? 'bg-sky-50 border-sky-200 text-sky-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {currentAsset.status}
            </span>

            {onOpenNewOrderForAsset && (
              <button
                onClick={() => onOpenNewOrderForAsset(currentAsset.id)}
                className="flex items-center gap-1 px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Crear OT</span>
              </button>
            )}

            {onOpenNewFailureForAsset && (
              <button
                onClick={() => onOpenNewFailureForAsset(currentAsset.id)}
                className="flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded border border-slate-300 transition-colors"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>Reportar Falla</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 pt-2 space-x-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('general')}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'general'
                ? 'border-teal-600 text-teal-800 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Ficha Técnica & Datos
          </button>
          <button
            onClick={() => setActiveTab('failures')}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'failures'
                ? 'border-teal-600 text-teal-800 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Historial de Fallas
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
              {assetFailures.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('interventions')}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'interventions'
                ? 'border-teal-600 text-teal-800 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Historial de Intervenciones
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
              {assetInterventions.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'border-teal-600 text-teal-800 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Órdenes de Trabajo Asociadas
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
              {assetWorkOrders.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Ficha Técnica & Datos Generales */}
      {activeTab === 'general' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card: Especificaciones Técnicas */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Cpu className="w-4 h-4 text-teal-700" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Especificaciones Técnicas Ficticias
              </h3>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
              <div>
                <dt className="text-slate-500">Potencia / Accionamiento</dt>
                <dd className="font-medium text-slate-800 font-mono mt-0.5">
                  {currentAsset.technicalSpecs?.power || 'Estándar pyme'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Tensión de Operación</dt>
                <dd className="font-medium text-slate-800 font-mono mt-0.5">
                  {currentAsset.technicalSpecs?.voltage || '220V'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Capacidad Nominal</dt>
                <dd className="font-medium text-slate-800 font-mono mt-0.5">
                  {currentAsset.technicalSpecs?.capacity || 'Industrial'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Número de Serie</dt>
                <dd className="font-medium text-slate-800 font-mono mt-0.5">
                  {currentAsset.technicalSpecs?.serialNumber || 'SN-DEMO-YAR'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Año de Fabricación</dt>
                <dd className="font-medium text-slate-800 font-mono mt-0.5">
                  {currentAsset.technicalSpecs?.manufacturerYear || '2022'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Código de Manual / Plano</dt>
                <dd className="font-medium text-slate-800 font-mono mt-0.5">
                  {currentAsset.technicalSpecs?.manualCode || 'DOC-TEC-001'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Card: Horometría y Observaciones Operacionales */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Clock className="w-4 h-4 text-teal-700" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Control Operacional y Observaciones
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-50 p-3 rounded border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Periodo Programado</span>
                <span className="text-xl font-bold font-mono text-slate-900 mt-1 block">
                  {currentAsset.operationalHoursTotal} h
                </span>
                <span className="text-[10px] text-slate-400">Tiempo total planificado</span>
              </div>

              <div className="bg-slate-50 p-3 rounded border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Tiempo de Parada</span>
                <span className="text-xl font-bold font-mono text-rose-700 mt-1 block">
                  {currentAsset.downtimeHoursTotal} h
                </span>
                <span className="text-[10px] text-slate-400">Por fallas e indisponibilidad</span>
              </div>

              <div className="bg-slate-50 p-3 rounded border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Tiempo Efectivo de Operación</span>
                <span className="text-xl font-bold font-mono text-teal-700 mt-1 block">
                  {currentAsset.operationalHoursTotal - currentAsset.downtimeHoursTotal} h
                </span>
                <span className="text-[10px] text-slate-400">Programado − Parada</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-1">
                Observaciones y Recomendaciones de Seguridad
              </h4>
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded border border-slate-100 leading-relaxed">
                {currentAsset.observations || 'Sin observaciones críticas registradas actualmente.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Historial de Fallas */}
      {activeTab === 'failures' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Eventos de Falla Registrados ({assetFailures.length})
              </h3>
              <p className="text-[11px] text-slate-500">
                Paradas no programadas e incidentes funcionales del equipo
              </p>
            </div>
          </div>

          {assetFailures.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">Sin fallas registradas</p>
              <p className="text-slate-400 mt-0.5">
                No se reportan fallas no programadas para este equipo en la sesión actual.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                    <th className="py-2.5 px-4 font-semibold">Código</th>
                    <th className="py-2.5 px-4 font-semibold">Fecha</th>
                    <th className="py-2.5 px-4 font-semibold">Descripción del Evento</th>
                    <th className="py-2.5 px-4 font-semibold">Causa Detectada</th>
                    <th className="py-2.5 px-4 font-semibold">Tiempo Reparación</th>
                    <th className="py-2.5 px-4 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assetFailures.map((failure) => (
                    <tr key={failure.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {failure.code}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {failure.date}
                      </td>
                      <td className="py-3 px-4 text-slate-800 max-w-xs">{failure.description}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs italic">
                        {failure.failureCause || 'En proceso de análisis'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {failure.repairTimeHours !== undefined
                          ? `${failure.repairTimeHours} h`
                          : 'Pendiente'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                            failure.status === 'Resuelta'
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-rose-50 text-rose-800'
                          }`}
                        >
                          {failure.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Historial de Intervenciones */}
      {activeTab === 'interventions' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Intervenciones y Mantenimientos Ejecutados ({assetInterventions.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Ajustes, lubricación, calibraciones y sustitución preventiva de componentes
            </p>
          </div>

          {assetInterventions.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              <Wrench className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">Sin intervenciones registradas</p>
              <p className="text-slate-400 mt-0.5">
                No se han registrado bitácoras de intervención preventiva para este equipo.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                    <th className="py-2.5 px-4 font-semibold">Código</th>
                    <th className="py-2.5 px-4 font-semibold">Fecha</th>
                    <th className="py-2.5 px-4 font-semibold">Descripción del Trabajo</th>
                    <th className="py-2.5 px-4 font-semibold">Responsable</th>
                    <th className="py-2.5 px-4 font-semibold">Tiempo Invertido</th>
                    <th className="py-2.5 px-4 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assetInterventions.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {item.code}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {item.date}
                      </td>
                      <td className="py-3 px-4 text-slate-800 max-w-sm">
                        <p>{item.description}</p>
                        {item.observations && (
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Nota: {item.observations}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {item.technicianOrRole}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {item.repairTimeHours !== undefined ? `${item.repairTimeHours} h` : '-'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-teal-50 text-teal-800">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Órdenes de Trabajo Asociadas */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Órdenes de Trabajo Vinculadas ({assetWorkOrders.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Todas las OTs emitidas para este activo en el sistema
            </p>
          </div>

          {assetWorkOrders.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">Sin órdenes vinculadas</p>
              <p className="text-slate-400 mt-0.5">
                No hay órdenes de trabajo activas o archivadas para este equipo.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                    <th className="py-2.5 px-4 font-semibold">Código OT</th>
                    <th className="py-2.5 px-4 font-semibold">Tipo</th>
                    <th className="py-2.5 px-4 font-semibold">Prioridad</th>
                    <th className="py-2.5 px-4 font-semibold">Descripción</th>
                    <th className="py-2.5 px-4 font-semibold">Programación</th>
                    <th className="py-2.5 px-4 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assetWorkOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {order.code}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">
                        {order.maintenanceType}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-medium text-slate-700">
                        {order.priority}
                      </td>
                      <td className="py-3 px-4 text-slate-800 max-w-sm">
                        {order.description}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {order.scheduledDate}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                            order.status === 'Completada'
                              ? 'bg-emerald-50 text-emerald-800'
                              : order.status === 'En ejecución'
                              ? 'bg-teal-50 text-teal-800'
                              : order.status === 'Programada'
                              ? 'bg-sky-50 text-sky-800'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
