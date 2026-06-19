import type { District, Crossing, Material, TimelineMonth } from "@/types";

const DISTRICT_NAMES = [
  "西湖区",
  "上城区",
  "拱墅区",
  "滨江区",
  "萧山区",
  "余杭区",
  "临平区",
  "钱塘区",
  "富阳区",
  "临安区",
];

const CROSSING_NAMES = [
  "环城北路与莫干山路交叉口",
  "延安路与庆春路交叉口",
  "文三路与教工路交叉口",
  "天目山路与玉古路交叉口",
  "解放路与中河路交叉口",
  "体育场路与建国路交叉口",
  "凤起路与新华路交叉口",
  "庆春东路与秋涛路交叉口",
  "之江路与飞云江路交叉口",
  "曙光路与保俶路交叉口",
  "湖墅南路与文晖路交叉口",
  "潮王路与上塘路交叉口",
  "江南大道与伟业路交叉口",
  "滨安路与风情大道交叉口",
  "金城路与市心路交叉口",
  "人民路与育才路交叉口",
  "文一西路与古墩路交叉口",
  "余杭塘路与莫干山路交叉口",
  "迎宾路与世纪大道交叉口",
  "金沙大道与海达南路交叉口",
  "下沙路与一号大街交叉口",
  "江东大道与青六路交叉口",
  "桂花路与花坞路交叉口",
  "天河路与北山街交叉口",
  "钱王街与江桥路交叉口",
  "衣锦街与天目路交叉口",
  "平海路与浣纱路交叉口",
  "德胜路与绍兴路交叉口",
  "古翠路与高技街交叉口",
  "紫荆花路与文二西路交叉口",
];

const MATERIAL_DATA: Material[] = [
  { id: "m1", name: "双组份改性环氧树脂", color: "#FF8C42" },
  { id: "m2", name: "热熔型防滑标线漆", color: "#FFD166" },
  { id: "m3", name: "MMA甲基丙烯酸树脂", color: "#06D6A0" },
  { id: "m4", name: "陶瓷颗粒防滑路面", color: "#EF476F" },
  { id: "m5", name: "彩色沥青防滑层", color: "#4ECDC4" },
];

const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomFloat = (
  min: number,
  max: number,
  decimals: number = 1,
): number => {
  const factor = Math.pow(10, decimals);
  return Math.floor((Math.random() * (max - min) + min) * factor) / factor;
};

const randomFromArray = <T>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

export const generateTimelineMonths = (): TimelineMonth[] => {
  const months: TimelineMonth[] = [];
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 17, 1);
  for (let i = 0; i < 18; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const key = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}`;
    months.push({
      key,
      label: `${d.getFullYear()}.${(d.getMonth() + 1).toString().padStart(2, "0")}`,
      year: d.getFullYear(),
      month: d.getMonth() + 1,
    });
  }
  return months;
};

const randomDateInRange = (
  startYear: number,
  startMonth: number,
  endYear: number,
  endMonth: number,
): Date => {
  const start = new Date(startYear, startMonth - 1, 1);
  const end = new Date(endYear, endMonth - 1, 28);
  const diff = end.getTime() - start.getTime();
  const offset = Math.floor(Math.random() * diff);
  return new Date(start.getTime() + offset);
};

export const generateDistricts = (): District[] => {
  return DISTRICT_NAMES.map((name, index) => ({
    id: `d${index + 1}`,
    name,
    totalCrossings: randomInt(35, 80),
  }));
};

export const generateCrossings = (
  districts: District[],
  timelineMonths: TimelineMonth[],
): Crossing[] => {
  const crossings: Crossing[] = [];
  let crossingIndex = 0;
  const firstMonth = timelineMonths[0];
  const lastMonth = timelineMonths[timelineMonths.length - 1];

  districts.forEach((district) => {
    const total = district.totalCrossings;
    const completedCount = Math.floor(total * randomFloat(0.5, 0.9));
    const inProgressCount = Math.floor(total * randomFloat(0.05, 0.15));
    const pendingCount = total - completedCount - inProgressCount;

    for (let i = 0; i < completedCount; i++) {
      crossings.push({
        id: `c${++crossingIndex}`,
        districtId: district.id,
        name: randomFromArray(CROSSING_NAMES),
        status: "completed",
        material: randomFromArray(MATERIAL_DATA).id,
        area: randomFloat(15, 80),
        completedAt: randomDateInRange(
          firstMonth.year,
          firstMonth.month,
          lastMonth.year,
          lastMonth.month,
        ).toISOString(),
        complaintsBefore: randomInt(2, 15),
        complaintsAfter: randomInt(0, 3),
      });
    }

    for (let i = 0; i < inProgressCount; i++) {
      crossings.push({
        id: `c${++crossingIndex}`,
        districtId: district.id,
        name: randomFromArray(CROSSING_NAMES),
        status: "inProgress",
        material: randomFromArray(MATERIAL_DATA).id,
        area: randomFloat(15, 80),
        completedAt: "",
        complaintsBefore: randomInt(2, 15),
        complaintsAfter: 0,
      });
    }

    for (let i = 0; i < pendingCount; i++) {
      crossings.push({
        id: `c${++crossingIndex}`,
        districtId: district.id,
        name: randomFromArray(CROSSING_NAMES),
        status: "pending",
        material: randomFromArray(MATERIAL_DATA).id,
        area: randomFloat(15, 80),
        completedAt: "",
        complaintsBefore: randomInt(2, 15),
        complaintsAfter: 0,
      });
    }
  });

  return crossings;
};

export const getMaterials = (): Material[] => MATERIAL_DATA;

export const generateMockData = () => {
  const timelineMonths = generateTimelineMonths();
  const districts = generateDistricts();
  const crossings = generateCrossings(districts, timelineMonths);
  const materials = getMaterials();
  return { districts, crossings, materials, timelineMonths };
};
