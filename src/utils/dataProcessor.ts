import type {
  District,
  Crossing,
  Material,
  DistrictStats,
  MaterialStats,
  TrendDataPoint,
  ComplaintData,
  CompletionItem,
  TimeRange,
  TimelineMonth,
  MaterialDrillDownItem,
} from "@/types";
import { getMonthLabel, formatShortDateTime } from "./formatters";

export const getCrossingsAtMonth = (
  crossings: Crossing[],
  month: TimelineMonth,
): Crossing[] => {
  const endOfMonth = new Date(month.year, month.month, 1, 0, 0, 0, 0);

  return crossings.map((c) => {
    if (c.status === "completed" && c.completedAt) {
      const completedDate = new Date(c.completedAt);
      if (completedDate <= endOfMonth) {
        return c;
      }
      const nextMonth = new Date(month.year, month.month + 1, 1);
      if (completedDate <= nextMonth) {
        return {
          ...c,
          status: "inProgress" as const,
          completedAt: "",
          complaintsAfter: 0,
        };
      }
      return {
        ...c,
        status: "pending" as const,
        completedAt: "",
        complaintsAfter: 0,
      };
    }
    return c;
  });
};

export const computeDistrictStats = (
  districts: District[],
  crossings: Crossing[],
): DistrictStats[] => {
  const stats = districts.map((district) => {
    const districtCrossings = crossings.filter(
      (c) => c.districtId === district.id,
    );
    const completed = districtCrossings.filter(
      (c) => c.status === "completed",
    ).length;
    const inProgress = districtCrossings.filter(
      (c) => c.status === "inProgress",
    ).length;
    const pending = districtCrossings.filter(
      (c) => c.status === "pending",
    ).length;
    const coverage =
      district.totalCrossings > 0 ? completed / district.totalCrossings : 0;

    return {
      districtId: district.id,
      districtName: district.name,
      total: district.totalCrossings,
      completed,
      inProgress,
      pending,
      coverage,
      rank: 0,
    };
  });

  stats.sort((a, b) => b.coverage - a.coverage);
  stats.forEach((s, index) => (s.rank = index + 1));

  return stats;
};

export const computeOverallStats = (
  districts: District[],
  crossings: Crossing[],
) => {
  const totalCrossings = districts.reduce(
    (sum, d) => sum + d.totalCrossings,
    0,
  );
  const completedCrossings = crossings.filter(
    (c) => c.status === "completed",
  ).length;
  const inProgressCrossings = crossings.filter(
    (c) => c.status === "inProgress",
  ).length;
  const coverage = totalCrossings > 0 ? completedCrossings / totalCrossings : 0;

  return {
    totalCrossings,
    completedCrossings,
    inProgressCrossings,
    coverage,
  };
};

export const computeMaterialStats = (
  crossings: Crossing[],
  materials: Material[],
): MaterialStats[] => {
  const completed = crossings.filter((c) => c.status === "completed");
  const totalArea = completed.reduce((sum, c) => sum + c.area, 0);

  return materials
    .map((material) => {
      const materialCrossings = completed.filter(
        (c) => c.material === material.id,
      );
      const count = materialCrossings.length;
      const area = materialCrossings.reduce((sum, c) => sum + c.area, 0);
      const percentage = totalArea > 0 ? area / totalArea : 0;

      return {
        materialId: material.id,
        materialName: material.name,
        color: material.color,
        count,
        area,
        percentage,
      };
    })
    .filter((m) => m.count > 0);
};

export const computeTrendData = (
  crossings: Crossing[],
  timeRange: TimeRange,
  timelineMonths?: TimelineMonth[],
  currentMonthIndex?: number,
): TrendDataPoint[] => {
  const completed = crossings
    .filter((c) => c.status === "completed" && c.completedAt)
    .map((c) => ({
      ...c,
      completedDate: new Date(c.completedAt),
    }))
    .sort((a, b) => a.completedDate.getTime() - b.completedDate.getTime());

  if (
    timeRange === "timeline" &&
    timelineMonths &&
    currentMonthIndex !== undefined
  ) {
    const upToMonth = timelineMonths[currentMonthIndex];
    return timelineMonths.slice(0, currentMonthIndex + 1).map((m) => {
      const monthStart = new Date(m.year, m.month - 1, 1);
      const monthEnd = new Date(m.year, m.month, 1);
      const count = completed.filter(
        (c) => c.completedDate >= monthStart && c.completedDate < monthEnd,
      ).length;
      return {
        label: `${m.month}月`,
        count,
        date: monthStart,
      };
    });
  }

  const now = new Date();
  const dataPoints: TrendDataPoint[] = [];

  if (timeRange === "week") {
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      const count = completed.filter(
        (c) => c.completedDate.toDateString() === dateStr,
      ).length;
      dataPoints.push({
        label: formatShortDateTime(date).split(" ")[0],
        count,
        date,
      });
    }
  } else {
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now);
      date.setMonth(date.getMonth() - i);
      const monthLabel = getMonthLabel(date);
      const count = completed.filter(
        (c) => getMonthLabel(c.completedDate) === monthLabel,
      ).length;
      dataPoints.push({
        label: `${date.getMonth() + 1}月`,
        count,
        date,
      });
    }
  }

  return dataPoints;
};

export const computeComplaintData = (
  districts: District[],
  crossings: Crossing[],
): ComplaintData[] => {
  return districts
    .map((district) => {
      const districtCompleted = crossings.filter(
        (c) => c.districtId === district.id && c.status === "completed",
      );
      const before = districtCompleted.reduce(
        (sum, c) => sum + c.complaintsBefore,
        0,
      );
      const after = districtCompleted.reduce(
        (sum, c) => sum + c.complaintsAfter,
        0,
      );
      const reduction = before > 0 ? (before - after) / before : 0;

      return {
        districtName: district.name,
        before,
        after,
        reduction,
      };
    })
    .sort((a, b) => b.reduction - a.reduction);
};

export const computeRecentCompletions = (
  districts: District[],
  crossings: Crossing[],
  materials: Material[],
  limit: number = 20,
): CompletionItem[] => {
  const completed = crossings
    .filter((c) => c.status === "completed" && c.completedAt)
    .map((c) => ({
      ...c,
      completedDate: new Date(c.completedAt),
    }))
    .sort((a, b) => b.completedDate.getTime() - a.completedDate.getTime())
    .slice(0, limit);

  const districtMap = new Map(districts.map((d) => [d.id, d.name]));
  const materialMap = new Map(materials.map((m) => [m.id, m.name]));

  return completed.map((c) => ({
    id: c.id,
    districtName: districtMap.get(c.districtId) || "未知",
    crossingName: c.name,
    materialName: materialMap.get(c.material) || "未知",
    area: c.area,
    completedAt: c.completedDate,
  }));
};

export const getCrossingsByDistrict = (
  districtId: string,
  crossings: Crossing[],
  materials: Material[],
) => {
  return crossings
    .filter((c) => c.districtId === districtId)
    .map((c) => ({
      ...c,
      materialName: materials.find((m) => m.id === c.material)?.name || "未知",
    }));
};

export const computeMaterialDrillDown = (
  materialId: string,
  crossings: Crossing[],
  districts: District[],
  materials: Material[],
): MaterialDrillDownItem[] => {
  const districtMap = new Map(districts.map((d) => [d.id, d.name]));
  const materialName =
    materials.find((m) => m.id === materialId)?.name || "未知";

  return crossings
    .filter(
      (c) =>
        c.material === materialId && c.status === "completed" && c.completedAt,
    )
    .map((c) => {
      const reduction =
        c.complaintsBefore > 0
          ? (c.complaintsBefore - c.complaintsAfter) / c.complaintsBefore
          : 0;
      return {
        id: c.id,
        crossingName: c.name,
        districtName: districtMap.get(c.districtId) || "未知",
        area: c.area,
        complaintsBefore: c.complaintsBefore,
        complaintsAfter: c.complaintsAfter,
        reduction,
        completedAt: c.completedAt,
      };
    })
    .sort((a, b) => b.reduction - a.reduction);
};
