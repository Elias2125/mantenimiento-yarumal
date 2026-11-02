import React, { useState } from 'react';
import {
  AlertOctagon,
  Wrench,
  Plus,
  X,
  AlertCircle,
  Check,
  Search,
  Filter,
} from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import { EventStatus, EventType } from '../types';
import { ROLES_LIST } from '../data/mockData';
import { AcademicDisclaimer } from '../components/AcademicDisclaimer';

interface FailuresInterventionsViewProps {
  initialFailureModalOpen?: boolean;
}

export const FailuresInterventionsView: React.FC<FailuresInterventionsViewProps> = ({
  initialFailureModalOpen = false,
}) => {
  const { assets, events, addEvent, navigateToLifeSheet } = useMaintenance();

  const [activeTabFilter, setActiveTabFilter] = useState<'Todas' | 'Falla' | 'Intervención'>('Todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');

  // Modals state
  const [isFailureModalOpen, setIsFailureModalOpen] = useState(initialFailureModalOpen);
  const [isInterventionModalOpen, setIsInterventionModalOpen] = useState(false);

  // Failure Form State
  const [failAssetId, setFailAssetId] = useState(assets[0]?.id || '');
  const [failDescription, setFailDescription] = useState('');
  const [failCause, setFailCause] = useState('');
  const [failRepairTime, setFailRepairTime] = useState('');
  const [failTechRole, setFailTechRole] = useState(ROLES_LIST[0]);
  const [failStatus, setFailStatus] = useState<EventStatus>('Reportada');
  const [failDate, setFailDate] = useState(new Date().toISOString().split('T')[0]);
  const [failError, setFailError] = useState('');

  // Intervention Form State
  const [intAssetId, setIntAssetId] = useState(assets[0]?.id || '');
  const [intDescription, setIntDescription] = useState('');
  const [intTechRole, setIntTechRole] = useState(ROLES_LIST[0]);
  const [intTimeHours, setIntTimeHours] = useState('2.0');
  const [intStatus, setIntStatus] = useState<EventStatus>('Ejecutada');
  const [intDate, setIntDate] = useState(new Date().toISOString().split('T')[0]);
  const [intObservations, setIntObservations] = useState('');
  const [intError, setIntError] = useState('');

  // Submit Failure
  const handleSubmitFailure = (e: React.FormEvent) => {
    e.preventDefault();
    if (!failDescription.trim()) {
      setFailError('La descripción de la falla es obligatoria.');
      return;
    }
    if (!failAssetId) {
      setFailError('Debes seleccionar un activo.');
      return;
    }

    const nextCount = events.filter((e) => e.eventType === 'Falla').length + 1;
    const code = `FAL-2024-${nextCount.toString().padStart(2, '0')}`;

    addEvent({
      code,
      assetId: failAssetId,
      eventType: 'Falla',
      date: failDate,
      description: failDescription.trim(),
      failureCause: failCause.trim() || 'En verificación',
      repairTimeHours: failRepairTime ? parseFloat(failRepairTime) : undefined,
      technicianOrRole: failTechRole,
      status: failStatus,
    });

    setIsFailureModalOpen(false);
    setFailDescription('');
    setFailCause('');
    setFailRepairTime('');
    setFailError('');
  };

  // Submit Intervention
  const handleSubmitIntervention = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intDescription.trim()) {
      setIntError('La descripción de la intervención es obligatoria.');
      return;
    }
    if (!intAssetId) {
      setIntError('Debes seleccionar un activo.');
      return;
    }

    const nextCount = events.filter((e) => e.eventType === 'Intervención').length + 1;
    const code = `INT-2024-${nextCount.toString().padStart(2, '0')}`;

    addEvent({
      code,
      assetId: intAssetId,
      eventType: 'Intervención',
      date: intDate,
      description: intDescription.trim(),
      repairTimeHours: intTimeHours ? parseFloat(intTimeHours) : 1.0,
      technicianOrRole: intTechRole,
      status: intStatus,
      observations: intObservations.trim() || undefined,
    });

    setIsInterventionModalOpen(false);
    setIntDescription('');
    setIntObservations('');
    setIntError('');
  };

  // Filter events
  const filteredEvents = events.filter((evt) => {
    const matchType =
      activeTabFilter === 'Todas' || evt.eventType === activeTabFilter;

    const matchStatus =
      statusFilter === 'Todos' || evt.status === statusFilter;

    const asset = assets.find((a) => a.id === evt.assetId);
    const assetName = asset?.name.toLowerCase() || '';
    const assetCode = asset?.code.toLowerCase() || '';

    const matchText =
      searchTerm === '' ||
      evt.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assetName.includes(searchTerm.toLowerCase()) ||
      assetCode.includes(searchTerm.toLowerCase());

    return matchType && matchStatus && matchText;
  });

  return (
    <div className="space-y-6">
      <AcademicDisclaimer />

      {/* Header and Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Registro de Fallas e Intervenciones
          </h2>
          <p className="text-xs text-slate-500">
            Bitácora técnica de averías imprevistas y actividades de mantenimiento ejecutadas
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setFailError('');
              setIsFailureModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white text-xs font-medium rounded transition-colors shadow-xs"
          >
            <AlertOctagon className="w-4 h-4" />
            <span>Registrar Falla</span>
          </button>

          <button
            onClick={() => {
              setIntError('');
              setIsInterventionModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded transition-colors shadow-xs"
          >
            <Wrench className="w-4 h-4" />
            <span>Registrar Intervención</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Segmented control for Type */}
          <div className="flex items-center p-1 bg-slate-100 rounded text-xs w-full md:w-auto">
            <button
              onClick={() => setActiveTabFilter('Todas')}
              className={`flex-1 md:flex-initial px-3 py-1.5 font-medium rounded transition-colors ${
                activeTabFilter === 'Todas'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos los Eventos ({events.length})
            </button>
            <button
              onClick={() => setActiveTabFilter('Falla')}
              className={`flex-1 md:flex-initial px-3 py-1.5 font-medium rounded transition-colors ${
                activeTabFilter === 'Falla'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Fallas ({events.filter((e) => e.eventType === 'Falla').length})
            </button>
            <button
              onClick={() => setActiveTabFilter('Intervención')}
              className={`flex-1 md:flex-initial px-3 py-1.5 font-medium rounded transition-colors ${
                activeTabFilter === 'Intervención'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Intervenciones ({events.filter((e) => e.eventType === 'Intervención').length})
            </button>
          </div>

          {/* Search box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por código, descripción o activo asociado..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status filter */}
          <div className="w-full md:w-44">
            <select
              aria-label="Filtrar por estado del evento"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="Todos">Estado: Todos</option>
              <option value="Reportada">Reportada</option>
              <option value="En Diagnóstico">En Diagnóstico</option>
              <option value="Resuelta">Resuelta</option>
              <option value="Ejecutada">Ejecutada</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table of Events */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-3 px-4 font-semibold">Código</th>
                <th className="py-3 px-4 font-semibold">Activo Asociado</th>
                <th className="py-3 px-4 font-semibold">Tipo</th>
                <th className="py-3 px-4 font-semibold">Fecha</th>
                <th className="py-3 px-4 font-semibold">Descripción Técnica</th>
                <th className="py-3 px-4 font-semibold">Tiempo Reparación</th>
                <th className="py-3 px-4 font-semibold">Responsable</th>
                <th className="py-3 px-4 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium text-slate-700">No se encontraron eventos</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      No hay registros que coincidan con los criterios de búsqueda.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => {
                  const asset = assets.find((a) => a.id === evt.assetId);

                  return (
                    <tr key={evt.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {evt.code}
                      </td>
                      <td className="py-3 px-4 max-w-[200px]">
                        <button
                          onClick={() => asset && navigateToLifeSheet(asset.id)}
                          className="font-medium text-slate-900 hover:text-teal-700 text-left block truncate"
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
                          className={`inline-flex items-center gap-1 font-medium text-[11px] px-2 py-0.5 rounded ${
                            evt.eventType === 'Falla'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-teal-50 text-teal-800'
                          }`}
                        >
                          {evt.eventType === 'Falla' ? (
                            <AlertOctagon className="w-3 h-3" />
                          ) : (
                            <Wrench className="w-3 h-3" />
                          )}
                          {evt.eventType}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {evt.date}
                      </td>
                      <td className="py-3 px-4 max-w-sm">
                        <p className="text-slate-800">{evt.description}</p>
                        {evt.failureCause && (
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Causa: <span className="italic">{evt.failureCause}</span>
                          </p>
                        )}
                        {evt.observations && (
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Nota: {evt.observations}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {evt.repairTimeHours !== undefined ? (
                          <span>{evt.repairTimeHours} h</span>
                        ) : (
                          <span className="text-slate-400 italic">No registrado</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {evt.technicianOrRole}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded ${
                            evt.status === 'Resuelta' || evt.status === 'Ejecutada'
                              ? 'bg-emerald-50 text-emerald-800'
                              : evt.status === 'En Diagnóstico'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-rose-50 text-rose-800'
                          }`}
                        >
                          {evt.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Registrar Falla */}
      {isFailureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-rose-50/50">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-rose-700" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Registrar Falla de Equipo (Avería)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Bitácora de parada no programada
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsFailureModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitFailure} className="p-5 overflow-y-auto space-y-4 text-xs">
              {failError && (
                <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{failError}</span>
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Activo Afectado <span className="text-rose-500">*</span>
                </label>
                <select
                  value={failAssetId}
                  onChange={(e) => setFailAssetId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-rose-600"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.code} — {a.name} ({a.internalLocation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Fecha del Evento <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={failDate}
                    onChange={(e) => setFailDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-rose-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Tiempo de Reparación (Horas)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder="Ej. 2.5"
                    value={failRepairTime}
                    onChange={(e) => setFailRepairTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded font-mono focus:outline-none focus:ring-1 focus:ring-rose-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Descripción del Síntoma o Falla <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Detalla lo que ocurrió: ruido anómalo, sobrecalentamiento, parada súbita..."
                  value={failDescription}
                  onChange={(e) => setFailDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-rose-600 focus:bg-white resize-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Causa Raíz Detectada (si se conoce)
                </label>
                <input
                  type="text"
                  placeholder="Ej. Desgaste en banda de tracción, fallo en contactor..."
                  value={failCause}
                  onChange={(e) => setFailCause(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-rose-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Responsable / Rol que Reporta
                  </label>
                  <select
                    value={failTechRole}
                    onChange={(e) => setFailTechRole(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-rose-600"
                  >
                    {ROLES_LIST.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Estado de la Falla
                  </label>
                  <select
                    value={failStatus}
                    onChange={(e) => setFailStatus(e.target.value as EventStatus)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-rose-600"
                  >
                    <option value="Reportada">Reportada</option>
                    <option value="En Diagnóstico">En Diagnóstico</option>
                    <option value="Resuelta">Resuelta</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFailureModalOpen(false)}
                  className="px-3 py-2 text-slate-600 hover:text-slate-800 font-medium hover:bg-slate-100 rounded transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white font-medium rounded transition-colors shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Guardar Falla</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Registrar Intervención */}
      {isInterventionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-teal-50/50">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-teal-700" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Registrar Intervención de Mantenimiento
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Bitácora de ajuste, lubricación o recambio preventivo
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInterventionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitIntervention} className="p-5 overflow-y-auto space-y-4 text-xs">
              {intError && (
                <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{intError}</span>
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Activo Intervenido <span className="text-rose-500">*</span>
                </label>
                <select
                  value={intAssetId}
                  onChange={(e) => setIntAssetId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.code} — {a.name} ({a.internalLocation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Fecha de Ejecución <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={intDate}
                    onChange={(e) => setIntDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Horas de Trabajo Invertidas
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder="Ej. 1.5"
                    value={intTimeHours}
                    onChange={(e) => setIntTimeHours(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded font-mono focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Descripción del Trabajo Realizado <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Detalla las acciones: cambio de rodamientos, engrase general, ajuste de cuchillas..."
                  value={intDescription}
                  onChange={(e) => setIntDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Técnico / Responsable
                  </label>
                  <select
                    value={intTechRole}
                    onChange={(e) => setIntTechRole(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    {ROLES_LIST.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Estado de la Intervención
                  </label>
                  <select
                    value={intStatus}
                    onChange={(e) => setIntStatus(e.target.value as EventStatus)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    <option value="Ejecutada">Ejecutada</option>
                    <option value="En Diagnóstico">En Diagnóstico</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Observaciones adicionales o repuestos usados
                </label>
                <input
                  type="text"
                  placeholder="Ej. Se utilizó grasa de litio grado EP-2 y retenedores nuevos..."
                  value={intObservations}
                  onChange={(e) => setIntObservations(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsInterventionModalOpen(false)}
                  className="px-3 py-2 text-slate-600 hover:text-slate-800 font-medium hover:bg-slate-100 rounded transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded transition-colors shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Guardar Intervención</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
