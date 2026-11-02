import React, { useState } from 'react';
import {
  LineChart,
  Clock,
  Gauge,
  Wrench,
  Info,
  CalendarClock,
  Timer,
  AlertTriangle,
  PlaySquare,
} from 'lucide-react';
import { useMaintenance } from '../context/MaintenanceContext';
import { SimpleBarChart } from '../components/charts/SimpleBarChart';
import { SimpleDonutChart } from '../components/charts/SimpleDonutChart';
import { AcademicDisclaimer } from '../components/AcademicDisclaimer';

export const KpiAnalyticsView: React.FC = () => {
  const { assets, events, workOrders } = useMaintenance();

  const [selectedAssetFilter, setSelectedAssetFilter] = useState<string>('all');

  // Filtered dataset based on selection
  const targetAssets =
    selectedAssetFilter === 'all'
      ? assets
      : assets.filter((a) => a.id === selectedAssetFilter);

  const targetEvents =
    selectedAssetFilter === 'all'
      ? events
      : events.filter((e) => e.assetId === selectedAssetFilter);

  const targetOrders =
    selectedAssetFilter === 'all'
      ? workOrders
      : workOrders.filter((w) => w.assetId === selectedAssetFilter);

  // Failure and Repair Calculations
  const failures = targetEvents.filter((e) => e.eventType === 'Falla');
  const failuresWithRepairTime = failures.filter(
    (e) => e.repairTimeHours !== undefined && e.repairTimeHours > 0
  );

  // Parameter 1: Periodo Programado (Tiempo total planificado de planta/equipo)
  const scheduledPeriodHours = targetAssets.reduce(
    (sum, a) => sum + (a.operationalHoursTotal || 0),
    0
  );

  // Parameter 2: Tiempo de Parada (Indisponibilidad acumulada por averías)
  const downtimeHours = targetAssets.reduce(
    (sum, a) => sum + (a.downtimeHoursTotal || 0),
    0
  );

  // Parameter 3: Tiempo Efectivo de Operación = Periodo Programado - Tiempo de Parada
  const effectiveOperatingHours = Math.max(0, scheduledPeriodHours - downtimeHours);

  // Parameter 4: Número de fallas registradas
  const failureCount = failures.length;

  // Parameter 5: Tiempo total de reparación registrado
  const totalRepairHours = failuresWithRepairTime.reduce(
    (sum, e) => sum + (e.repairTimeHours || 0),
    0
  );

  // 1. MTTR: Tiempo Medio de Reparación
  // MTTR = Tiempo total de reparación / Número de fallas reparadas
  let mttrDisplay = 'Información insuficiente para el cálculo';
  let mttrFormulaDetail = '';
  let mttrValue: number | null = null;

  if (failureCount > 0 && totalRepairHours > 0) {
    mttrValue = totalRepairHours / failureCount;
    mttrDisplay = `${mttrValue % 1 === 0 ? mttrValue.toFixed(0) : mttrValue.toFixed(1).replace('.', ',')} horas`;
    mttrFormulaDetail = `MTTR = ${totalRepairHours} h / ${failureCount} fallas = ${mttrValue % 1 === 0 ? mttrValue.toFixed(0) : mttrValue.toFixed(1)} h`;
  }

  // 2. MTBF: Tiempo Medio Entre Fallas
  // MTBF = Tiempo efectivo de operación / Número de fallas
  let mtbfDisplay = 'Información insuficiente para el cálculo';
  let mtbfFormulaDetail = '';
  let mtbfValue: number | null = null;

  if (failureCount > 0 && effectiveOperatingHours > 0) {
    mtbfValue = effectiveOperatingHours / failureCount;
    // Format 6879.5 as 6.879,5 h (aprox. 6.880 h)
    const formattedNum = mtbfValue.toLocaleString('es-CO', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    const roundedNum = Math.round(mtbfValue).toLocaleString('es-CO');
    mtbfDisplay = `${formattedNum} h (aprox. ${roundedNum} h)`;
    mtbfFormulaDetail = `MTBF = ${effectiveOperatingHours.toLocaleString('es-CO')} h / ${failureCount} fallas = ${formattedNum} h`;
  }

  // 3. Disponibilidad Operacional (%)
  // Disponibilidad = (Periodo programado − Tiempo de parada) / Periodo programado × 100
  let availabilityDisplay = 'Información insuficiente para el cálculo';
  let availabilityFormulaDetail = '';
  let availabilityValue: number | null = null;

  if (scheduledPeriodHours > 0 && downtimeHours >= 0) {
    availabilityValue = ((scheduledPeriodHours - downtimeHours) / scheduledPeriodHours) * 100;
    availabilityDisplay = `${availabilityValue.toFixed(2).replace('.', ',')}%`;
    availabilityFormulaDetail = `Disponibilidad = (${scheduledPeriodHours.toLocaleString('es-CO')} h − ${downtimeHours.toLocaleString('es-CO')} h) / ${scheduledPeriodHours.toLocaleString('es-CO')} h × 100 = ${availabilityValue.toFixed(2)}%`;
  }

  // Chart: Monthly Failures (Demo aggregation by month)
  const monthlyFailuresData = [
    { label: 'Mayo', value: 1, color: '#0d9488' },
    { label: 'Junio', value: 2, color: '#0d9488' },
    { label: 'Julio', value: 1, color: '#0d9488' },
    { label: 'Agosto', value: 2, color: '#0d9488' },
    { label: 'Septiembre', value: failureCount > 0 ? failureCount : 4, color: '#e11d48' },
  ];

  // Chart: Preventivo vs Correctivo vs Inspección / basada en condición
  const preventivesCount = targetOrders.filter(
    (o) => o.maintenanceType === 'Preventivo'
  ).length;
  const correctivesCount = targetOrders.filter(
    (o) => o.maintenanceType === 'Correctivo'
  ).length;
  const inspectCount = targetOrders.filter(
    (o) =>
      o.maintenanceType === 'Inspección / basada en condición' ||
      o.maintenanceType === 'Inspección' ||
      (o.maintenanceType as string) === 'Predictivo / Inspección'
  ).length;

  const distributionChartData = [
    { label: 'Preventivo', value: preventivesCount, color: '#0d9488' },
    { label: 'Correctivo', value: correctivesCount, color: '#e11d48' },
    { label: 'Inspección', value: inspectCount, color: '#4f46e5' },
  ];

  // Chart: Work Orders by Status
  const ordersStatusData = [
    {
      label: 'Pendiente',
      value: targetOrders.filter((o) => o.status === 'Pendiente').length,
      color: '#f59e0b',
    },
    {
      label: 'Programada',
      value: targetOrders.filter((o) => o.status === 'Programada').length,
      color: '#0284c7',
    },
    {
      label: 'En ejecución',
      value: targetOrders.filter((o) => o.status === 'En ejecución').length,
      color: '#0d9488',
    },
    {
      label: 'Completada',
      value: targetOrders.filter((o) => o.status === 'Completada').length,
      color: '#16a34a',
    },
  ];

  return (
    <div className="space-y-6">
      <AcademicDisclaimer />

      {/* Header and Asset Scope Selector */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <LineChart className="w-5 h-5 text-teal-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Indicadores Técnicos de Confiabilidad y Gestión
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulación de fórmulas estándar para evaluación académica en pymes de Yarumal
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="kpi-asset-select" className="text-xs text-slate-500 whitespace-nowrap">
            Alcance del análisis:
          </label>
          <select
            id="kpi-asset-select"
            aria-label="Seleccionar alcance del análisis de indicadores"
            value={selectedAssetFilter}
            onChange={(e) => setSelectedAssetFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-teal-600"
          >
            <option value="all">Consolidado General (Toda la Planta · 8 Activos)</option>
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.code} — {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Parameter Cards Strip: Clear differentiation between Periodo Programado, Tiempo de Parada, and Tiempo Efectivo de Operación */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Variables de Entrada de Demostración
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            {selectedAssetFilter === 'all' ? 'Planta Completa' : 'Equipo Individual'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Var 1: Periodo Programado */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <CalendarClock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Periodo Programado</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-slate-900 tabular-nums">
                {scheduledPeriodHours.toLocaleString('es-CO')}
              </span>
              <span className="text-xs text-slate-500">h</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              Tiempo total planificado
            </span>
          </div>

          {/* Var 2: Tiempo de Parada */}
          <div className="bg-rose-50/50 p-3 rounded border border-rose-200">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-800">
              <Timer className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>Tiempo de Parada</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-rose-700 tabular-nums">
                {downtimeHours.toLocaleString('es-CO')}
              </span>
              <span className="text-xs text-rose-600">h</span>
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              Indisponibilidad acumulada
            </span>
          </div>

          {/* Var 3: Tiempo Efectivo de Operación */}
          <div className="bg-teal-50/50 p-3 rounded border border-teal-200">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-teal-800">
              <PlaySquare className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span>Tiempo Efectivo Operación</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-teal-800 tabular-nums">
                {effectiveOperatingHours.toLocaleString('es-CO')}
              </span>
              <span className="text-xs text-teal-700">h</span>
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              Programado − Parada
            </span>
          </div>

          {/* Var 4: Fallas Registradas */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Fallas Registradas</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-slate-900 tabular-nums">
                {failureCount}
              </span>
              <span className="text-xs text-slate-500">averías</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              Eventos en bitácora
            </span>
          </div>

          {/* Var 5: Tiempo Total de Reparación */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <Wrench className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Tiempo Total Reparación</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-slate-900 tabular-nums">
                {totalRepairHours.toLocaleString('es-CO')}
              </span>
              <span className="text-xs text-slate-500">h</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              Restitución correctiva
            </span>
          </div>
        </div>
      </div>

      {/* 3 Core KPIs (MTTR, MTBF, Availability) with Exact Mathematical Values and Formulas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI 1: MTTR */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                MTTR (Tiempo Medio Reparación)
              </span>
              <Wrench className="w-4 h-4 text-slate-500" />
            </div>

            <div className="mt-4">
              <span
                className={`block text-2xl font-extrabold font-mono ${
                  mttrValue !== null ? 'text-slate-900' : 'text-slate-400 text-xs font-sans'
                }`}
              >
                {mttrDisplay}
              </span>
              <span className="text-[11px] text-slate-500 block mt-1">
                Tiempo promedio de restitución técnica ante fallas
              </span>
            </div>

            <div className="mt-4 p-3 bg-slate-50 rounded border border-slate-100 text-[11px] text-slate-600 space-y-1.5">
              <p className="font-semibold text-slate-700">Fórmula de Demostración:</p>
              <code className="block text-[10px] font-mono text-teal-800 bg-white p-1 rounded border border-slate-200">
                MTTR = Tiempo total de reparación / N° de fallas
              </code>
              {mttrFormulaDetail ? (
                <p className="text-[10px] text-slate-600 font-mono">
                  {mttrFormulaDetail}
                </p>
              ) : (
                <p className="text-[10px] text-slate-400 italic">
                  Requiere registros de fallas con tiempo de reparación.
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
            Estimación preliminar académica. Cifras ficticias.
          </div>
        </div>

        {/* KPI 2: MTBF */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                MTBF (Tiempo Medio Entre Fallas)
              </span>
              <Clock className="w-4 h-4 text-slate-500" />
            </div>

            <div className="mt-4">
              <span
                className={`block text-xl sm:text-2xl font-extrabold font-mono ${
                  mtbfValue !== null ? 'text-teal-700' : 'text-slate-400 text-xs font-sans'
                }`}
              >
                {mtbfDisplay}
              </span>
              <span className="text-[11px] text-slate-500 block mt-1">
                Tiempo promedio de operación continua sin paradas
              </span>
            </div>

            <div className="mt-4 p-3 bg-slate-50 rounded border border-slate-100 text-[11px] text-slate-600 space-y-1.5">
              <p className="font-semibold text-slate-700">Fórmula de Demostración:</p>
              <code className="block text-[10px] font-mono text-teal-800 bg-white p-1 rounded border border-slate-200">
                MTBF = Tiempo efectivo de operación / N° de fallas
              </code>
              {mtbfFormulaDetail ? (
                <p className="text-[10px] text-slate-600 font-mono">
                  {mtbfFormulaDetail}
                </p>
              ) : (
                <p className="text-[10px] text-slate-400 italic">
                  Requiere registrar al menos una falla y horas de operación.
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
            Calculado con tiempo efectivo descontando la parada.
          </div>
        </div>

        {/* KPI 3: Disponibilidad */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Disponibilidad Operacional
              </span>
              <Gauge className="w-4 h-4 text-slate-500" />
            </div>

            <div className="mt-4">
              <span
                className={`block text-2xl font-extrabold font-mono ${
                  availabilityValue !== null ? 'text-emerald-700' : 'text-slate-400 text-xs font-sans'
                }`}
              >
                {availabilityDisplay}
              </span>
              <span className="text-[11px] text-slate-500 block mt-1">
                Porcentaje de tiempo disponible para producción
              </span>
            </div>

            <div className="mt-4 p-3 bg-slate-50 rounded border border-slate-100 text-[11px] text-slate-600 space-y-1.5">
              <p className="font-semibold text-slate-700">Fórmula de Demostración:</p>
              <code className="block text-[10px] font-mono text-teal-800 bg-white p-1 rounded border border-slate-200">
                Disp = (Periodo programado − Parada) / Periodo × 100
              </code>
              {availabilityFormulaDetail ? (
                <p className="text-[10px] text-slate-600 font-mono">
                  {availabilityFormulaDetail}
                </p>
              ) : (
                <p className="text-[10px] text-slate-400 italic">
                  Requiere definir el periodo programado y la indisponibilidad.
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
            Relación de tiempo de producción sobre periodo planificado.
          </div>
        </div>
      </div>

      {/* Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Fallas registradas por periodo */}
        <div className="bg-white p-5 rounded-lg border border-slate-200">
          <div className="pb-3 border-b border-slate-100 mb-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Fallas Registradas por Periodo
            </h3>
            <p className="text-[11px] text-slate-500">
              Evolución mensual histórica de demostración
            </p>
          </div>
          <SimpleBarChart data={monthlyFailuresData} height={160} unit=" fallas" />
        </div>

        {/* Chart 2: Distribución Preventivo vs Correctivo vs Inspección */}
        <div className="bg-white p-5 rounded-lg border border-slate-200">
          <div className="pb-3 border-b border-slate-100 mb-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Distribución de Mantenimientos
            </h3>
            <p className="text-[11px] text-slate-500">
              Proporción de OTs preventivas, correctivas y de inspección
            </p>
          </div>
          <div className="pt-2">
            <SimpleDonutChart data={distributionChartData} size={150} />
          </div>
        </div>

        {/* Chart 3: Órdenes por estado */}
        <div className="bg-white p-5 rounded-lg border border-slate-200">
          <div className="pb-3 border-b border-slate-100 mb-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Órdenes de Trabajo según Estado
            </h3>
            <p className="text-[11px] text-slate-500">
              Carga actual del departamento de mantenimiento
            </p>
          </div>
          <SimpleBarChart data={ordersStatusData} height={160} unit=" OTs" />
        </div>
      </div>

      {/* Note about UNAD Degree Project Context in Yarumal */}
      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
        <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-800">
            Conclusión Metodológica del Módulo de Indicadores:
          </p>
          <p className="text-slate-600 leading-relaxed">
            Diferenciar con claridad el <strong>periodo programado</strong> (27.770 h) del <strong>tiempo efectivo de operación</strong> (27.518 h) y del <strong>tiempo de parada</strong> (252 h) garantiza que cálculos como el MTBF y la disponibilidad no sobreestimen la confiabilidad real de los equipos. Todos los valores y fórmulas presentados en este prototipo son de carácter demostrativo para el proyecto de grado.
          </p>
        </div>
      </div>
    </div>
  );
};
