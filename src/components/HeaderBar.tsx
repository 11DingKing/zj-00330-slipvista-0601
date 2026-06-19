import { useState, useEffect } from "react";
import { Clock, Calendar, RefreshCw } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { formatDateTime, getWeekdayName } from "@/utils/formatters";

export const HeaderBar = () => {
  const [now, setNow] = useState(new Date());
  const { timeRange, setTimeRange, triggerRefresh } = useDashboardStore();

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="relative flex items-center justify-between px-8 py-4 bg-gradient-to-b from-bg-secondary/90 to-transparent">
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent-orange/50 to-transparent" />

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-orange to-accent-gold flex items-center justify-center shadow-glow-orange">
          <span className="text-xl">🚦</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-wider font-display text-gradient-orange glow-text">
            斑马线防滑改造成效数据大屏
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            ZEBRA CROSSING ANTI-SLIP RENOVATION DASHBOARD
          </p>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-accent-gold animate-pulse" />
          <div className="text-right">
            <div className="text-2xl font-mono font-bold text-accent-gold glow-text-gold tracking-wider">
              {formatDateTime(now)}
            </div>
            <div className="text-sm text-text-secondary flex items-center justify-end gap-2">
              <Calendar className="w-3.5 h-3.5" />
              {getWeekdayName(now)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-bg-secondary border border-border-glow p-1">
            <button
              onClick={() => setTimeRange("week")}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                timeRange === "week"
                  ? "bg-gradient-to-r from-accent-orange to-accent-gold text-bg-primary shadow-glow-orange"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              近一周
            </button>
            <button
              onClick={() => setTimeRange("month")}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                timeRange === "month"
                  ? "bg-gradient-to-r from-accent-orange to-accent-gold text-bg-primary shadow-glow-orange"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              近一月
            </button>
            <button
              onClick={() => setTimeRange("timeline")}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                timeRange === "timeline"
                  ? "bg-gradient-to-r from-accent-orange to-accent-gold text-bg-primary shadow-glow-orange"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              时间轴
            </button>
          </div>
        </div>

        <button
          onClick={triggerRefresh}
          className="p-2 rounded-lg border border-border-glow text-text-secondary hover:text-accent-orange hover:border-accent-orange transition-all duration-300 hover:shadow-glow-orange group"
        >
          <RefreshCw className="w-5 h-5 group-hover:animate-spin" />
        </button>
      </div>
    </header>
  );
};
