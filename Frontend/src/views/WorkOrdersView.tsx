import React, { useState } from 'react';
import {
  ClipboardList,
  Plus,
  Search,
  Filter,
  X,
  AlertCircle,
  Check,
  Calendar,
  Clock,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import {
  WorkOrder,
  WorkOrderStatus,
  CriticalityLevel,
  MaintenanceType,
} from '../types';
import { ROLES_LIST } from '../data/mockData';
import { AcademicDisclaimer } from '../components/AcademicDisclaimer';

interface WorkOrdersViewProps {
  initialNewOrderModalOpen?: boolean;
}

export const WorkOrdersView: React.FC<WorkOrdersViewProps> = ({
  initialNewOrderModalOpen = false,
}) => {
  const {
    assets,
    workOrders,
    addWorkOrder,
    updateWorkOrderStatus,
    navigateToLifeSheet,
  } = useMaintenance();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [priorityFilter, setPriorityFilter] = useState<string>('Todas');
  const [typeFilter, setTypeFilter] = useState<string>('Todos');
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(initialNewOrderModalOpen);
  const [formAssetId, setFormAssetId] = useState(assets[0]?.id || '');
  const [formDescription, setFormDescription] = useState('');
  const [formType, setFormType] = useState<MaintenanceType>('Preventivo');
  const [formPriority, setFormPriority] = useState<CriticalityLevel>('Media');
  const [formScheduledDate, setFormScheduledDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [formAssignedRole, setFormAssignedRole] = useState(ROLES_LIST[0]);
  const [formEstDuration, setFormEstDuration] = useState('2.0');
  const [validationError, setValidationError] = useState('');

  const handleOpenModal = () => {
  const initialAsset = assets[0];

  setFormAssetId(initialAsset?.id || '');
  setFormDescription('');
  setFormType('Preventivo');

  // Regla preliminar: sugerir prioridad según criticidad.
  setFormPriority(initialAsset?.criticality || 'Media');

  setFormAssignedRole(ROLES_LIST[0]);
  setFormEstDuration('2.0');
  setValidationError('');
  setIsModalOpen(true);
};

  const handleSubmitOrder = async (e: React.FormEvent) => {
  e.preventDefault();

  if (isSavingOrder) {
    return;
  }

  if (!formDescription.trim()) {
    setValidationError('La descripción de la orden es obligatoria.');
    return;
  }

  if (!formAssetId) {
    setValidationError('Debes seleccionar un activo asociado.');
    return;
  }

  const nextCount = workOrders.length + 1;
  const year = new Date().getFullYear();
const uniquePart = crypto.randomUUID()
  .replace(/-/g, '')
  .slice(0, 8)
  .toUpperCase();

const code = `OT-${year}-${uniquePart}`;

  setValidationError('');
  setIsSavingOrder(true);

  try {
    await addWorkOrder({
      code,
      assetId: formAssetId,
      maintenanceType: formType,
      priority: formPriority,
      scheduledDate: formScheduledDate,
      assignedRole: formAssignedRole,
      status: 'Programada',
      description: formDescription.trim(),
      estimatedDurationHours: parseFloat(formEstDuration) || 2.0,
    });

    setIsModalOpen(false);
  } catch (error) {
    setValidationError(
      error instanceof Error
        ? `No se pudo guardar la orden: ${error.message}`
        : 'No se pudo guardar la orden. Inténtalo nuevamente.'
    );

  } finally {
    setIsSavingOrder(false);
  }
};


  // Filter orders
  const filteredOrders = workOrders.filter((order) => {
    const matchStatus =
      statusFilter === 'Todos' || order.status === statusFilter;
    const matchPriority =
      priorityFilter === 'Todas' || order.priority === priorityFilter;
    const matchType =
      typeFilter === 'Todos' || order.maintenanceType === typeFilter;

    const asset = assets.find((a) => a.id === order.assetId);
    const assetName = asset?.name.toLowerCase() || '';

    const matchText =
      searchTerm === '' ||
      order.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.assignedRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assetName.includes(searchTerm.toLowerCase());

    return matchStatus && matchPriority && matchType && matchText;
  });

  return (
    <div className="space-y-6">
      <AcademicDisclaimer />

      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Gestión de Órdenes de Trabajo (OT)
          </h2>
          <p className="text-xs text-slate-500">
            Control de programación, responsabilidades y ciclo de vida de mantenimiento
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Orden</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por código, descripción, técnico o activo..."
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

          {/* Status Filter */}
          <div>
            <select
              aria-label="Filtrar por estado de la orden"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="Todos">Estado: Todos</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Programada">Programada</option>
              <option value="En ejecución">En ejecución</option>
              <option value="Completada">Completada</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              aria-label="Filtrar por prioridad"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="Todas">Prioridad: Todas</option>
              <option value="Baja">Baja</option>
              <option value="Media">Media</option>
              <option value="Alta">Alta</option>
              <option value="Crítica">Crítica</option>
            </select>
          </div>

          {/* Maintenance Type Filter */}
          <div>
            <select
              aria-label="Filtrar por tipo de mantenimiento"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="Todos">Tipo: Todos</option>
              <option value="Preventivo">Preventivo</option>
              <option value="Correctivo">Correctivo</option>
              <option value="Inspección / basada en condición">Inspección / basada en condición</option>
            </select>
          </div>
        </div>

        {(searchTerm || statusFilter !== 'Todos' || priorityFilter !== 'Todas' || typeFilter !== 'Todos') && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              Mostrando {filteredOrders.length} de {workOrders.length} órdenes de trabajo
            </span>
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('Todos');
                setPriorityFilter('Todas');
                setTypeFilter('Todos');
              }}
              className="text-teal-700 hover:text-teal-800 font-medium hover:underline"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-3 px-4 font-semibold">Código</th>
                <th className="py-3 px-4 font-semibold">Activo Asociado</th>
                <th className="py-3 px-4 font-semibold">Tipo</th>
                <th className="py-3 px-4 font-semibold">Prioridad</th>
                <th className="py-3 px-4 font-semibold">Fecha Creación</th>
                <th className="py-3 px-4 font-semibold">Programada</th>
                <th className="py-3 px-4 font-semibold">Responsable</th>
                <th className="py-3 px-4 font-semibold">Estado (Editable)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium text-slate-700">No se encontraron órdenes de trabajo</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Prueba ajustando los filtros o registra una nueva orden.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const asset = assets.find((a) => a.id === order.assetId);

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {order.code}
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
                          className={`font-medium ${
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
                          className={`font-medium ${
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
                      <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                        {order.createdAt}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {order.scheduledDate}
                      </td>
                      <td className="py-3 px-4 text-slate-600 truncate max-w-[140px]" title={order.assignedRole}>
                        {order.assignedRole}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Actualizar estado de orden ${order.code}`}
                          value={order.status}
                          onChange={(e) =>
                            updateWorkOrderStatus(order.id, e.target.value as WorkOrderStatus)
                          }
                          className={`text-[11px] font-medium rounded border px-2.5 py-1 bg-white cursor-pointer transition-colors shadow-xs ${
                            order.status === 'Completada'
                              ? 'border-emerald-300 text-emerald-800 bg-emerald-50/60'
                              : order.status === 'En ejecución'
                              ? 'border-teal-300 text-teal-800 bg-teal-50/60'
                              : order.status === 'Programada'
                              ? 'border-sky-300 text-sky-800'
                              : 'border-amber-300 text-amber-800 bg-amber-50/60'
                          }`}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="Programada">Programada</option>
                          <option value="En ejecución">En ejecución</option>
                          <option value="Completada">Completada</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Nueva Orden */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-teal-50/40">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-teal-700" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Generar Nueva Orden de Trabajo (OT)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Asignación y programación de tareas de mantenimiento
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitOrder} className="p-5 overflow-y-auto space-y-4 text-xs">
              {validationError && (
                <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Activo o Equipo Asociado <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formAssetId}
                  onChange={(e) => {
		  const assetId = e.target.value;
                  const selectedAsset = assets.find(
                    (asset) => asset.id === assetId
                  );

  setFormAssetId(assetId);
  setFormPriority(selectedAsset?.criticality || 'Media');
}}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.code} — {a.name} ({a.internalLocation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Descripción Detallada de la Actividad <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Ej. Realizar engrase de rodamientos de motor principal, medir resistencia de aislamiento y verificar protecciones..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Tipo de Mantenimiento <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as MaintenanceType)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    <option value="Preventivo">Preventivo</option>
                    <option value="Correctivo">Correctivo</option>
                    <option value="Inspección / basada en condición">Inspección / basada en condición</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Prioridad Asignada <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as CriticalityLevel)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                    <option value="Crítica">Crítica</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Fecha Programada <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formScheduledDate}
                    onChange={(e) => setFormScheduledDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Duración Estimada (Horas)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={formEstDuration}
                    onChange={(e) => setFormEstDuration(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded font-mono focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Rol o Técnico Asignado
                </label>
                <select
                  value={formAssignedRole}
                  onChange={(e) => setFormAssignedRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                >
                  {ROLES_LIST.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-2 text-slate-600 hover:text-slate-800 font-medium hover:bg-slate-100 rounded transition-colors"
                >
                  Cancelar
                </button>
                <button
  type="submit"
  disabled={isSavingOrder}
  className={`flex items-center gap-1.5 px-4 py-2 text-white font-medium rounded transition-colors shadow-xs ${
    isSavingOrder
      ? 'bg-slate-400 cursor-not-allowed opacity-70'
      : 'bg-teal-600 hover:bg-teal-700'
  }`}
>
  <Check className="w-3.5 h-3.5" />
  <span>
    {isSavingOrder ? 'Guardando...' : 'Crear Orden'}
  </span>
</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
