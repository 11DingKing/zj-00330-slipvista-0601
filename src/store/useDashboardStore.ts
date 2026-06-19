import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DashboardState, DashboardActions, TimeRange } from "@/types";
import { generateMockData } from "@/utils/mockData";

const STORAGE_KEY = "zebra-crossing-dashboard-data";

const getInitialState = (): Omit<DashboardState, keyof DashboardActions> => {
  const mock = generateMockData();
  return {
    ...mock,
    timeRange: "month",
    selectedDistrictId: null,
    lastUpdated: Date.now(),
    refreshTick: 0,
    currentMonthIndex: mock.timelineMonths.length - 1,
    isTimelinePlaying: false,
    selectedMaterialId: null,
  };
};

export const useDashboardStore = create<DashboardState & DashboardActions>()(
  persist(
    (set, get) => ({
      ...getInitialState(),
      setTimeRange: (range: TimeRange) => {
        const partial: Partial<DashboardState & DashboardActions> = {
          timeRange: range,
          lastUpdated: Date.now(),
        };
        if (range === "timeline") {
          const { timelineMonths } = get();
          partial.currentMonthIndex = timelineMonths.length - 1;
          partial.isTimelinePlaying = false;
        }
        set(partial);
      },
      setSelectedDistrict: (id: string | null) =>
        set({ selectedDistrictId: id }),
      triggerRefresh: () =>
        set((state) => ({
          refreshTick: state.refreshTick + 1,
          lastUpdated: Date.now(),
        })),
      resetData: () => set({ ...getInitialState() }),
      setCurrentMonthIndex: (index: number) =>
        set({ currentMonthIndex: index, lastUpdated: Date.now() }),
      toggleTimelinePlay: () =>
        set((state) => ({ isTimelinePlaying: !state.isTimelinePlaying })),
      setSelectedMaterialId: (id: string | null) =>
        set({ selectedMaterialId: id }),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        districts: state.districts,
        crossings: state.crossings,
        materials: state.materials,
        timelineMonths: state.timelineMonths,
        timeRange: state.timeRange,
        currentMonthIndex: state.currentMonthIndex,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state || state.districts.length === 0) {
          const initial = getInitialState();
          state?.districts && Object.assign(state, initial);
        }
      },
    },
  ),
);
