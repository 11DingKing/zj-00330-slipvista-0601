import { useMemo } from "react";
import {
  X,
  MapPin,
  CheckCircle2,
  Loader2,
  Clock,
  Layers,
  Maximize2,
} from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import {
  getCrossingsByDistrict,
  computeDistrictStats,
  getCrossingsAtMonth,
} from "@/utils/dataProcessor";
import { formatDate } from "@/utils/formatters";

const statusConfig = {
  completed: {
    label: "已完成",
    icon: CheckCircle2,
    color: "text-accent-green",
    bg: "bg-accent-green/15",
  },
  inProgress: {
    label: "施工中",
    icon: Loader2,
    color: "text-accent-gold",
    bg: "bg-accent-gold/15",
  },
  pending: {
    label: "待改造",
    icon: Clock,
    color: "text-text-muted",
    bg: "bg-bg-secondary",
  },
};

export const DistrictModal = () => {
  const {
    selectedDistrictId,
    setSelectedDistrict,
    districts,
    crossings,
    materials,
    timeRange,
    timelineMonths,
    currentMonthIndex,
    refreshTick,
  } = useDashboardStore();

  const effectiveCrossings = useMemo(() => {
    if (timeRange === "timeline" && timelineMonths.length > 0) {
      return getCrossingsAtMonth(crossings, timelineMonths[currentMonthIndex]);
    }
    return crossings;
  }, [crossings, timeRange, timelineMonths, currentMonthIndex, refreshTick]);

  const district = useMemo(() => {
    return districts.find((d) => d.id === selectedDistrictId);
  }, [districts, selectedDistrictId]);

  const districtStats = useMemo(() => {
    return computeDistrictStats(districts, effectiveCrossings).find(
      (s) => s.districtId === selectedDistrictId,
    );
  }, [districts, effectiveCrossings, selectedDistrictId, refreshTick]);

  const districtCrossings = useMemo(() => {
    if (!selectedDistrictId) return [];
    return getCrossingsByDistrict(
      selectedDistrictId,
      effectiveCrossings,
      materials,
    );
  }, [selectedDistrictId, effectiveCrossings, materials, refreshTick]);

  if (!selectedDistrictId || !district) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/70 backdrop-blur-sm"
      onClick={() => setSelectedDistrict(null)}
    >
      <div
        className="dashboard-card w-full max-w-5xl max-h-[85vh] flex flex-col animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="corner-decoration corner-tl" />
        <div className="corner-decoration corner-tr" />
        <div className="corner-decoration corner-bl" />
        <div className="corner-decoration corner-br" />

        <div className="flex items-center justify-between p-6 border-b border-border-glow/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-orange to-accent-gold flex items-center justify-center">
              <MapPin className="w-5 h-5 text-bg-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gradient-orange glow-text">
                {district.name} - 路口改造明细
              </h2>
              {districtStats && (
                <p className="text-sm text-text-secondary mt-0.5">
                  改造进度: {districtStats.completed}/{districtStats.total}
                  <span className="text-accent-gold ml-2">
                    ({(districtStats.coverage * 100).toFixed(1)}%)
                  </span>
                  <span className="ml-3">排名: 第{districtStats.rank}名</span>
                </p>
              )}
            </div>
          </div>

          <button
            onClick={() => setSelectedDistrict(null)}
            className="p-2 rounded-lg border border-border-glow text-text-secondary hover:text-accent-red hover:border-accent-red transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {districtStats && (
          <div className="grid grid-cols-4 gap-4 px-6 py-4 border-b border-border-glow/30">
            <div className="bg-bg-secondary/50 rounded-lg p-4 border border-border-glow/30">
              <div className="text-xs text-text-secondary mb-1">总路口数</div>
              <div className="text-2xl font-bold font-mono text-text-primary">
                {districtStats.total}
              </div>
            </div>
            <div className="bg-bg-secondary/50 rounded-lg p-4 border border-accent-green/30">
              <div className="text-xs text-accent-green mb-1">已完成</div>
              <div className="text-2xl font-bold font-mono text-accent-green">
                {districtStats.completed}
              </div>
            </div>
            <div className="bg-bg-secondary/50 rounded-lg p-4 border border-accent-gold/30">
              <div className="text-xs text-accent-gold mb-1">施工中</div>
              <div className="text-2xl font-bold font-mono text-accent-gold">
                {districtStats.inProgress}
              </div>
            </div>
            <div className="bg-bg-secondary/50 rounded-lg p-4 border border-text-muted/30">
              <div className="text-xs text-text-muted mb-1">待改造</div>
              <div className="text-2xl font-bold font-mono text-text-muted">
                {districtStats.pending}
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-auto p-6">
          <table className="w-full">
            <thead className="sticky top-0 bg-bg-secondary z-10">
              <tr className="text-left text-xs text-text-secondary border-b border-border-glow/50">
                <th className="pb-3 font-medium">路口名称</th>
                <th className="pb-3 font-medium">状态</th>
                <th className="pb-3 font-medium">使用材料</th>
                <th className="pb-3 font-medium">改造面积</th>
                <th className="pb-3 font-medium">投诉(前/后)</th>
                <th className="pb-3 font-medium">完成时间</th>
              </tr>
            </thead>
            <tbody>
              {districtCrossings.map((crossing) => {
                const config = statusConfig[crossing.status];
                const StatusIcon = config.icon;
                return (
                  <tr
                    key={crossing.id}
                    className="border-b border-border-glow/20 hover:bg-accent-orange/5 transition-colors"
                  >
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Maximize2 className="w-3.5 h-3.5 text-text-muted" />
                        <span className="text-sm text-text-primary">
                          {crossing.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium ${config.bg} ${config.color}`}
                      >
                        <StatusIcon
                          className={`w-3.5 h-3.5 ${crossing.status === "inProgress" ? "animate-spin" : ""}`}
                        />
                        {config.label}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-accent-orange" />
                        <span className="text-sm text-text-secondary">
                          {crossing.materialName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="text-sm font-mono text-text-primary">
                        {crossing.area.toFixed(1)} ㎡
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-accent-red">
                          {crossing.complaintsBefore}
                        </span>
                        <span className="text-text-muted">→</span>
                        <span className="text-accent-green">
                          {crossing.complaintsAfter}
                        </span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="text-sm text-text-secondary font-mono">
                        {crossing.completedAt
                          ? formatDate(new Date(crossing.completedAt))
                          : "-"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
