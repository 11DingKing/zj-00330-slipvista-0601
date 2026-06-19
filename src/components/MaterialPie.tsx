import { useMemo, useCallback } from "react";
import * as echarts from "echarts";
import { Layers } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { useECharts } from "@/hooks/useECharts";
import { computeMaterialStats } from "@/utils/dataProcessor";
import { formatNumber, formatPercent } from "@/utils/formatters";
import type { Crossing } from "@/types";

interface MaterialPieProps {
  crossings: Crossing[];
}

export const MaterialPie = ({ crossings }: MaterialPieProps) => {
  const { materials, refreshTick, setSelectedMaterialId } = useDashboardStore();

  const stats = useMemo(() => {
    return computeMaterialStats(crossings, materials);
  }, [crossings, materials, refreshTick]);

  const totalArea = useMemo(() => {
    return stats.reduce((sum, s) => sum + s.area, 0);
  }, [stats]);

  const handleClick = useCallback(
    (params: echarts.ECElementEvent) => {
      if (params.componentType === "series" && params.seriesType === "pie") {
        const material = stats.find((s) => s.materialName === params.name);
        if (material) {
          setSelectedMaterialId(material.materialId);
        }
      }
    },
    [stats, setSelectedMaterialId],
  );

  const option = useMemo<echarts.EChartsOption>(() => {
    const pieData =
      stats.length > 0
        ? stats.map((s) => ({
            value: s.area,
            name: s.materialName,
            itemStyle: { color: s.color },
          }))
        : [
            {
              value: 1,
              name: "暂无数据",
              itemStyle: { color: "rgba(255, 255, 255, 0.1)" },
            },
          ];

    return {
      tooltip: { show: false },
      legend: { show: false },
      series: [
        {
          type: "pie",
          radius: ["55%", "78%"],
          center: ["50%", "50%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 6,
            borderColor: "#1a2238",
            borderWidth: 3,
          },
          label: { show: false },
          emphasis: {
            scale: true,
            scaleSize: 8,
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
          labelLine: { show: false },
          data: pieData,
          animationType: "scale",
          animationEasing: "elasticOut",
          animationDelay: () => Math.random() * 200,
          animationDuration: 1000,
        },
      ],
    };
  }, [stats]);

  const chartRef = useECharts(option, {
    onClick: handleClick,
  });

  return (
    <div className="dashboard-card p-6 h-full flex flex-col">
      <div className="corner-decoration corner-tl" />
      <div className="corner-decoration corner-tr" />
      <div className="corner-decoration corner-bl" />
      <div className="corner-decoration corner-br" />

      <div className="card-title">
        <Layers className="w-4 h-4 text-accent-orange" />
        <span>标线材料使用占比</span>
        <span className="ml-auto text-[10px] text-text-muted">点击下钻</span>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        <div className="relative flex-1 min-h-0">
          <div ref={chartRef} className="w-full h-full" />
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-3xl font-bold font-mono text-gradient-orange glow-text">
              {formatNumber(totalArea, 0)}
            </div>
            <div className="text-xs text-text-secondary mt-1">总面积 (㎡)</div>
          </div>
        </div>

        <div className="w-40 flex flex-col justify-center gap-2.5 overflow-y-auto">
          {stats.map((item) => (
            <div
              key={item.materialId}
              className="flex items-center gap-2 cursor-pointer hover:bg-accent-orange/5 rounded p-1 transition-colors"
              onClick={() => setSelectedMaterialId(item.materialId)}
            >
              <div
                className="w-3 h-3 rounded-sm flex-shrink-0"
                style={{
                  backgroundColor: item.color,
                  boxShadow: `0 0 8px ${item.color}80`,
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs text-text-primary truncate">
                  {item.materialName}
                </div>
                <div className="text-[10px] text-text-muted">
                  {formatNumber(item.area, 0)}㎡ ·{" "}
                  {formatPercent(item.percentage, 0)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
