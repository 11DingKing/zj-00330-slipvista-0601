import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';

export const useECharts = (option: echarts.EChartsOption | null) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!chartRef.current) return;

    const initChart = () => {
      if (!chartRef.current) return;
      
      const width = chartRef.current.clientWidth;
      const height = chartRef.current.clientHeight;
      
      if (width === 0 || height === 0) {
        requestAnimationFrame(initChart);
        return;
      }

      chartInstance.current = echarts.init(chartRef.current);
      setReady(true);
    };

    const timer = setTimeout(initChart, 50);

    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver(() => {
      chartInstance.current?.resize();
    });

    if (chartRef.current) {
      resizeObserver.observe(chartRef.current);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      chartInstance.current?.dispose();
      chartInstance.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (ready && chartInstance.current && option) {
      chartInstance.current.setOption(option, true);
    }
  }, [ready, option]);

  return chartRef;
};
