import { useMemo, useRef, useEffect } from "react";
import { CheckCircle, MapPin } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { computeRecentCompletions } from "@/utils/dataProcessor";
import { formatShortDateTime } from "@/utils/formatters";
import type { Crossing } from "@/types";

interface CompletionListProps {
  crossings: Crossing[];
}

export const CompletionList = ({ crossings }: CompletionListProps) => {
  const { districts, materials, refreshTick } = useDashboardStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => {
    return computeRecentCompletions(districts, crossings, materials, 15);
  }, [districts, crossings, materials, refreshTick]);

  const duplicatedItems = useMemo(() => [...items, ...items], [items]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || items.length === 0) return;

    let animationId: number;
    let scrollTop = 0;
    const speed = 0.5;

    const animate = () => {
      scrollTop += speed;
      const halfHeight = container.scrollHeight / 2;
      if (scrollTop >= halfHeight) {
        scrollTop = 0;
      }
      container.scrollTop = scrollTop;
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    const handleMouseEnter = () => cancelAnimationFrame(animationId);
    const handleMouseLeave = () => {
      animationId = requestAnimationFrame(animate);
    };

    container.addEventListener("mouseenter", handleMouseEnter);
    container.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      cancelAnimationFrame(animationId);
      container.removeEventListener("mouseenter", handleMouseEnter);
      container.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [items.length]);

  return (
    <div className="dashboard-card p-6 h-full flex flex-col">
      <div className="corner-decoration corner-tl" />
      <div className="corner-decoration corner-tr" />
      <div className="corner-decoration corner-bl" />
      <div className="corner-decoration corner-br" />

      <div className="card-title">
        <CheckCircle className="w-4 h-4 text-accent-green" />
        <span>最近完工路口播报</span>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-green" />
          </span>
          <span className="text-xs text-accent-green">实时更新</span>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-hidden relative"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
        }}
      >
        <div className="flex flex-col gap-2">
          {duplicatedItems.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-bg-secondary/50 border border-border-glow/30 hover:border-accent-orange/30 transition-all duration-300 group"
            >
              <div className="w-8 h-8 rounded-full bg-accent-green/20 flex items-center justify-center flex-shrink-0 group-hover:bg-accent-green/30 transition-colors">
                <MapPin className="w-4 h-4 text-accent-green" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-accent-orange/20 text-accent-orange font-medium">
                    {item.districtName}
                  </span>
                  <span className="text-sm text-text-primary truncate font-medium">
                    {item.crossingName}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
                  <span>{item.materialName}</span>
                  <span>·</span>
                  <span>{item.area.toFixed(1)}㎡</span>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <div className="text-xs text-text-secondary font-mono">
                  {formatShortDateTime(item.completedAt)}
                </div>
                <div className="text-[10px] text-accent-green flex items-center gap-1 justify-end">
                  <CheckCircle className="w-3 h-3" />
                  已验收
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
