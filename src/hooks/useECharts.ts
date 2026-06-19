import { useEffect, useRef, useState, useCallback } from "react";
import * as echarts from "echarts";

interface EChartsHookOptions {
  onClick?: (params: echarts.ECElementEvent) => void;
}

export const useECharts = (
  option: echarts.EChartsOption | null,
  hookOptions?: EChartsHookOptions,
) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const disposedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const onClickRef = useRef(hookOptions?.onClick);

  onClickRef.current = hookOptions?.onClick;

  const disposeChart = useCallback(() => {
    if (chartInstance.current) {
      chartInstance.current.dispose();
      chartInstance.current = null;
    }
    disposedRef.current = true;
    setReady(false);
  }, []);

  useEffect(() => {
    if (!chartRef.current) return;

    disposedRef.current = false;

    const initChart = () => {
      if (!chartRef.current || disposedRef.current) return;

      const width = chartRef.current.clientWidth;
      const height = chartRef.current.clientHeight;

      if (width === 0 || height === 0) {
        requestAnimationFrame(initChart);
        return;
      }

      if (disposedRef.current) return;

      chartInstance.current = echarts.init(chartRef.current);
      setReady(true);
    };

    const timer = setTimeout(initChart, 50);

    const handleResize = () => {
      if (!disposedRef.current && chartInstance.current) {
        chartInstance.current.resize();
      }
    };

    window.addEventListener("resize", handleResize);

    const resizeObserver = new ResizeObserver(() => {
      if (!disposedRef.current && chartInstance.current) {
        chartInstance.current.resize();
      }
    });

    if (chartRef.current) {
      resizeObserver.observe(chartRef.current);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
      disposeChart();
    };
  }, [disposeChart]);

  useEffect(() => {
    if (!ready || !chartInstance.current) return;

    const chart = chartInstance.current;

    const handler = (params: echarts.ECElementEvent) => {
      onClickRef.current?.(params);
    };

    chart.on("click", handler);

    return () => {
      chart.off("click", handler);
    };
  }, [ready]);

  useEffect(() => {
    if (!ready || !chartInstance.current || !option || disposedRef.current) {
      return;
    }

    try {
      chartInstance.current.setOption(option, {
        notMerge: false,
        lazyUpdate: false,
        silent: false,
      });
    } catch (e) {
      console.warn("ECharts setOption error:", e);
    }
  }, [ready, option]);

  return chartRef;
};
