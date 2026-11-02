import React, { createContext, useContext, useState, useMemo } from 'react';
import {
  Asset,
  EventRecord,
  WorkOrder,
  SectionId,
  WorkOrderStatus,
  NotificationMessage,
} from '../types';
import { INITIAL_ASSETS, INITIAL_EVENTS, INITIAL_WORK_ORDERS } from '../data/mockData';

interface MaintenanceContextType {
  assets: Asset[];
  events: EventRecord[];
  workOrders: WorkOrder[];
  currentSection: SectionId;
  selectedAssetId: string;
  notifications: NotificationMessage[];
  setCurrentSection: (section: SectionId) => void;
  setSelectedAssetId: (id: string) => void;
  addAsset: (asset: Omit<Asset, 'id' | 'operationalHoursTotal' | 'downtimeHoursTotal'>) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  addEvent: (event: Omit<EventRecord, 'id'>) => void;
  addWorkOrder: (order: Omit<WorkOrder, 'id' | 'createdAt'>) => void;
  updateWorkOrderStatus: (id: string, newStatus: WorkOrderStatus) => void;
  navigateToLifeSheet: (assetId: string) => void;
  dismissNotification: (id: string) => void;
  getAssetById: (id: string) => Asset | undefined;
}

const MaintenanceContext = createContext<MaintenanceContextType | undefined>(undefined);

export const MaintenanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [events, setEvents] = useState<EventRecord[]>(INITIAL_EVENTS);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(INITIAL_WORK_ORDERS);
  const [currentSection, setCurrentSection] = useState<SectionId>('dashboard');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(INITIAL_ASSETS[0]?.id || '');
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  const showNotification = (text: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    const newNotif: NotificationMessage = { id, text, type };
    setNotifications((prev) => [...prev, newNotif]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4500);
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addAsset = (data: Omit<Asset, 'id' | 'operationalHoursTotal' | 'downtimeHoursTotal'>) => {
    const newId = `ast-${Date.now().toString().slice(-4)}`;
    const newAsset: Asset = {
      ...data,
      id: newId,
      operationalHoursTotal: 100, // Demostración inicial
      downtimeHoursTotal: 0,
      lastMaintenanceDate: new Date().toISOString().split('T')[0],
    };
    setAssets((prev) => [newAsset, ...prev]);
    showNotification(`Activo "${newAsset.name}" registrado correctamente en memoria.`);
  };

  const updateAsset = (id: string, updates: Partial<Asset>) => {
    setAssets((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
    showNotification('Registro de activo actualizado.');
  };

  const addEvent = (data: Omit<EventRecord, 'id'>) => {
    const newId = `evt-${Date.now().toString().slice(-4)}`;
    const newEvent: EventRecord = {
      ...data,
      id: newId,
    };
    setEvents((prev) => [newEvent, ...prev]);

    // If it's a failure with repair time, update asset downtime
    if (newEvent.eventType === 'Falla' && newEvent.repairTimeHours) {
      setAssets((prev) =>
        prev.map((a) =>
          a.id === newEvent.assetId
            ? { ...a, downtimeHoursTotal: a.downtimeHoursTotal + (newEvent.repairTimeHours || 0) }
            : a
        )
      );
    }

    showNotification(`${newEvent.eventType === 'Falla' ? 'Falla' : 'Intervención'} registrada correctamente.`);
  };

  const addWorkOrder = (data: Omit<WorkOrder, 'id' | 'createdAt'>) => {
    const newId = `ot-${Date.now().toString().slice(-4)}`;
    const today = new Date().toISOString().split('T')[0];
    const newOrder: WorkOrder = {
      ...data,
      id: newId,
      createdAt: today,
    };
    setWorkOrders((prev) => [newOrder, ...prev]);
    showNotification(`Orden de trabajo ${newOrder.code} generada exitosamente.`);
  };

  const updateWorkOrderStatus = (id: string, newStatus: WorkOrderStatus) => {
    setWorkOrders((prev) =>
      prev.map((order) => {
        if (order.id === id) {
          return {
            ...order,
            status: newStatus,
            completionNotes:
              newStatus === 'Completada' && !order.completionNotes
                ? 'Actividad verificada y cerrada por supervisión (Demostración).'
                : order.completionNotes,
          };
        }
        return order;
      })
    );
    showNotification(`Estado de la orden actualizado a "${newStatus}".`);
  };

  const navigateToLifeSheet = (assetId: string) => {
    setSelectedAssetId(assetId);
    setCurrentSection('lifesheet');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getAssetById = (id: string) => assets.find((a) => a.id === id);

  const value = useMemo(
    () => ({
      assets,
      events,
      workOrders,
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
    [assets, events, workOrders, currentSection, selectedAssetId, notifications]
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
