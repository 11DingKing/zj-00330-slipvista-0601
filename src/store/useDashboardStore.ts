import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DashboardState, DashboardActions, TimeRange } from '@/types';
import { generateMockData } from '@/utils/mockData';

const STORAGE_KEY = 'zebra-crossing-dashboard-data';

const getInitialState = (): Omit<DashboardState, keyof DashboardActions> => {
  const mock = generateMockData();
  return {
    ...mock,
    timeRange: 'month',
    selectedDistrictId: null,
    lastUpdated: Date.now(),
    refreshTick: 0,
  };
};

export const useDashboardStore = create<DashboardState & DashboardActions>()(
  persist(
    (set, get) => ({
      ...getInitialState(),
      setTimeRange: (range: TimeRange) => set({ timeRange: range, lastUpdated: Date.now() }),
      setSelectedDistrict: (id: string | null) => set({ selectedDistrictId: id }),
      triggerRefresh: () => set((state) => ({ refreshTick: state.refreshTick + 1, lastUpdated: Date.now() })),
      resetData: () => set({ ...getInitialState() }),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
      districts: state.districts,
      crossings: state.crossings,
      materials: state.materials,
      timeRange: state.timeRange,
    }),
      onRehydrateStorage: () => (state) => {
        if (!state || state.districts.length === 0) {
          const initial = getInitialState();
          state?.districts && Object.assign(state, initial);
        }
      },
    }
  )
);
