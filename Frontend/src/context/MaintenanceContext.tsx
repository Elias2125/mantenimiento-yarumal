import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  useCallback,
} from 'react';

import {
  Asset,
  EventRecord,
  WorkOrder,
  SectionId,
  WorkOrderStatus,
  NotificationMessage,
  CriticalityAssessment,
} from '../types';

import {
  apiGet,
  apiPost,
  apiPatch,
} from '../services/api';

interface ApiAsset {
  id: string;
  code: string;
  name: string;
  category: string;
  brand_model: string;
  internal_location: string;
  acquisition_date: string | null;
  criticality: Asset['criticality'];
  status: Asset['status'];
  observations: string;
  technical_specs: Asset['technicalSpecs'];
  operational_hours_total: string | number;
  downtime_hours_total: string | number;
  last_maintenance_date: string | null;
}

interface ApiMaintenanceEvent {
  id: string;
  code: string;
  asset: string;
  event_type: EventRecord['eventType'];
  date: string;
  description: string;
  failure_cause: string;
  status: EventRecord['status'];
  repair_time_hours: string | number | null;
  technician_or_role: string;
  observations: string;
}

interface ApiWorkOrder {
  id: string;
  code: string;
  asset: string;
  maintenance_type: WorkOrder['maintenanceType'];
  priority: WorkOrder['priority'];
  created_at: string;
  scheduled_date: string;
  assigned_role: string;
  status: WorkOrder['status'];
  description: string;
  estimated_duration_hours: string | number | null;
  actual_duration_hours: string | number | null;
  completion_notes: string;
}

interface ApiCriticalityAssessment {
  id: string;
  asset: string;
  operational_impact: number;
  safety_risk: number;
  failure_frequency: number;
  downtime_consequence: number;
  score: string | number;
  assessed_at: string;
  notes: string;
}

interface MaintenanceContextType {
  assets: Asset[];
  assetsLoading: boolean;
  events: EventRecord[];
  workOrders: WorkOrder[];
  criticalityAssessments: CriticalityAssessment[];
  addCriticalityAssessment: (
  data: Pick<
    CriticalityAssessment,
    | 'assetId'
    | 'operationalImpact'
    | 'safetyRisk'
    | 'failureFrequency'
    | 'downtimeConsequence'
    | 'notes'
  >
) => Promise<void>;

  currentSection: SectionId;
  selectedAssetId: string;
  notifications: NotificationMessage[];
  setCurrentSection: (section: SectionId) => void;
  setSelectedAssetId: (id: string) => void;
  addAsset: (
    asset: Omit<Asset, 'id' | 'operationalHoursTotal' | 'downtimeHoursTotal'>
  ) => Promise<void>;
  updateAsset: (id: string, updates: Partial<Asset>) => Promise<void>;
  addEvent: (event: Omit<EventRecord, 'id'>) => Promise<void>;
  addWorkOrder: (
    order: Omit<WorkOrder, 'id' | 'createdAt'>
  ) => Promise<void>;
  updateWorkOrderStatus: (
    id: string,
    newStatus: WorkOrderStatus
  ) => Promise<void>;
  navigateToLifeSheet: (assetId: string) => void;
  dismissNotification: (id: string) => void;
  getAssetById: (id: string) => Asset | undefined;
}

const MaintenanceContext = createContext<MaintenanceContextType | undefined>(
  undefined
);

function mapApiAsset(apiAsset: ApiAsset): Asset {
  return {
    id: apiAsset.id,
    code: apiAsset.code,
    name: apiAsset.name,
    category: apiAsset.category,
    brandModel: apiAsset.brand_model,
    internalLocation: apiAsset.internal_location,
    acquisitionDate: apiAsset.acquisition_date ?? undefined,
    criticality: apiAsset.criticality,
    status: apiAsset.status,
    observations: apiAsset.observations || undefined,
    technicalSpecs: apiAsset.technical_specs ?? {},
    operationalHoursTotal: Number(apiAsset.operational_hours_total),
    downtimeHoursTotal: Number(apiAsset.downtime_hours_total),
    lastMaintenanceDate: apiAsset.last_maintenance_date ?? undefined,
  };
}

function mapApiEvent(apiEvent: ApiMaintenanceEvent): EventRecord {
  return {
    id: apiEvent.id,
    code: apiEvent.code,
    assetId: apiEvent.asset,
    eventType: apiEvent.event_type,
    date: apiEvent.date,
    description: apiEvent.description,
    failureCause: apiEvent.failure_cause || undefined,
    status: apiEvent.status,
    repairTimeHours:
      apiEvent.repair_time_hours == null
        ? undefined
        : Number(apiEvent.repair_time_hours),
    technicianOrRole: apiEvent.technician_or_role,
    observations: apiEvent.observations || undefined,
  };
}

function mapApiWorkOrder(apiOrder: ApiWorkOrder): WorkOrder {
  return {
    id: apiOrder.id,
    code: apiOrder.code,
    assetId: apiOrder.asset,
    maintenanceType: apiOrder.maintenance_type,
    priority: apiOrder.priority,
    createdAt: apiOrder.created_at.slice(0, 10),
    scheduledDate: apiOrder.scheduled_date,
    assignedRole: apiOrder.assigned_role,
    status: apiOrder.status,
    description: apiOrder.description,
    estimatedDurationHours:
      apiOrder.estimated_duration_hours == null
        ? undefined
        : Number(apiOrder.estimated_duration_hours),
    actualDurationHours:
      apiOrder.actual_duration_hours == null
        ? undefined
        : Number(apiOrder.actual_duration_hours),
    completionNotes: apiOrder.completion_notes || undefined,
  };
}

function mapApiCriticalityAssessment(
  apiAssessment: ApiCriticalityAssessment
): CriticalityAssessment {
  return {
    id: apiAssessment.id,
    assetId: apiAssessment.asset,
    operationalImpact: apiAssessment.operational_impact,
    safetyRisk: apiAssessment.safety_risk,
    failureFrequency: apiAssessment.failure_frequency,
    downtimeConsequence: apiAssessment.downtime_consequence,
    score: Number(apiAssessment.score),
    assessedAt: apiAssessment.assessed_at,
    notes: apiAssessment.notes || '',
  };
}

export const MaintenanceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [assetsLoading, setAssetsLoading] = useState(true);

  const [events, setEvents] = useState<EventRecord[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [criticalityAssessments, setCriticalityAssessments] =
  useState<CriticalityAssessment[]>([]);
  const [currentSection, setCurrentSection] = useState<SectionId>('dashboard');
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  const showNotification = useCallback(
    (
      text: string,
      type: 'success' | 'info' | 'warning' = 'success'
    ) => {
      const id =
        Date.now().toString() +
        Math.random().toString(36).substring(2, 5);

      const newNotif: NotificationMessage = { id, text, type };

      setNotifications((prev) => [...prev, newNotif]);

      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 4500);
    },
    []
  );

  useEffect(() => {
    let active = true;

    const loadInitialData = async () => {
      const results = await Promise.allSettled([
        apiGet<ApiAsset[]>('assets/'),
        apiGet<ApiMaintenanceEvent[]>('maintenance-events/'),
        apiGet<ApiWorkOrder[]>('work-orders/'),
        apiGet<ApiCriticalityAssessment[]>('criticality-assessments/'),
      ]);

      if (!active) return;

      const [
        assetsResult,
        eventsResult,
        ordersResult,
        assessmentsResult,
      ] = results;

      if (assetsResult.status === 'fulfilled') {
        const loadedAssets = assetsResult.value.map(mapApiAsset);

        setAssets(loadedAssets);

        if (loadedAssets.length > 0) {
          setSelectedAssetId((current) => current || loadedAssets[0].id);
        }
      } else {
        showNotification(
          `No se pudieron cargar los activos: ${assetsResult.reason instanceof Error ? assetsResult.reason.message : 'Error de conexión.'}`,
          'warning'
        );
      }

      if (eventsResult.status === 'fulfilled') {
        setEvents(eventsResult.value.map(mapApiEvent));
      } else {
        showNotification(
          `No se pudieron cargar los eventos: ${eventsResult.reason instanceof Error ? eventsResult.reason.message : 'Error de conexión.'}`,
          'warning'
        );
      }

      if (ordersResult.status === 'fulfilled') {
        setWorkOrders(ordersResult.value.map(mapApiWorkOrder));
      } else {
        showNotification(
          `No se pudieron cargar las órdenes: ${ordersResult.reason instanceof Error ? ordersResult.reason.message : 'Error de conexión.'}`,
          'warning'
        );
      }

      if (assessmentsResult.status === 'fulfilled') {
        setCriticalityAssessments(
          assessmentsResult.value.map(mapApiCriticalityAssessment)
       );
      } else {
        showNotification(
          assessmentsResult.reason instanceof Error
           ? `No se pudieron cargar las evaluaciones de criticidad: ${assessmentsResult.reason.message}`
           : 'No se pudieron cargar las evaluaciones de criticidad.',
         'warning'
       );
      }

      setAssetsLoading(false);
    };

    loadInitialData();

    return () => {
      active = false;
    };
  }, [showNotification]);

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addAsset = async (
    data: Omit<Asset, 'id' | 'operationalHoursTotal' | 'downtimeHoursTotal'>
  ) => {
    const payload = {
      code: data.code,
      name: data.name,
      category: data.category,
      brand_model: data.brandModel,
      internal_location: data.internalLocation,
      acquisition_date: data.acquisitionDate || null,
      criticality: data.criticality,
      status: data.status,
      observations: data.observations || '',
      technical_specs: data.technicalSpecs || {},
      last_maintenance_date: data.lastMaintenanceDate || null,
    };

    try {
      const response = await apiPost<ApiAsset>('assets/', payload);
      const newAsset = mapApiAsset(response);

      setAssets((prev) => [newAsset, ...prev]);
      setSelectedAssetId(newAsset.id);

      showNotification(
        `Activo "${newAsset.name}" registrado correctamente en PostgreSQL.`
      );
    } catch (error) {
      showNotification(
        error instanceof Error
          ? `No se pudo registrar el activo: ${error.message}`
          : 'No se pudo registrar el activo.',
        'warning'
      );
      throw error;
    }
  };

  const updateAsset = async (id: string, updates: Partial<Asset>) => {
    const fieldMap: Record<string, string> = {
      brandModel: 'brand_model',
      internalLocation: 'internal_location',
      acquisitionDate: 'acquisition_date',
      technicalSpecs: 'technical_specs',
      operationalHoursTotal: 'operational_hours_total',
      downtimeHoursTotal: 'downtime_hours_total',
      lastMaintenanceDate: 'last_maintenance_date',
    };

    const payload: Record<string, unknown> = {};

    Object.entries(updates).forEach(([key, value]) => {
      if (key !== 'id') {
        payload[fieldMap[key] || key] = value;
      }
    });

    try {
      const response = await apiPatch<ApiAsset>(`assets/${id}/`, payload);
      const updatedAsset = mapApiAsset(response);

      setAssets((prev) =>
        prev.map((asset) =>
          asset.id === id ? updatedAsset : asset
        )
      );

      showNotification('Registro de activo actualizado en PostgreSQL.');
    } catch (error) {
      showNotification(
        error instanceof Error
          ? `No se pudo actualizar el activo: ${error.message}`
          : 'No se pudo actualizar el activo.',
        'warning'
      );
      throw error;
    }
  };

  const addEvent = async (data: Omit<EventRecord, 'id'>) => {
    const payload = {
      code: data.code,
      asset: data.assetId,
      event_type: data.eventType,
      date: data.date,
      description: data.description,
      failure_cause: data.failureCause || '',
      status: data.status,
      repair_time_hours: data.repairTimeHours ?? null,
      technician_or_role: data.technicianOrRole,
      observations: data.observations || '',
    };

    try {
      const response = await apiPost<ApiMaintenanceEvent>(
        'maintenance-events/',
        payload
      );

      const newEvent = mapApiEvent(response);

      setEvents((prev) => [newEvent, ...prev]);

      showNotification(
        `${newEvent.eventType} registrada correctamente en PostgreSQL.`
      );
    } catch (error) {
      showNotification(
        error instanceof Error
          ? `No se pudo registrar el evento: ${error.message}`
          : 'No se pudo registrar el evento.',
        'warning'
      );
      throw error;
    }
  };

  const addWorkOrder = async (
    data: Omit<WorkOrder, 'id' | 'createdAt'>
  ) => {
    const payload = {
      code: data.code,
      asset: data.assetId,
      maintenance_type: data.maintenanceType,
      priority: data.priority,
      scheduled_date: data.scheduledDate,
      assigned_role: data.assignedRole,
      status: data.status,
      description: data.description,
      estimated_duration_hours: data.estimatedDurationHours ?? null,
      actual_duration_hours: data.actualDurationHours ?? null,
      completion_notes: data.completionNotes || '',
    };

    try {
      const response = await apiPost<ApiWorkOrder>('work-orders/', payload);
      const newOrder = mapApiWorkOrder(response);

      setWorkOrders((prev) => [newOrder, ...prev]);

      showNotification(
        `Orden de trabajo ${newOrder.code} registrada correctamente en PostgreSQL.`
      );
    } catch (error) {
      showNotification(
        error instanceof Error
          ? `No se pudo registrar la orden: ${error.message}`
          : 'No se pudo registrar la orden.',
        'warning'
      );
      throw error;
    }
  };

  const addCriticalityAssessment = async (
  data: Pick<
    CriticalityAssessment,
    | 'assetId'
    | 'operationalImpact'
    | 'safetyRisk'
    | 'failureFrequency'
    | 'downtimeConsequence'
    | 'notes'
  >
) => {
  const payload = {
    asset: data.assetId,
    operational_impact: data.operationalImpact,
    safety_risk: data.safetyRisk,
    failure_frequency: data.failureFrequency,
    downtime_consequence: data.downtimeConsequence,
    notes: data.notes || '',
  };

  try {
    const response = await apiPost<ApiCriticalityAssessment>(
      'criticality-assessments/',
      payload
    );

    const newAssessment = mapApiCriticalityAssessment(response);

    setCriticalityAssessments((prev) => [
      newAssessment,
      ...prev,
    ]);

    showNotification(
      'Evaluación de criticidad registrada correctamente en PostgreSQL.'
    );
  } catch (error) {
    showNotification(
      error instanceof Error
        ? `No se pudo registrar la evaluación de criticidad: ${error.message}`
        : 'No se pudo registrar la evaluación de criticidad.',
      'warning'
    );

    throw error;
  }
};

  const updateWorkOrderStatus = async (
    id: string,
    newStatus: WorkOrderStatus
  ) => {
    const currentOrder = workOrders.find((order) => order.id === id);

    if (!currentOrder) {
      showNotification('No se encontró la orden de trabajo seleccionada.', 'warning');
      return;
    }

    const completionNotes =
      newStatus === 'Completada' && !currentOrder.completionNotes
        ? 'Actividad verificada y cerrada por supervisión (Demostración).'
        : currentOrder.completionNotes || '';

    const payload = {
      status: newStatus,
      completion_notes: completionNotes,
    };

    try {
      const response = await apiPatch<ApiWorkOrder>(
        `work-orders/${id}/`,
        payload
      );

      const updatedOrder = mapApiWorkOrder(response);

      setWorkOrders((prev) =>
        prev.map((order) =>
          order.id === id ? updatedOrder : order
        )
      );

      showNotification(`Estado de la orden actualizado a "${newStatus}" en PostgreSQL.`);
    } catch (error) {
      showNotification(
        error instanceof Error
          ? `No se pudo actualizar la orden: ${error.message}`
          : 'No se pudo actualizar el estado de la orden.',
        'warning'
      );
      throw error;
    }
  };

  const navigateToLifeSheet = (assetId: string) => {
    setSelectedAssetId(assetId);
    setCurrentSection('lifesheet');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getAssetById = (id: string) =>
    assets.find((asset) => asset.id === id);

  const value = useMemo(
    () => ({
      assets,
      assetsLoading,
      events,
      workOrders,
      addCriticalityAssessment,
      criticalityAssessments,
      currentSection,
      selectedAssetId,
      notifications,
      setCurrentSection,
      setSelectedAssetId,
      addAsset,
      updateAsset,
      addEvent,
      addWorkOrder,
      updateWorkOrderStatus,
      navigateToLifeSheet,
      dismissNotification,
      getAssetById,
    }),
    [
      assets,
      assetsLoading,
      events,
      workOrders,
      criticalityAssessments,
      currentSection,
      selectedAssetId,
      notifications,
    ]
  );

  return (
    <MaintenanceContext.Provider value={value}>
      {children}
    </MaintenanceContext.Provider>
  );
};

export const useMaintenance = (): MaintenanceContextType => {
  const context = useContext(MaintenanceContext);

  if (!context) {
    throw new Error('useMaintenance must be used within a MaintenanceProvider');
  }

  return context;
};