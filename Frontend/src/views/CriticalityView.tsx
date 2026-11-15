import React, { useState } from 'react';
import {
  ShieldAlert,
  Sliders,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Building,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import { CriticalityLevel } from '../types';
import { AcademicDisclaimer } from '../components/AcademicDisclaimer';

export const CriticalityView: React.FC = () => {
  const {
    assets,
    criticalityAssessments,
    addCriticalityAssessment,
    updateAsset,
    navigateToLifeSheet,
  } = useMaintenance();

  // Interactive Demonstration Simulator State
  const [selectedAssetForSim, setSelectedAssetForSim] = useState<string>('');

  const selectedAssetId =
    assets.some((asset) => asset.id === selectedAssetForSim)
      ? selectedAssetForSim
      : assets[0]?.id || '';
  const [impactScore, setImpactScore] = useState<number>(4);
  const [safetyScore, setSafetyScore] = useState<number>(3);
  const [frequencyScore, setFrequencyScore] = useState<number>(3);
  const [downtimeScore, setDowntimeScore] = useState<number>(4);
  const [isSavingAssessment, setIsSavingAssessment] = useState(false);
  const [isUpdatingCriticality, setIsUpdatingCriticality] = useState(false);

  // Demonstration Weighted Formulation:
  // Score total = (Impact * 0.35) + (Safety * 0.30) + (Downtime * 0.20) + (Frequency * 0.15)
  const weightedTotal =
    impactScore * 0.35 +
    safetyScore * 0.30 +
    downtimeScore * 0.20 +
    frequencyScore * 0.15;

  let calculatedLevel: CriticalityLevel = 'Baja';
  let responseWindow = 'Mantenimiento de rutina programado (> 15 días)';
  let levelColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';

  if (weightedTotal >= 4.0) {
    calculatedLevel = 'Crítica';
    responseWindow = 'Atención inmediata prioritaria (< 4 horas)';
    levelColor = 'text-rose-700 bg-rose-50 border-rose-200';
  } else if (weightedTotal >= 3.0) {
    calculatedLevel = 'Alta';
    responseWindow = 'Atención prioritaria programada (< 24 horas)';
    levelColor = 'text-amber-700 bg-amber-50 border-amber-200';
  } else if (weightedTotal >= 2.0) {
    calculatedLevel = 'Media';
    responseWindow = 'Atención en cronograma semanal (< 7 días)';
    levelColor = 'text-sky-700 bg-sky-50 border-sky-200';
  }

  const handleSaveAssessment = async () => {
  if (!selectedAssetId || isSavingAssessment) {
    return;
  }

  setIsSavingAssessment(true);

  try {
    await addCriticalityAssessment({
      assetId: selectedAssetId,
      operationalImpact: impactScore,
      safetyRisk: safetyScore,
      failureFrequency: frequencyScore,
      downtimeConsequence: downtimeScore,
      notes: 'Evaluación realizada desde el módulo de criticidad.',
    });
  } catch (error) {
    // El contexto ya muestra la notificación de error.
    console.error('Error al guardar la evaluación de criticidad:', error);
  } finally {
    setIsSavingAssessment(false);
  }

};

  const selectedAssetAssessments = criticalityAssessments
  .filter((assessment) => assessment.assetId === selectedAssetId)
  .sort(
    (a, b) =>
      new Date(b.assessedAt).getTime() -
      new Date(a.assessedAt).getTime()
  );

  const latestAssessment = selectedAssetAssessments[0];

const assessedCriticalityLevel: CriticalityLevel | null =
  latestAssessment
    ? latestAssessment.score >= 75
      ? 'Crítica'
      : latestAssessment.score >= 50
        ? 'Alta'
        : latestAssessment.score >= 25
          ? 'Media'
          : 'Baja'
    : null;

const selectedAsset = assets.find(
  (asset) => asset.id === selectedAssetId
);

const criticalityMismatch =
  selectedAsset &&
  assessedCriticalityLevel &&
  selectedAsset.criticality !== assessedCriticalityLevel;

const handleApplyCriticality = async () => {
  if (
    !selectedAsset ||
    !assessedCriticalityLevel ||
    !criticalityMismatch ||
    isUpdatingCriticality
  ) {
    return;
  }

  const confirmed = window.confirm(
    `¿Desea actualizar la criticidad del equipo ${selectedAsset.code} ` +
    `de "${selectedAsset.criticality}" a "${assessedCriticalityLevel}"?`
  );

  if (!confirmed) {
    return;
  }

  setIsUpdatingCriticality(true);

  try {
    await updateAsset(selectedAsset.id, {
      criticality: assessedCriticalityLevel,
    });
  } catch (error) {
    console.error(
      'Error al actualizar la clasificación del activo:',
      error
    );
  } finally {
    setIsUpdatingCriticality(false);
  }
};

  // Assets grouped by criticality
  const criticalAssets = assets.filter((a) => a.criticality === 'Crítica');
  const highAssets = assets.filter((a) => a.criticality === 'Alta');
  const mediumAssets = assets.filter((a) => a.criticality === 'Media');
  const lowAssets = assets.filter((a) => a.criticality === 'Baja');

  return (
    <div className="space-y-6">
      <AcademicDisclaimer />

      {/* Header explanation */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-teal-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Metodología Preliminar de Criticidad y Priorización
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed max-w-4xl">
          En las pymes de Yarumal, donde la capacidad técnica y presupuestal es ajustada, la priorización del mantenimiento permite concentrar esfuerzos en equipos que detienen la producción o comprometen la seguridad del personal. A continuación se presentan las <strong>reglas de demostración académica</strong> aplicadas en este prototipo.
        </p>
        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded text-xs text-amber-800">
          <strong>Aviso metodológico:</strong> Los factores y ponderaciones aquí presentados son <em>criterios preliminares de demostración con fines académicos</em>. No representan una ponderación validada institucionalmente por empresas específicas y deberán calibrarse en campo durante la fase de investigación aplicada.
        </div>
      </div>

      {/* 4 Demonstration Factors Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <span className="text-xs font-bold text-slate-800">1. Impacto Operativo</span>
              <span className="text-[11px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                Ponderación: 35%
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mide si el equipo es cuello de botella directo en la línea de producción o si existe redundancia de respaldo en planta.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
            Escala: 1 (Sin impacto) a 5 (Parada total)
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <span className="text-xs font-bold text-slate-800">2. Seguridad Laboral</span>
              <span className="text-[11px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                Ponderación: 30%
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Evalúa el riesgo de accidentes laborales (quemaduras, cortes, atrapamiento o explosión) en caso de mal funcionamiento.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
            Escala: 1 (Riesgo mínimo) a 5 (Peligro grave)
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <span className="text-xs font-bold text-slate-800">3. Consecuencia Parada</span>
              <span className="text-[11px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                Ponderación: 20%
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pérdida de materia prima perecedera (ej. lácteos sin frío, masa fermentada sin hornear) o incumplimiento a clientes.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
            Escala: 1 (Poco costo) a 5 (Pérdida crítica)
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <span className="text-xs font-bold text-slate-800">4. Frecuencia de Fallas</span>
              <span className="text-[11px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                Ponderación: 15%
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Comportamiento histórico de confiabilidad. Equipos propensos a descalibraciones frecuentes requieren mayor seguimiento.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
            Escala: 1 (Rara vez falla) a 5 (Semanal)
          </div>
        </div>
      </div>

      {/* Interactive Simulator: Evaluador de Criticidad */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Simulador Interactivo de Reglas de Demostración
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Calibración de prueba en tiempo real
          </span>
        </div>

      {/* Selección del equipo que se evaluará */}
<div className="space-y-2">
  <label
    htmlFor="criticality-asset"
    className="block text-xs font-semibold text-slate-700"
  >
    Equipo que se desea evaluar
  </label>

  <select
    id="criticality-asset"
    value={selectedAssetId}
    onChange={(e) => setSelectedAssetForSim(e.target.value)}
    disabled={assets.length === 0}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
  >
    {assets.length === 0 ? (
      <option value="">No hay equipos registrados</option>
    ) : (
      assets.map((asset) => (
        <option key={asset.id} value={asset.id}>
          {asset.code} - {asset.name}
        </option>
      ))
    )}
  </select>

  <p className="text-xs text-slate-500">
    Seleccione un equipo registrado para asociarle la evaluación de criticidad.
  </p>
</div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Sliders Area (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Factor 1 */}
            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-800">Impacto Operativo (35%)</span>
                <span className="font-mono font-bold text-slate-900">{impactScore} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                aria-label="Impacto Operativo (1 a 5)"
                value={impactScore}
                onChange={(e) => setImpactScore(parseInt(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                <span>1: Auxiliar sustituible</span>
                <span>3: Retrasa pedidos</span>
                <span>5: Detiene toda la planta</span>
              </div>
            </div>

            {/* Factor 2 */}
            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-800">Seguridad Laboral y Ambiental (30%)</span>
                <span className="font-mono font-bold text-slate-900">{safetyScore} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                aria-label="Seguridad Laboral y Ambiental (1 a 5)"
                value={safetyScore}
                onChange={(e) => setSafetyScore(parseInt(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                <span>1: Sin riesgo físico</span>
                <span>3: Exposición térmica/mecánica</span>
                <span>5: Riesgo severo de accidente</span>
              </div>
            </div>

            {/* Factor 3 */}
            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-800">Consecuencia de la Interrupción (20%)</span>
                <span className="font-mono font-bold text-slate-900">{downtimeScore} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                aria-label="Consecuencia de la Interrupción (1 a 5)"
                value={downtimeScore}
                onChange={(e) => setDowntimeScore(parseInt(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                <span>1: Pérdida económica mínima</span>
                <span>3: Merma parcial de lote</span>
                <span>5: Pérdida total de materia prima</span>
              </div>
            </div>

            {/* Factor 4 */}
            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-800">Frecuencia Histórica de Averías (15%)</span>
                <span className="font-mono font-bold text-slate-900">{frequencyScore} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                aria-label="Frecuencia Histórica de Averías (1 a 5)"
                value={frequencyScore}
                onChange={(e) => setFrequencyScore(parseInt(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                <span>1: Falla &lt; 1 vez al año</span>
                <span>3: Falla trimestral</span>
                <span>5: Fallas recurrentes mensuales</span>
              </div>
            </div>
          </div>

          {/* Outcome Result Card (4 cols) */}
          <div className="lg:col-span-4 bg-slate-50 p-5 rounded-lg border border-slate-200 flex flex-col justify-between h-full space-y-4">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Resultado de Demostración
              </span>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold font-mono text-slate-900">
                  {weightedTotal.toFixed(2)}
                </span>
                <span className="text-xs text-slate-500">/ 5.00 Ptos</span>
              </div>

              <div className="mt-3">
                <span className="text-xs text-slate-500 block mb-1">Nivel Asignado:</span>
                <span
                  className={`inline-block px-3 py-1 rounded text-sm font-bold border ${levelColor}`}
                >
                  Criticidad {calculatedLevel}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200">
                <span className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Ventana de Atención Recomendada:
                </span>
                <p className="text-xs text-slate-600 font-medium">
                  {responseWindow}
                </p>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 pt-3 border-t border-slate-200">
              Fórmula: <code className="font-mono">(Imp×0.35)+(Seg×0.30)+(Con×0.20)+(Fre×0.15)</code>
            </div>
          </div>
        </div>
      </div>

      {/* Registro de evaluación en PostgreSQL */}
<div className="bg-white rounded-lg border border-slate-200 p-4 space-y-2">
  <button
    type="button"
    onClick={handleSaveAssessment}
    disabled={!selectedAssetId || isSavingAssessment}
    className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
  >
    {isSavingAssessment
      ? 'Guardando evaluación...'
      : 'Guardar evaluación de criticidad'}
  </button>

  <p className="text-xs text-slate-500">
    La evaluación se almacenará en PostgreSQL. El puntaje definitivo
    será calculado por Django. Esta acción no modifica automáticamente
    la clasificación del activo.
  </p>
</div>

      {/* Historial de evaluaciones de criticidad */}
<div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
  <div>
    <h3 className="text-sm font-bold text-slate-900">
      Historial de Evaluaciones de Criticidad
    </h3>
    <p className="text-xs text-slate-500 mt-1">
      Evaluaciones registradas en PostgreSQL para el equipo seleccionado.
    </p>
  </div>

  {selectedAssetAssessments.length === 0 ? (
    <p className="text-sm text-slate-500">
      Este equipo todavía no tiene evaluaciones registradas.
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="p-3">Fecha</th>
            <th className="p-3">Impacto</th>
            <th className="p-3">Seguridad</th>
            <th className="p-3">Frecuencia</th>
            <th className="p-3">Parada</th>
            <th className="p-3">Puntaje</th>
          </tr>
        </thead>
        <tbody>
          {selectedAssetAssessments.map((assessment) => (
            <tr key={assessment.id} className="border-t border-slate-100">
              <td className="p-3">
                {new Date(assessment.assessedAt).toLocaleString('es-CO')}
              </td>
              <td className="p-3">{assessment.operationalImpact}/5</td>
              <td className="p-3">{assessment.safetyRisk}/5</td>
              <td className="p-3">{assessment.failureFrequency}/5</td>
              <td className="p-3">{assessment.downtimeConsequence}/5</td>
              <td className="p-3 font-bold text-teal-700">
                {assessment.score.toFixed(2)}/100
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>

       {/* Comparación entre clasificación registrada y evaluación */}
{selectedAsset && latestAssessment && assessedCriticalityLevel && (
  <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
    <h3 className="text-sm font-bold text-slate-900">
      Comparación de Criticidad del Equipo
    </h3>

    <p className="text-xs text-slate-600">
      Equipo: {selectedAsset.code} - {selectedAsset.name}
    </p>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="bg-slate-50 rounded-lg p-3">
        <p className="text-xs text-slate-500">
          Clasificación registrada en el inventario
        </p>
        <p className="text-lg font-bold text-slate-900">
          {selectedAsset.criticality}
        </p>
      </div>

      <div className="bg-teal-50 rounded-lg p-3">
        <p className="text-xs text-teal-700">
          Resultado de la última evaluación
        </p>
        <p className="text-lg font-bold text-teal-900">
          {assessedCriticalityLevel}
        </p>
        <p className="text-xs text-teal-700">
          Puntaje: {latestAssessment.score.toFixed(2)}/100
        </p>
      </div>
    </div>

    <p className="text-xs text-slate-600">
      {criticalityMismatch
        ? 'La evaluación sugiere revisar la clasificación registrada del equipo. La actualización requiere una decisión explícita.'
        : 'La clasificación registrada coincide con la última evaluación disponible.'}
      {criticalityMismatch && (
  <button
    type="button"
    onClick={handleApplyCriticality}
    disabled={isUpdatingCriticality}
    className="px-4 py-2.5 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
  >
    {isUpdatingCriticality
      ? 'Actualizando clasificación...'
      : 'Aplicar clasificación recomendada'}
  </button>
)}
    </p>
  </div>
)}

      {/* Equipment Grouped by Criticality Matrix */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Inventario de Equipos Clasificado por Nivel de Criticidad
            </h3>
            <p className="text-xs text-slate-500">
              Distribución de los {assets.length} activos registrados según su impacto estimado
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Crítica */}
          <div className="border border-rose-200 bg-rose-50/30 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-rose-200">
              <span className="text-xs font-bold text-rose-800">Crítica</span>
              <span className="text-xs font-mono font-semibold text-rose-700">
                {criticalAssets.length} equipos
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Parada inadmisible. Monitoreo diario obligatorio.
            </p>
            <div className="space-y-1.5 pt-1">
              {criticalAssets.map((a) => (
                <button
                  key={a.id}
                  onClick={() => navigateToLifeSheet(a.id)}
                  className="w-full text-left p-2 rounded bg-white border border-rose-100 hover:border-rose-300 transition-colors shadow-2xs group"
                >
                  <span className="font-medium text-xs text-slate-800 block truncate group-hover:text-rose-700">
                    {a.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono block">
                    {a.code} · {a.internalLocation}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Alta */}
          <div className="border border-amber-200 bg-amber-50/30 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-amber-200">
              <span className="text-xs font-bold text-amber-800">Alta</span>
              <span className="text-xs font-mono font-semibold text-amber-700">
                {highAssets.length} equipos
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Impacta directamente el rendimiento.
            </p>
            <div className="space-y-1.5 pt-1">
              {highAssets.map((a) => (
                <button
                  key={a.id}
                  onClick={() => navigateToLifeSheet(a.id)}
                  className="w-full text-left p-2 rounded bg-white border border-amber-100 hover:border-amber-300 transition-colors shadow-2xs group"
                >
                  <span className="font-medium text-xs text-slate-800 block truncate group-hover:text-amber-700">
                    {a.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono block">
                    {a.code} · {a.internalLocation}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Media */}
          <div className="border border-sky-200 bg-sky-50/30 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-sky-200">
              <span className="text-xs font-bold text-sky-800">Media</span>
              <span className="text-xs font-mono font-semibold text-sky-700">
                {mediumAssets.length} equipos
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Equipos con tolerancia o proceso paralelo.
            </p>
            <div className="space-y-1.5 pt-1">
              {mediumAssets.map((a) => (
                <button
                  key={a.id}
                  onClick={() => navigateToLifeSheet(a.id)}
                  className="w-full text-left p-2 rounded bg-white border border-sky-100 hover:border-sky-300 transition-colors shadow-2xs group"
                >
                  <span className="font-medium text-xs text-slate-800 block truncate group-hover:text-sky-700">
                    {a.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono block">
                    {a.code} · {a.internalLocation}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Baja */}
          <div className="border border-slate-200 bg-slate-50 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800">Baja</span>
              <span className="text-xs font-mono font-semibold text-slate-700">
                {lowAssets.length} equipos
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Herramientas auxiliares sin impacto crítico.
            </p>
            <div className="space-y-1.5 pt-1">
              {lowAssets.map((a) => (
                <button
                  key={a.id}
                  onClick={() => navigateToLifeSheet(a.id)}
                  className="w-full text-left p-2 rounded bg-white border border-slate-200 hover:border-slate-300 transition-colors shadow-2xs group"
                >
                  <span className="font-medium text-xs text-slate-800 block truncate group-hover:text-teal-700">
                    {a.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono block">
                    {a.code} · {a.internalLocation}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
