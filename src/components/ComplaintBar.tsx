import { useMemo } from "react";
import * as echarts from "echarts";
import { AlertTriangle } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { useECharts } from "@/hooks/useECharts";
import { computeComplaintData } from "@/utils/dataProcessor";
import type { Crossing } from "@/types";

interface ComplaintBarProps {
  crossings: Crossing[];
}

export const ComplaintBar = ({ crossings }: ComplaintBarProps) => {
  const { districts, refreshTick } = useDashboardStore();

  const complaintData = useMemo(() => {
    return computeComplaintData(districts, crossings).slice(0, 6);
  }, [districts, crossings, refreshTick]);

  const totalBefore = complaintData.reduce((s, d) => s + d.before, 0);
  const totalAfter = complaintData.reduce((s, d) => s + d.after, 0);
  const reduction =
    totalBefore > 0
      ? (((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1)
      : "0";

  const option = useMemo<echarts.EChartsOption>(() => {
    const hasData = complaintData.length > 0;
    const xData = hasData
      ? complaintData.map((d) => d.districtName)
      : ["暂无数据"];
    const beforeData = hasData ? complaintData.map((d) => d.before) : [0];
    const afterData = hasData ? complaintData.map((d) => d.after) : [0];

    return {
      grid: {
        left: 50,
        right: 20,
        top: 40,
        bottom: 30,
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(26, 34, 56, 0.95)",
        borderColor: "#FF8C42",
        borderWidth: 1,
        textStyle: { color: "#F1FAEE" },
        axisPointer: { type: "shadow" },
      },
      legend: {
        data: ["改造前投诉", "改造后投诉"],
        top: 0,
        right: 0,
        textStyle: { color: "#8892b0", fontSize: 11 },
        itemWidth: 12,
        itemHeight: 8,
        itemGap: 16,
        show: hasData,
      },
      xAxis: {
        type: "category",
        data: xData,
        axisLine: {
          lineStyle: { color: "rgba(255, 140, 66, 0.3)" },
        },
        axisTick: { show: false },
        axisLabel: { color: "#8892b0", fontSize: 10, interval: 0, rotate: 0 },
      },
      yAxis: {
        type: "value",
        name: "投诉数",
        nameTextStyle: { color: "#8892b0", fontSize: 10 },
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
          name: "改造前投诉",
          type: "bar",
          data: beforeData,
          barWidth: 10,
          itemStyle: {
            color: hasData
              ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "#EF476F" },
                  { offset: 1, color: "#EF476F80" },
                ])
              : "rgba(255, 255, 255, 0.1)",
            borderRadius: [4, 4, 0, 0],
          },
          label: {
            show: hasData,
            position: "top",
            color: "#EF476F",
            fontSize: 10,
          },
        },
        {
          name: "改造后投诉",
          type: "bar",
          data: afterData,
          barWidth: 10,
          itemStyle: {
            color: hasData
              ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "#06D6A0" },
                  { offset: 1, color: "#06D6A080" },
                ])
              : "rgba(255, 255, 255, 0.1)",
            borderRadius: [4, 4, 0, 0],
          },
          label: {
            show: hasData,
            position: "top",
            color: "#06D6A0",
            fontSize: 10,
          },
        },
      ],
      animationDuration: 1500,
      animationEasing: "elasticOut",
    };
  }, [complaintData]);

  const chartRef = useECharts(option);

  return (
    <div className="dashboard-card p-6 h-full flex flex-col">
      <div className="corner-decoration corner-tl" />
      <div className="corner-decoration corner-tr" />
      <div className="corner-decoration corner-bl" />
      <div className="corner-decoration corner-br" />

      <div className="card-title flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-accent-orange" />
          <span>雨天打滑投诉改造前后对比</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-text-muted">投诉下降</span>
          <span className="text-accent-green font-bold text-sm">
            {reduction}%
          </span>
          <span className="text-accent-green">↓</span>
        </div>
      </div>

      <div ref={chartRef} className="flex-1 min-h-0" />
    </div>
  );
};
