import type { District, Crossing, Material } from '@/types';

const DISTRICT_NAMES = [
  '西湖区', '上城区', '拱墅区', '滨江区', '萧山区',
  '余杭区', '临平区', '钱塘区', '富阳区', '临安区',
];

const CROSSING_NAMES = [
  '环城北路与莫干山路交叉口',
  '延安路与庆春路交叉口',
  '文三路与教工路交叉口',
  '天目山路与玉古路交叉口',
  '解放路与中河路交叉口',
  '体育场路与建国路交叉口',
  '凤起路与新华路交叉口',
  '庆春东路与秋涛路交叉口',
  '之江路与飞云江路交叉口',
  '曙光路与保俶路交叉口',
  '湖墅南路与文晖路交叉口',
  '潮王路与上塘路交叉口',
  '江南大道与伟业路交叉口',
  '滨安路与风情大道交叉口',
  '金城路与市心路交叉口',
  '人民路与育才路交叉口',
  '文一西路与古墩路交叉口',
  '余杭塘路与莫干山路交叉口',
  '迎宾路与世纪大道交叉口',
  '金沙大道与海达南路交叉口',
  '下沙路与一号大街交叉口',
  '江东大道与青六路交叉口',
  '桂花路与花坞路交叉口',
  '天河路与北山街交叉口',
  '钱王街与江桥路交叉口',
  '衣锦街与天目路交叉口',
  '平海路与浣纱路交叉口',
  '德胜路与绍兴路交叉口',
  '古翠路与高技街交叉口',
  '紫荆花路与文二西路交叉口',
];

const MATERIAL_DATA: Material[] = [
  { id: 'm1', name: '双组份改性环氧树脂', color: '#FF8C42' },
  { id: 'm2', name: '热熔型防滑标线漆', color: '#FFD166' },
  { id: 'm3', name: 'MMA甲基丙烯酸树脂', color: '#06D6A0' },
  { id: 'm4', name: '陶瓷颗粒防滑路面', color: '#EF476F' },
  { id: 'm5', name: '彩色沥青防滑层', color: '#4ECDC4' },
];

const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomFloat = (min: number, max: number, decimals: number = 1): number => {
  const factor = Math.pow(10, decimals);
  return Math.floor((Math.random() * (max - min) + min) * factor) / factor;
};

const randomFromArray = <T>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

const randomDate = (monthsBack: number = 6): Date => {
  const now = new Date();
  const days = randomInt(1, monthsBack * 30);
  const hours = randomInt(0, 23);
  const minutes = randomInt(0, 59);
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

export const generateDistricts = (): District[] => {
  return DISTRICT_NAMES.map((name, index) => ({
    id: `d${index + 1}`,
    name,
    totalCrossings: randomInt(35, 80),
  }));
};

export const generateCrossings = (districts: District[]): Crossing[] => {
  const crossings: Crossing[] = [];
  let crossingIndex = 0;

  districts.forEach((district) => {
    const completedCount = Math.floor(district.totalCrossings * randomFloat(0.4, 0.85));
    const inProgressCount = Math.floor(district.totalCrossings * randomFloat(0.05, 0.2));
    const pendingCount = district.totalCrossings - completedCount - inProgressCount;

    for (let i = 0; i < completedCount; i++) {
      crossings.push({
        id: `c${++crossingIndex}`,
        districtId: district.id,
        name: randomFromArray(CROSSING_NAMES),
        status: 'completed',
        material: randomFromArray(MATERIAL_DATA).id,
        area: randomFloat(15, 80),
        completedAt: randomDate(6).toISOString(),
        complaintsBefore: randomInt(2, 15),
        complaintsAfter: randomInt(0, 3),
      });
    }

    for (let i = 0; i < inProgressCount; i++) {
      crossings.push({
        id: `c${++crossingIndex}`,
        districtId: district.id,
        name: randomFromArray(CROSSING_NAMES),
        status: 'inProgress',
        material: randomFromArray(MATERIAL_DATA).id,
        area: randomFloat(15, 80),
        completedAt: '',
        complaintsBefore: randomInt(2, 15),
        complaintsAfter: 0,
      });
    }

    for (let i = 0; i < pendingCount; i++) {
      crossings.push({
        id: `c${++crossingIndex}`,
        districtId: district.id,
        name: randomFromArray(CROSSING_NAMES),
        status: 'pending',
        material: randomFromArray(MATERIAL_DATA).id,
        area: randomFloat(15, 80),
        completedAt: '',
        complaintsBefore: randomInt(2, 15),
        complaintsAfter: 0,
      });
    }
  });

  return crossings;
};

export const getMaterials = (): Material[] => MATERIAL_DATA;

export const generateMockData = () => {
  const districts = generateDistricts();
  const crossings = generateCrossings(districts);
  const materials = getMaterials();
  return { districts, crossings, materials };
};
