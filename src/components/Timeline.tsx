import { useCallback, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";

export const Timeline = () => {
  const {
    timelineMonths,
    currentMonthIndex,
    isTimelinePlaying,
    setCurrentMonthIndex,
    toggleTimelinePlay,
    timeRange,
  } = useDashboardStore();

  const trackRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isTimelinePlaying) {
      intervalRef.current = setInterval(() => {
        const { currentMonthIndex: idx, timelineMonths: months } =
          useDashboardStore.getState();
        if (idx < months.length - 1) {
          setCurrentMonthIndex(idx + 1);
        } else {
          toggleTimelinePlay();
        }
      }, 1500);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isTimelinePlaying, setCurrentMonthIndex, toggleTimelinePlay]);

  const handleTrackClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const track = trackRef.current;
      if (!track || timelineMonths.length === 0) return;
      const rect = track.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, x / rect.width));
      const index = Math.round(ratio * (timelineMonths.length - 1));
      setCurrentMonthIndex(index);
    },
    [timelineMonths.length, setCurrentMonthIndex],
  );

  const handleReset = useCallback(() => {
    setCurrentMonthIndex(0);
  }, [setCurrentMonthIndex]);

  if (timeRange !== "timeline") return null;

  const progress =
    timelineMonths.length > 1
      ? currentMonthIndex / (timelineMonths.length - 1)
      : 0;

  const currentMonth = timelineMonths[currentMonthIndex];

  return (
    <div className="dashboard-card mx-6 mb-4 px-6 py-3">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={toggleTimelinePlay}
            className="w-8 h-8 rounded-full bg-gradient-to-r from-accent-orange to-accent-gold flex items-center justify-center text-bg-primary hover:shadow-glow-orange transition-all duration-300"
          >
            {isTimelinePlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
          <button
            onClick={handleReset}
            className="w-8 h-8 rounded-full border border-border-glow flex items-center justify-center text-text-secondary hover:text-accent-orange hover:border-accent-orange transition-all duration-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-shrink-0 w-32 text-center">
          <div className="text-lg font-bold font-mono text-gradient-orange glow-text">
            {currentMonth?.label || ""}
          </div>
          <div className="text-[10px] text-text-muted">
            {isTimelinePlaying
              ? "回放中..."
              : `${currentMonthIndex + 1} / ${timelineMonths.length}`}
          </div>
        </div>

        <div className="flex-1 relative" ref={trackRef}>
          <div
            className="absolute top-1/2 -translate-y-1/2 left-0 h-1.5 rounded-full bg-bg-secondary w-full cursor-pointer"
            onClick={handleTrackClick}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-orange to-accent-gold transition-all duration-300"
              style={{ width: `${progress * 100}%` }}
            />
            {timelineMonths.map((m, i) => {
              const pos =
                timelineMonths.length > 1 ? i / (timelineMonths.length - 1) : 0;
              const isPast = i <= currentMonthIndex;
              const isCurrent = i === currentMonthIndex;
              return (
                <div
                  key={m.key}
                  className="absolute top-1/2 -translate-y-1/2"
                  style={{
                    left: `${pos * 100}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentMonthIndex(i);
                  }}
                >
                  <div
                    className={`w-2.5 h-2.5 rounded-full border-2 cursor-pointer transition-all duration-300 ${
                      isCurrent
                        ? "w-4 h-4 bg-accent-orange border-accent-gold shadow-glow-orange -ml-0.5"
                        : isPast
                          ? "bg-accent-orange border-accent-orange"
                          : "bg-bg-secondary border-border-glow hover:border-accent-orange"
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex-shrink-0 flex gap-0.5 text-[10px] text-text-muted overflow-hidden max-w-48">
          {timelineMonths
            .filter((_, i) => i % 3 === 0 || i === timelineMonths.length - 1)
            .map((m) => {
              const idx = timelineMonths.indexOf(m);
              return (
                <span
                  key={m.key}
                  className={`cursor-pointer hover:text-accent-orange transition-colors px-0.5 ${
                    idx === currentMonthIndex
                      ? "text-accent-orange font-bold"
                      : ""
                  }`}
                  onClick={() => setCurrentMonthIndex(idx)}
                >
                  {m.month}月
                </span>
              );
            })}
        </div>
      </div>
    </div>
  );
};
