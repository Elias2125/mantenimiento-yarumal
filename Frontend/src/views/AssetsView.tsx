import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Filter,
  FileSpreadsheet,
  X,
  AlertCircle,
  Building,
  Check,
} from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import {
  Asset,
  CriticalityLevel,
  AssetStatus,
} from '../types';
import { CATEGORIES_LIST } from '../data/mockData';
import { AcademicDisclaimer } from '../components/AcademicDisclaimer';

interface AssetsViewProps {
  isModalOpenInitially?: boolean;
}

export const AssetsView: React.FC<AssetsViewProps> = () => {
  const { assets, assetsLoading, addAsset, navigateToLifeSheet } = useMaintenance();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedCriticality, setSelectedCriticality] = useState<string>('Todas');
  const [selectedStatus, setSelectedStatus] = useState<string>('Todos');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(CATEGORIES_LIST[0]);
  const [formBrandModel, setFormBrandModel] = useState('');
  const [formInternalLocation, setFormInternalLocation] = useState('');
  const [formAcquisitionDate, setFormAcquisitionDate] = useState('');
  const [formCriticality, setFormCriticality] = useState<CriticalityLevel>('Media');
  const [formStatus, setFormStatus] = useState<AssetStatus>('Operativo');
  const [formObservations, setFormObservations] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Suggested code generation
  const handleOpenNewModal = () => {
    const nextNum = (assets.length + 1).toString().padStart(3, '0');
    setFormCode(`ACT-YAR-${nextNum}`);
    setFormName('');
    setFormCategory(CATEGORIES_LIST[0]);
    setFormBrandModel('');
    setFormInternalLocation('');
    setFormAcquisitionDate('');
    setFormCriticality('Media');
    setFormStatus('Operativo');
    setFormObservations('');
    setValidationError('');
    setIsModalOpen(true);
  };


const handleSaveAsset = async (e: React.FormEvent) => {
  e.preventDefault();

  if (isSaving) return;

  if (!formCode.trim()) {
    setValidationError('El código del activo es obligatorio.');
    return;
  }

  if (!formName.trim()) {
    setValidationError('El nombre del equipo es obligatorio.');
    return;
  }

  if (!formInternalLocation.trim()) {
    setValidationError('La ubicación interna es obligatoria.');
    return;
  }

  setIsSaving(true);
  setValidationError('');

  try {
    await addAsset({
      code: formCode.trim().toUpperCase(),
      name: formName.trim(),
      category: formCategory,
      brandModel: formBrandModel.trim() || 'No especificada',
      internalLocation: formInternalLocation.trim(),
      acquisitionDate: formAcquisitionDate || undefined,
      criticality: formCriticality,
      status: formStatus,
      observations: formObservations.trim() || undefined,
      technicalSpecs: {
        power: 'Por definir en ficha técnica',
        voltage: '220V estándar',
        capacity: 'Industrial',
      },
    });

    setIsModalOpen(false);
  } catch (error) {
    setValidationError(
      error instanceof Error
        ? error.message
        : 'No fue posible registrar el activo.'
    );
  } finally {
    setIsSaving(false);
  }
};


  // Filtered Assets
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchText =
        searchTerm === '' ||
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.internalLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.brandModel.toLowerCase().includes(searchTerm.toLowerCase());

      const matchCategory =
        selectedCategory === 'Todas' || asset.category === selectedCategory;

      const matchCriticality =
        selectedCriticality === 'Todas' || asset.criticality === selectedCriticality;

      const matchStatus =
        selectedStatus === 'Todos' || asset.status === selectedStatus;

      return matchText && matchCategory && matchCriticality && matchStatus;
    });
  }, [assets, searchTerm, selectedCategory, selectedCriticality, selectedStatus]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('Todas');
    setSelectedCriticality('Todas');
    setSelectedStatus('Todos');
  };

  return (
    <div className="space-y-6">
      <AcademicDisclaimer />

      {/* Header action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Inventario de Activos y Equipos
          </h2>
          <p className="text-xs text-slate-500">
            Registro técnico de maquinaria industrial y comercial para pymes de Yarumal
          </p>
        </div>

        <button
          onClick={handleOpenNewModal}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Activo</span>
        </button>
      </div>

      {/* Search and Filters Strip */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Text search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por código, nombre, ubicación o modelo..."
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

          {/* Category filter */}
          <div className="w-full md:w-56">
            <select
              aria-label="Filtrar por categoría"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="Todas">Categoría: Todas</option>
              {CATEGORIES_LIST.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Criticality filter */}
          <div className="w-full md:w-44">
            <select
              aria-label="Filtrar por criticidad"
              value={selectedCriticality}
              onChange={(e) => setSelectedCriticality(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="Todas">Criticidad: Todas</option>
              <option value="Baja">Baja</option>
              <option value="Media">Media</option>
              <option value="Alta">Alta</option>
              <option value="Crítica">Crítica</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="w-full md:w-44">
            <select
              aria-label="Filtrar por estado"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="Todos">Estado: Todos</option>
              <option value="Operativo">Operativo</option>
              <option value="En Mantenimiento">En Mantenimiento</option>
              <option value="En Observación">En Observación</option>
              <option value="Fuera de Servicio">Fuera de Servicio</option>
            </select>
          </div>
        </div>

        {/* Applied filters bar */}
        {(searchTerm || selectedCategory !== 'Todas' || selectedCriticality !== 'Todas' || selectedStatus !== 'Todos') && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2 text-slate-500">
              <Filter className="w-3.5 h-3.5" />
              <span>
                Mostrando {filteredAssets.length} de {assets.length} activos
              </span>
            </div>
            <button
              onClick={resetFilters}
              className="text-teal-700 hover:text-teal-800 font-medium hover:underline"
            >
              Restablecer filtros
            </button>
          </div>
        )}
      </div>

      {/* Assets Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-3 px-4 font-semibold">Código</th>
                <th className="py-3 px-4 font-semibold">Nombre del Equipo</th>
                <th className="py-3 px-4 font-semibold">Categoría</th>
                <th className="py-3 px-4 font-semibold">Ubicación Interna</th>
                <th className="py-3 px-4 font-semibold">Criticidad</th>
                <th className="py-3 px-4 font-semibold">Estado</th>
                <th className="py-3 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assetsLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    Consultando activos en la base de datos...
                  </td>
                </tr>
              ) : filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <Building className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium text-slate-700">No se encontraron activos</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Prueba modificando los filtros o registra un nuevo equipo.
                    </p>
                    <button
                      onClick={resetFilters}
                      className="mt-3 px-3 py-1.5 text-xs text-teal-700 border border-teal-200 rounded hover:bg-teal-50"
                    >
                      Limpiar filtros
                    </button>
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  return (
                    <tr key={asset.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {asset.code}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => navigateToLifeSheet(asset.id)}
                          className="font-semibold text-slate-900 hover:text-teal-700 text-left block"
                        >
                          {asset.name}
                        </button>
                        <span className="text-[11px] text-slate-400 block truncate">
                          {asset.brandModel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {asset.category}
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-[200px] truncate" title={asset.internalLocation}>
                        {asset.internalLocation}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            asset.criticality === 'Crítica'
                              ? 'text-rose-700'
                              : asset.criticality === 'Alta'
                              ? 'text-amber-700'
                              : asset.criticality === 'Media'
                              ? 'text-sky-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {asset.criticality}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded ${
                            asset.status === 'Operativo'
                              ? 'bg-emerald-50 text-emerald-800'
                              : asset.status === 'En Mantenimiento'
                              ? 'bg-amber-50 text-amber-800'
                              : asset.status === 'En Observación'
                              ? 'bg-sky-50 text-sky-800'
                              : 'bg-rose-50 text-rose-800'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              asset.status === 'Operativo'
                                ? 'bg-emerald-500'
                                : asset.status === 'En Mantenimiento'
                                ? 'bg-amber-500'
                                : asset.status === 'En Observación'
                                ? 'bg-sky-500'
                                : 'bg-rose-500'
                            }`}
                          />
                          {asset.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => navigateToLifeSheet(asset.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-teal-700 hover:text-white hover:bg-teal-700 rounded border border-teal-200 transition-colors"
                          title="Consultar ficha completa y trazabilidad"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>Hoja de Vida</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Nuevo Activo */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Registrar Nuevo Activo o Equipo
                </h3>
                <p className="text-[11px] text-slate-500">
                  Formulario preliminar de demostración para pymes de Yarumal
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveAsset} className="p-5 overflow-y-auto space-y-4 text-xs">
              {validationError && (
                <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Código del Activo <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. ACT-YAR-009"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded font-mono focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Categoría <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    {CATEGORIES_LIST.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nombre del Equipo <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Batidora Planetaria Industrial 40L"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Marca y Modelo (si se conocen)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Hobart - Mod. HL400"
                    value={formBrandModel}
                    onChange={(e) => setFormBrandModel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Ubicación Interna en Planta <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Sala de Mezclado - Puesto 2"
                    value={formInternalLocation}
                    onChange={(e) => setFormInternalLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Fecha de Adquisición (Opcional)
                  </label>
                  <input
                    type="date"
                    value={formAcquisitionDate}
                    onChange={(e) => setFormAcquisitionDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Criticidad Inicial
                  </label>
                  <select
                    value={formCriticality}
                    onChange={(e) => setFormCriticality(e.target.value as CriticalityLevel)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                    <option value="Crítica">Crítica</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Estado Operativo <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AssetStatus)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    <option value="Operativo">Operativo</option>
                    <option value="En Mantenimiento">En Mantenimiento</option>
                    <option value="En Observación">En Observación</option>
                    <option value="Fuera de Servicio">Fuera de Servicio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Observaciones Técnicas o de Seguridad
                </label>
                <textarea
                  rows={2}
                  placeholder="Detalles sobre criticidad, protecciones requeridas o estado de instalación..."
                  value={formObservations}
                  onChange={(e) => setFormObservations(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => !isSaving && setIsModalOpen(false)}
                  disabled={isSaving}
                  className="px-3.5 py-2 text-slate-600 hover:text-slate-800 font-medium hover:bg-slate-100 rounded transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Guardando...' : 'Guardar Activo'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
