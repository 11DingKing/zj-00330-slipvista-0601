import { useMemo } from "react";
import { X, Layers, MapPin, TrendingDown, ArrowDown } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { computeMaterialDrillDown } from "@/utils/dataProcessor";
import { formatDate, formatPercent } from "@/utils/formatters";

export const MaterialDrillDown = () => {
  const {
    selectedMaterialId,
    setSelectedMaterialId,
    crossings,
    districts,
    materials,
    refreshTick,
  } = useDashboardStore();

  const material = useMemo(() => {
    return materials.find((m) => m.id === selectedMaterialId);
  }, [materials, selectedMaterialId]);

  const items = useMemo(() => {
    if (!selectedMaterialId) return [];
    return computeMaterialDrillDown(
      selectedMaterialId,
      crossings,
      districts,
      materials,
    );
  }, [selectedMaterialId, crossings, districts, materials, refreshTick]);

  const summary = useMemo(() => {
    if (items.length === 0) return null;
    const totalBefore = items.reduce((s, i) => s + i.complaintsBefore, 0);
    const totalAfter = items.reduce((s, i) => s + i.complaintsAfter, 0);
    const avgReduction =
      totalBefore > 0 ? (totalBefore - totalAfter) / totalBefore : 0;
    const totalArea = items.reduce((s, i) => s + i.area, 0);
    return {
      totalBefore,
      totalAfter,
      avgReduction,
      totalArea,
      count: items.length,
    };
  }, [items]);

  if (!selectedMaterialId || !material) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/70 backdrop-blur-sm"
      onClick={() => setSelectedMaterialId(null)}
    >
      <div
        className="dashboard-card w-full max-w-4xl max-h-[80vh] flex flex-col animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="corner-decoration corner-tl" />
        <div className="corner-decoration corner-tr" />
        <div className="corner-decoration corner-bl" />
        <div className="corner-decoration corner-br" />

        <div className="flex items-center justify-between p-6 border-b border-border-glow/50">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${material.color}40, ${material.color}20)`,
                border: `1px solid ${material.color}60`,
              }}
            >
              <Layers className="w-5 h-5" style={{ color: material.color }} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gradient-orange glow-text">
                {material.name} - 路口清单
              </h2>
              <p className="text-sm text-text-secondary mt-0.5">
                使用该材料的路口改造详情与投诉对比
              </p>
            </div>
          </div>

          <button
            onClick={() => setSelectedMaterialId(null)}
            className="p-2 rounded-lg border border-border-glow text-text-secondary hover:text-accent-red hover:border-accent-red transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {summary && (
          <div className="grid grid-cols-4 gap-4 px-6 py-4 border-b border-border-glow/30">
            <div className="bg-bg-secondary/50 rounded-lg p-4 border border-border-glow/30">
              <div className="text-xs text-text-secondary mb-1">使用路口数</div>
              <div className="text-2xl font-bold font-mono text-text-primary">
                {summary.count}
              </div>
            </div>
            <div className="bg-bg-secondary/50 rounded-lg p-4 border border-border-glow/30">
              <div className="text-xs text-text-secondary mb-1">改造总面积</div>
              <div className="text-2xl font-bold font-mono text-accent-orange">
                {summary.totalArea.toFixed(0)}㎡
              </div>
            </div>
            <div className="bg-bg-secondary/50 rounded-lg p-4 border border-accent-red/30">
              <div className="text-xs text-accent-red mb-1">改造前投诉</div>
              <div className="text-2xl font-bold font-mono text-accent-red">
                {summary.totalBefore}
              </div>
            </div>
            <div className="bg-bg-secondary/50 rounded-lg p-4 border border-accent-green/30">
              <div className="text-xs text-accent-green mb-1">改造后投诉</div>
              <div className="text-2xl font-bold font-mono text-accent-green">
                {summary.totalAfter}
              </div>
            </div>
          </div>
        )}

        {summary && (
          <div className="px-6 py-3 flex items-center gap-3 border-b border-border-glow/30 bg-accent-green/5">
            <TrendingDown className="w-5 h-5 text-accent-green" />
            <span className="text-sm text-text-secondary">投诉平均下降</span>
            <span className="text-xl font-bold text-accent-green">
              {formatPercent(summary.avgReduction, 1)}
            </span>
            <ArrowDown className="w-4 h-4 text-accent-green" />
          </div>
        )}

        <div className="flex-1 overflow-auto p-6">
          <table className="w-full">
            <thead className="sticky top-0 bg-bg-secondary z-10">
              <tr className="text-left text-xs text-text-secondary border-b border-border-glow/50">
                <th className="pb-3 font-medium">路口名称</th>
                <th className="pb-3 font-medium">所属城区</th>
                <th className="pb-3 font-medium">改造面积</th>
                <th className="pb-3 font-medium">投诉(前/后)</th>
                <th className="pb-3 font-medium">下降率</th>
                <th className="pb-3 font-medium">完成时间</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-border-glow/20 hover:bg-accent-orange/5 transition-colors"
                >
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-text-muted" />
                      <span className="text-sm text-text-primary">
                        {item.crossingName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-accent-orange/20 text-accent-orange font-medium">
                      {item.districtName}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className="text-sm font-mono text-text-primary">
                      {item.area.toFixed(1)} ㎡
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-accent-red">
                        {item.complaintsBefore}
                      </span>
                      <span className="text-text-muted">→</span>
                      <span className="text-accent-green">
                        {item.complaintsAfter}
                      </span>
                    </div>
                  </td>
                  <td className="py-3">
                    <span
                      className={`text-sm font-bold ${item.reduction > 0.5 ? "text-accent-green" : "text-accent-gold"}`}
                    >
                      {formatPercent(item.reduction, 0)}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className="text-sm text-text-secondary font-mono">
                      {item.completedAt
                        ? formatDate(new Date(item.completedAt))
                        : "-"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
