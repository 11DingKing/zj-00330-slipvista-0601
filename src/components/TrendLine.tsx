import { useMemo } from "react";
import * as echarts from "echarts";
import { TrendingUp } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { useECharts } from "@/hooks/useECharts";
import { computeTrendData } from "@/utils/dataProcessor";
import type { Crossing } from "@/types";

interface TrendLineProps {
  crossings: Crossing[];
}

export const TrendLine = ({ crossings }: TrendLineProps) => {
  const { timeRange, timelineMonths, currentMonthIndex, refreshTick } =
    useDashboardStore();

  const trendData = useMemo(() => {
    return computeTrendData(
      crossings,
      timeRange,
      timelineMonths,
      currentMonthIndex,
    );
  }, [crossings, timeRange, timelineMonths, currentMonthIndex, refreshTick]);

  const option = useMemo<echarts.EChartsOption>(() => {
    const xData =
      trendData.length > 0 ? trendData.map((d) => d.label) : ["暂无数据"];
    const yData = trendData.length > 0 ? trendData.map((d) => d.count) : [null];

    return {
      grid: {
        left: 40,
        right: 20,
        top: 30,
        bottom: 30,
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(26, 34, 56, 0.95)",
        borderColor: "#FF8C42",
        borderWidth: 1,
        textStyle: { color: "#F1FAEE" },
        axisPointer: {
          type: "line",
          lineStyle: { color: "#FF8C42", type: "dashed" },
        },
      },
      xAxis: {
        type: "category",
        data: xData,
        axisLine: {
          lineStyle: { color: "rgba(255, 140, 66, 0.3)" },
        },
        axisTick: { show: false },
        axisLabel: { color: "#8892b0", fontSize: 11 },
      },
      yAxis: {
        type: "value",
        min: 0,
        splitLine: {
          lineStyle: { color: "rgba(255, 255, 255, 0.05)", type: "dashed" },
        },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: "#8892b0", fontSize: 11 },
      },
      series: [
        {
          type: "line",
          data: yData,
          smooth: true,
          symbol: "circle",
          symbolSize: 8,
          showSymbol: trendData.length > 0,
          lineStyle: {
            width: 3,
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: "#FF8C42" },
              { offset: 1, color: "#FFD166" },
            ]),
            shadowColor: "#FF8C42",
            shadowBlur: 10,
            shadowOffsetY: 5,
            opacity: trendData.length > 0 ? 1 : 0.3,
          },
          itemStyle: {
            color: "#FFD166",
            borderColor: "#FF8C42",
            borderWidth: 2,
            shadowColor: "#FF8C42",
            shadowBlur: 10,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(255, 140, 66, 0.35)" },
              { offset: 1, color: "rgba(255, 140, 66, 0)" },
            ]),
            opacity: trendData.length > 0 ? 1 : 0,
          },
          label: {
            show: trendData.length > 0,
            position: "top",
            color: "#FFD166",
            fontSize: 12,
            fontWeight: "bold",
          },
        },
      ],
      animationDuration: 1500,
      animationEasing: "cubicOut",
    };
  }, [trendData]);

  const chartRef = useECharts(option);

  const getTitle = () => {
    if (timeRange === "week") return "近一周新增防滑斑马线趋势";
    if (timeRange === "month") return "近一月新增防滑斑马线趋势";
    return "改造推进月度趋势";
  };

  return (
    <div className="dashboard-card p-6 h-full flex flex-col">
      <div className="corner-decoration corner-tl" />
      <div className="corner-decoration corner-tr" />
      <div className="corner-decoration corner-bl" />
      <div className="corner-decoration corner-br" />

      <div className="card-title">
        <TrendingUp className="w-4 h-4 text-accent-orange" />
        <span>{getTitle()}</span>
      </div>

      <div ref={chartRef} className="flex-1 min-h-0" />
    </div>
  );
};
