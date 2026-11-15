export type SectionId =
  | 'dashboard'
  | 'assets'
  | 'lifesheet'
  | 'failures'
  | 'workorders'
  | 'criticality'
  | 'analytics';

export type CriticalityLevel = 'Baja' | 'Media' | 'Alta' | 'Crítica';

export type AssetStatus = 'Operativo' | 'En Mantenimiento' | 'Fuera de Servicio' | 'En Observación';

export type MaintenanceType =
  | 'Preventivo'
  | 'Correctivo'
  | 'Inspección / basada en condición'
  | 'Inspección';

export type WorkOrderStatus = 'Pendiente' | 'Programada' | 'En ejecución' | 'Completada';

export type EventType = 'Falla' | 'Intervención';

export type EventStatus = 'Reportada' | 'En Diagnóstico' | 'Resuelta' | 'Ejecutada';

export interface TechnicalSpecs {
  power?: string;
  voltage?: string;
  capacity?: string;
  serialNumber?: string;
  manufacturerYear?: number;
  manualCode?: string;
}

export interface Asset {
  id: string;
  code: string;
  name: string;
  category: string;
  brandModel: string;
  internalLocation: string;
  acquisitionDate?: string;
  criticality: CriticalityLevel;
  status: AssetStatus;
  observations?: string;
  technicalSpecs?: TechnicalSpecs;
  operationalHoursTotal: number;
  downtimeHoursTotal: number;
  lastMaintenanceDate?: string;
}

export interface EventRecord {
  id: string;
  code: string;
  assetId: string;
  eventType: EventType;
  date: string;
  description: string;
  failureCause?: string;
  status: EventStatus;
  repairTimeHours?: number; // In hours (e.g. 2.5)
  technicianOrRole: string;
  observations?: string;
}

export interface WorkOrder {
  id: string;
  code: string;
  assetId: string;
  maintenanceType: MaintenanceType;
  priority: CriticalityLevel;
  createdAt: string;
  scheduledDate: string;
  assignedRole: string;
  status: WorkOrderStatus;
  description: string;
  estimatedDurationHours?: number;
  actualDurationHours?: number;
  completionNotes?: string;
}

export interface CriticalityFactorWeights {
  operationalImpact: number; // 1 to 5
  safetyRisk: number; // 1 to 5
  failureFrequency: number; // 1 to 5
  downtimeConsequence: number; // 1 to 5
}

export interface CriticalityAssessment extends CriticalityFactorWeights {
  id: string;
  assetId: string;
  score: number;
  assessedAt: string;
  notes: string;
}

export interface NotificationMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'warning';
}
