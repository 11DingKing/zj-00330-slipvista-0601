import { useMemo } from "react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import {
  computeOverallStats,
  getCrossingsAtMonth,
} from "@/utils/dataProcessor";
import { HeaderBar } from "@/components/HeaderBar";
import { GaugeChart } from "@/components/GaugeChart";
import { DistrictRanking } from "@/components/DistrictRanking";
import { MaterialPie } from "@/components/MaterialPie";
import { TrendLine } from "@/components/TrendLine";
import { ComplaintBar } from "@/components/ComplaintBar";
import { CompletionList } from "@/components/CompletionList";
import { DistrictModal } from "@/components/DistrictModal";
import { Timeline } from "@/components/Timeline";
import { MaterialDrillDown } from "@/components/MaterialDrillDown";

export const Dashboard = () => {
  const {
    districts,
    crossings,
    materials,
    timelineMonths,
    currentMonthIndex,
    timeRange,
    refreshTick,
    triggerRefresh,
  } = useDashboardStore();

  useAutoRefresh(
    () => {
      triggerRefresh();
    },
    5000,
    true,
  );

  const effectiveCrossings = useMemo(() => {
    if (timeRange === "timeline" && timelineMonths.length > 0) {
      const month = timelineMonths[currentMonthIndex];
      return getCrossingsAtMonth(crossings, month);
    }
    return crossings;
  }, [crossings, timeRange, timelineMonths, currentMonthIndex, refreshTick]);

  const overallStats = useMemo(() => {
    return computeOverallStats(districts, effectiveCrossings);
  }, [districts, effectiveCrossings]);

  return (
    <div className="w-full h-full flex flex-col bg-bg-primary relative overflow-hidden">
      <div className="absolute inset-0 bg-grid pointer-events-none" />
      <div className="absolute inset-0 bg-radial-glow pointer-events-none" />

      <div className="absolute top-20 left-10 w-72 h-72 bg-accent-orange/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-20 w-96 h-96 bg-accent-gold/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <HeaderBar />

        <main className="flex-1 p-6 pt-2 pb-0 overflow-hidden">
          <div className="h-full grid grid-cols-12 grid-rows-2 gap-4">
            <div className="col-span-3 row-span-1">
              <GaugeChart
                value={overallStats.completedCrossings}
                max={overallStats.totalCrossings}
                title="已完成改造路口数"
                unit="个"
                subTitle="全市累计完成"
                colorStart="#FF8C42"
                colorEnd="#FFD166"
              />
            </div>

            <div className="col-span-6 row-span-1">
              <DistrictRanking crossings={effectiveCrossings} />
            </div>

            <div className="col-span-3 row-span-1">
              <GaugeChart
                value={overallStats.coverage}
                max={1}
                title="改造覆盖率"
                unit="%"
                subTitle="全市路口改造覆盖"
                colorStart="#06D6A0"
                colorEnd="#4ECDC4"
              />
            </div>

            <div className="col-span-3 row-span-1">
              <MaterialPie crossings={effectiveCrossings} />
            </div>

            <div className="col-span-3 row-span-1">
              <TrendLine crossings={effectiveCrossings} />
            </div>

            <div className="col-span-3 row-span-1">
              <ComplaintBar crossings={effectiveCrossings} />
            </div>

            <div className="col-span-3 row-span-1">
              <CompletionList crossings={effectiveCrossings} />
            </div>
          </div>
        </main>

        <Timeline />
      </div>

      <DistrictModal />
      <MaterialDrillDown />
    </div>
  );
};
