import { useMemo } from "react";
import { MapPin, Trophy, ChevronRight } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { computeDistrictStats } from "@/utils/dataProcessor";
import { formatPercent } from "@/utils/formatters";
import type { Crossing } from "@/types";

interface DistrictRankingProps {
  crossings: Crossing[];
}

export const DistrictRanking = ({ crossings }: DistrictRankingProps) => {
  const { districts, refreshTick, setSelectedDistrict } = useDashboardStore();

  const stats = useMemo(() => {
    return computeDistrictStats(districts, crossings);
  }, [districts, crossings, refreshTick]);

  const getRankBadgeClass = (rank: number) => {
    if (rank === 1)
      return "bg-gradient-to-r from-accent-gold to-yellow-400 text-bg-primary shadow-glow-gold";
    if (rank === 2)
      return "bg-gradient-to-r from-gray-300 to-gray-400 text-bg-primary";
    if (rank === 3)
      return "bg-gradient-to-r from-amber-600 to-amber-700 text-white";
    return "bg-bg-secondary text-text-secondary border border-border-glow";
  };

  return (
    <div className="dashboard-card p-6 h-full flex flex-col">
      <div className="corner-decoration corner-tl" />
      <div className="corner-decoration corner-tr" />
      <div className="corner-decoration corner-bl" />
      <div className="corner-decoration corner-br" />

      <div className="card-title">
        <MapPin className="w-4 h-4 text-accent-orange" />
        <span>各城区改造进度排名</span>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col gap-2.5">
        {stats.slice(0, 8).map((item, index) => (
          <div
            key={item.districtId}
            onClick={() => setSelectedDistrict(item.districtId)}
            className="group flex items-center gap-3 p-2.5 rounded-lg border border-transparent hover:border-accent-orange/30 hover:bg-accent-orange/5 cursor-pointer transition-all duration-300"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${getRankBadgeClass(item.rank)}`}
            >
              {item.rank <= 3 ? <Trophy className="w-3.5 h-3.5" /> : item.rank}
            </div>

            <div className="w-16 text-sm font-medium text-text-primary flex-shrink-0 truncate">
              {item.districtName}
            </div>

            <div className="flex-1 h-6 bg-bg-secondary rounded-full overflow-hidden relative">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out relative"
                style={{
                  width: `${Math.min(item.coverage * 100, 100)}%`,
                  background: `linear-gradient(90deg, #FF8C42 0%, #FFD166 100%)`,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
              </div>
            </div>

            <div className="w-14 text-right flex-shrink-0">
              <span className="text-lg font-mono font-bold text-gradient-orange">
                {formatPercent(item.coverage, 0)}
              </span>
            </div>

            <div className="w-16 text-right text-xs text-text-muted flex-shrink-0">
              {item.completed}/{item.total}
            </div>

            <ChevronRight className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 group-hover:text-accent-orange group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
};
