import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { MATERIAL_CATALOG as MOCK_MATERIALS } from './materialCatalog';
import { 
  MONITORING_SUMMARY, CATEGORY_DISTRIBUTION, HISTORY_SUMMARY, 
  LOW_STOCK_ALERTS, RECOGNITION_RECORDS
} from './operationsData';

const SETTINGS = {
  low_stock_threshold: 40,
  critical_stock_threshold: 20,
  email_notice_enabled: true,
  theme: 'default',
};

const NOTIFICATIONS: any[] = [];
const DEFAULT_RECOGNITION_LIVE = {
  sourceImage: `/materials/${encodeURIComponent('棒针')}.jpg`,
  scenario: 'recognition',
  detectionBoxes: [],
  recognitionPool: [],
  timelineItems: [],
  lastTaskId: null,
  modelName: null,
  modelVersion: null,
  fallback: false,
};

interface DataContextState {
  isLoaded: boolean;
  materials: any[];
  monitoringSummary: any;
  categoryDistribution: any[];
  historySummary: any;
  alerts: any[];
  records: any[];
  settings: any;
  notifications: any[];
  recognitionLive: any;
  refreshData: () => Promise<void>;
  updateMaterials: (materials: any[]) => void;
  updateRecords: (records: any[]) => void;
  updateRecognitionLive: (recognitionLive: any) => void;
}

const DataContext = createContext<DataContextState>({
  isLoaded: false,
  materials: MOCK_MATERIALS,
  monitoringSummary: MONITORING_SUMMARY,
  categoryDistribution: CATEGORY_DISTRIBUTION,
  historySummary: HISTORY_SUMMARY,
  alerts: LOW_STOCK_ALERTS,
  records: RECOGNITION_RECORDS,
  settings: SETTINGS,
  notifications: NOTIFICATIONS,
  recognitionLive: DEFAULT_RECOGNITION_LIVE,
  refreshData: async () => {},
  updateMaterials: () => {},
  updateRecords: () => {},
  updateRecognitionLive: () => {},
});

export const useData = () => useContext(DataContext);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [data, setData] = useState({
    materials: MOCK_MATERIALS,
    monitoringSummary: MONITORING_SUMMARY,
    categoryDistribution: CATEGORY_DISTRIBUTION,
    historySummary: HISTORY_SUMMARY,
    alerts: LOW_STOCK_ALERTS,
    records: RECOGNITION_RECORDS,
    settings: SETTINGS,
    notifications: NOTIFICATIONS,
    recognitionLive: DEFAULT_RECOGNITION_LIVE,
  });

  const refreshData = async () => {
    try {
      const res = await api.get('/boot');
      const materials = Array.isArray(res.materials) && res.materials.length >= MOCK_MATERIALS.length ? res.materials : MOCK_MATERIALS;
      setData((current) => ({
        materials,
        monitoringSummary: res.monitoringSummary || MONITORING_SUMMARY,
        categoryDistribution: res.categoryDistributionPercent || CATEGORY_DISTRIBUTION,
        historySummary: res.historySummary || HISTORY_SUMMARY,
        alerts: res.lowStockAlerts || LOW_STOCK_ALERTS,
        records: res.recognitionRecords || RECOGNITION_RECORDS,
        settings: res.settings || SETTINGS,
        notifications: res.notifications || NOTIFICATIONS,
        recognitionLive: current.recognitionLive || DEFAULT_RECOGNITION_LIVE,
      }));
      setIsLoaded(true);
    } catch (err) {
      console.error('Failed to load real data, falling back to mock.', err);
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  return (
    <DataContext.Provider value={{ 
      ...data, 
      isLoaded, 
      refreshData,
      updateMaterials: (m) => setData(d => ({ ...d, materials: m })),
      updateRecords: (r) => setData(d => ({ ...d, records: r })),
      updateRecognitionLive: (recognitionLive) => setData(d => ({ ...d, recognitionLive: { ...d.recognitionLive, ...recognitionLive } }))
    }}>
      {children}
    </DataContext.Provider>
  );
}
