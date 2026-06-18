import { useMemo } from "react";
import * as echarts from "echarts";
import { useCountUp } from "@/hooks/useCountUp";
import { useECharts } from "@/hooks/useECharts";
import { formatNumber } from "@/utils/formatters";

interface GaugeChartProps {
  value: number;
  max: number;
  title: string;
  unit: string;
  subTitle?: string;
  colorStart?: string;
  colorEnd?: string;
}

export const GaugeChart = ({
  value,
  max,
  title,
  unit,
  subTitle,
  colorStart = "#FF8C42",
  colorEnd = "#FFD166",
}: GaugeChartProps) => {
  const { value: animatedValue } = useCountUp(value, {
    duration: 2000,
    decimals: unit === "%" ? 1 : 0,
  });
  const displayValue = unit === "%" ? animatedValue : Math.round(animatedValue);

  const option = useMemo<echarts.EChartsOption>(() => {
    const safeMax = unit === "%" ? 100 : max > 0 ? max : 100;
    const rawValue = unit === "%" ? value * 100 : value;
    const safeValue =
      isNaN(rawValue) || !isFinite(rawValue)
        ? 0
        : Math.max(0, Math.min(rawValue, safeMax));

    return {
      series: [
        {
          type: "gauge",
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max: safeMax,
          splitNumber: 10,
          radius: "90%",
          center: ["50%", "60%"],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: colorStart },
              { offset: 1, color: colorEnd },
            ]),
            shadowColor: colorStart,
            shadowBlur: 20,
          },
          progress: {
            show: true,
            width: 18,
            roundCap: true,
          },
          pointer: { show: false },
          axisLine: {
            lineStyle: {
              width: 18,
              color: [[1, "rgba(255, 255, 255, 0.08)"]],
            },
            roundCap: true,
          },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          anchor: { show: false },
          title: { show: false },
          detail: { show: false },
          data: [{ value: safeValue }],
          animation: true,
          animationDuration: 1000,
          animationEasing: "cubicOut",
        },
      ],
    };
  }, [value, max, colorStart, colorEnd, unit]);

  const chartRef = useECharts(option);

  return (
    <div className="dashboard-card p-6 h-full flex flex-col">
      <div className="corner-decoration corner-tl" />
      <div className="corner-decoration corner-tr" />
      <div className="corner-decoration corner-bl" />
      <div className="corner-decoration corner-br" />

      <div className="card-title">
        <span>{title}</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative min-h-0">
        <div ref={chartRef} className="w-full h-full absolute inset-0" />

        <div className="relative z-10 text-center flex flex-col items-center gap-1 mt-8">
          <div className="flex items-baseline gap-1">
            <span
              className="text-5xl font-bold font-mono glow-text text-gradient-orange"
              style={{ textShadow: `0 0 20px ${colorStart}80` }}
            >
              {unit === "%"
                ? displayValue.toFixed(1)
                : formatNumber(displayValue)}
            </span>
            <span className="text-xl text-text-secondary font-medium">
              {unit}
            </span>
          </div>
          {subTitle && (
            <div className="text-sm text-text-secondary">{subTitle}</div>
          )}
          {unit !== "%" && (
            <div className="text-xs text-text-muted mt-2">
              目标: {formatNumber(max)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
