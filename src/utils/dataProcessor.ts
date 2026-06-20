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

/* -------------------------------------------------------------------------- */
/* 公共过滤/聚合 helpers                                                      */
/* -------------------------------------------------------------------------- */

const filterCompleted = (crossings: Crossing[]): Crossing[] =>
  crossings.filter((c) => c.status === "completed");

const filterCompletedWithDate = (
  crossings: Crossing[],
): (Crossing & { completedDate: Date })[] =>
  crossings
    .filter((c) => c.status === "completed" && c.completedAt)
    .map((c) => ({ ...c, completedDate: new Date(c.completedAt) }))
    .sort((a, b) => a.completedDate.getTime() - b.completedDate.getTime());

const filterByDistrict = (
  crossings: Crossing[],
  districtId: string,
): Crossing[] => crossings.filter((c) => c.districtId === districtId);

const filterCompletedByDistrict = (
  crossings: Crossing[],
  districtId: string,
): Crossing[] =>
  filterCompleted(crossings).filter((c) => c.districtId === districtId);

const filterByMaterial = (
  crossings: Crossing[],
  materialId: string,
): Crossing[] => crossings.filter((c) => c.material === materialId);

const filterCompletedByMaterial = (
  crossings: Crossing[],
  materialId: string,
): Crossing[] =>
  filterCompleted(crossings).filter((c) => c.material === materialId);

const sumBy = <T>(items: T[], getter: (item: T) => number): number =>
  items.reduce((sum, item) => sum + getter(item), 0);

const countByStatus = (crossings: Crossing[], status: Crossing["status"]) =>
  crossings.filter((c) => c.status === status).length;

/* -------------------------------------------------------------------------- */
/* 导出：公共 effectiveCrossings 计算（Dashboard 与 DistrictModal 共用）        */
/* -------------------------------------------------------------------------- */

export const getEffectiveCrossings = (
  crossings: Crossing[],
  timeRange: TimeRange,
  timelineMonths: TimelineMonth[],
  currentMonthIndex: number,
): Crossing[] => {
  if (timeRange === "timeline" && timelineMonths.length > 0) {
    const month = timelineMonths[currentMonthIndex];
    return getCrossingsAtMonth(crossings, month);
  }
  return crossings;
};

/* -------------------------------------------------------------------------- */
/* 原有导出函数（保持对外签名不变，内部改用 helpers）                          */
/* -------------------------------------------------------------------------- */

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
    const districtCrossings = filterByDistrict(crossings, district.id);
    const completed = countByStatus(districtCrossings, "completed");
    const inProgress = countByStatus(districtCrossings, "inProgress");
    const pending = countByStatus(districtCrossings, "pending");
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
  const totalCrossings = sumBy(districts, (d) => d.totalCrossings);
  const completedCrossings = countByStatus(crossings, "completed");
  const inProgressCrossings = countByStatus(crossings, "inProgress");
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
  const completed = filterCompleted(crossings);
  const totalArea = sumBy(completed, (c) => c.area);

  return materials
    .map((material) => {
      const materialCrossings = filterByMaterial(completed, material.id);
      const count = materialCrossings.length;
      const area = sumBy(materialCrossings, (c) => c.area);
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
  const completed = filterCompletedWithDate(crossings);

  if (
    timeRange === "timeline" &&
    timelineMonths &&
    currentMonthIndex !== undefined
  ) {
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
      const districtCompleted = filterCompletedByDistrict(
        crossings,
        district.id,
      );
      const before = sumBy(districtCompleted, (c) => c.complaintsBefore);
      const after = sumBy(districtCompleted, (c) => c.complaintsAfter);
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
  const completed = filterCompletedWithDate(crossings)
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
  const materialMap = new Map(materials.map((m) => [m.id, m.name]));
  return filterByDistrict(crossings, districtId).map((c) => ({
    ...c,
    materialName: materialMap.get(c.material) || "未知",
  }));
};

export const computeMaterialDrillDown = (
  materialId: string,
  crossings: Crossing[],
  districts: District[],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  materials: Material[],
): MaterialDrillDownItem[] => {
  const districtMap = new Map(districts.map((d) => [d.id, d.name]));

  return filterCompletedByMaterial(crossings, materialId)
    .filter((c) => c.completedAt)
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
