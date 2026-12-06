export interface ProvMeta {
  short: string;
  en: string;
  type: string;
  cap: string;
  capLon: number;
  capLat: number;
  area: number; // 万 km²
  pop: number; // 万人
  desc: string;
  region: string;
  /** label anchor override [lon, lat] */
  label?: [number, number];
  /** callout label target (leader line) */
  callout?: [number, number];
}

export const PROV: Record<string, ProvMeta> = {
  "110000": { short: "北京", en: "Beijing", type: "直辖市", cap: "北京", capLon: 116.4, capLat: 39.9, area: 1.64, pop: 2186, region: "华北", desc: "燕山与太行山交汇的华北平原北缘,三面环山、一面向海。", callout: [117.9, 41.2] },
  "120000": { short: "天津", en: "Tianjin", type: "直辖市", cap: "天津", capLon: 117.2, capLat: 39.13, area: 1.19, pop: 1364, region: "华北", desc: "海河五大支流汇流入渤海,九河下梢,海岸线平直。", callout: [119.2, 38.6] },
  "130000": { short: "河北", en: "Hebei", type: "省", cap: "石家庄", capLon: 114.51, capLat: 38.04, area: 18.9, pop: 7393, region: "华北", desc: "坝上高原、燕山太行与华北平原相接,环抱京津。", label: [115.3, 38.9] },
  "140000": { short: "山西", en: "Shanxi", type: "省", cap: "太原", capLon: 112.55, capLat: 37.87, area: 15.7, pop: 3466, region: "华北", desc: "黄土高原东缘,表里山河,太行、吕梁夹汾河谷地。" },
  "150000": { short: "内蒙古", en: "Inner Mongolia", type: "自治区", cap: "呼和浩特", capLon: 111.67, capLat: 40.82, area: 118.3, pop: 2396, region: "华北", desc: "东西绵延2400余公里,大兴安岭、阴山、草原与沙漠依次展开。", label: [113.5, 43.2] },
  "210000": { short: "辽宁", en: "Liaoning", type: "省", cap: "沈阳", capLon: 123.43, capLat: 41.8, area: 14.8, pop: 4182, region: "东北", desc: "辽河平原居中,东有千山、西有医巫闾山,南临渤海黄海。" },
  "220000": { short: "吉林", en: "Jilin", type: "省", cap: "长春", capLon: 125.32, capLat: 43.82, area: 18.7, pop: 2339, region: "东北", desc: "长白山天池是三江之源,松辽平原沃野千里。" },
  "230000": { short: "黑龙江", en: "Heilongjiang", type: "省", cap: "哈尔滨", capLon: 126.64, capLat: 45.76, area: 47.3, pop: 3062, region: "东北", desc: "中国最北端,大小兴安岭环抱松嫩平原与三江平原。" },
  "310000": { short: "上海", en: "Shanghai", type: "直辖市", cap: "上海", capLon: 121.47, capLat: 31.23, area: 0.63, pop: 2487, region: "华东", desc: "长江入海口的冲积平原,平均海拔仅数米。", callout: [123.6, 31.6] },
  "320000": { short: "江苏", en: "Jiangsu", type: "省", cap: "南京", capLon: 118.77, capLat: 32.06, area: 10.3, pop: 8526, region: "华东", desc: "平原占比超七成,长江、淮河、运河与太湖水网纵横。" },
  "330000": { short: "浙江", en: "Zhejiang", type: "省", cap: "杭州", capLon: 120.15, capLat: 30.27, area: 10.5, pop: 6627, region: "华东", desc: "七山一水两分田,钱塘江入海,东部岛屿星罗棋布。", label: [119.9, 29.1] },
  "340000": { short: "安徽", en: "Anhui", type: "省", cap: "合肥", capLon: 117.28, capLat: 31.86, area: 14.0, pop: 6121, region: "华东", desc: "长江、淮河横贯,南有黄山皖南山地,北为淮北平原。" },
  "350000": { short: "福建", en: "Fujian", type: "省", cap: "福州", capLon: 119.3, capLat: 26.08, area: 12.4, pop: 4183, region: "华东", desc: "八山一水一分田,武夷山脉为屏,海岸线曲折绵长。" },
  "360000": { short: "江西", en: "Jiangxi", type: "省", cap: "南昌", capLon: 115.89, capLat: 28.68, area: 16.7, pop: 4515, region: "华东", desc: "三面环山、中部丘陵,赣江汇入鄱阳湖。", label: [115.6, 27.4] },
  "370000": { short: "山东", en: "Shandong", type: "省", cap: "济南", capLon: 117.0, capLat: 36.68, area: 15.8, pop: 10162, region: "华东", desc: "半岛伸入黄海渤海,中部泰山隆起,黄河由此入海。" },
  "410000": { short: "河南", en: "Henan", type: "省", cap: "郑州", capLon: 113.67, capLat: 34.76, area: 16.7, pop: 9815, region: "华中", desc: "黄河中下游分界处,中原腹地,豫西山地接黄淮平原。", label: [113.6, 33.9] },
  "420000": { short: "湖北", en: "Hubei", type: "省", cap: "武汉", capLon: 114.3, capLat: 30.58, area: 18.6, pop: 5838, region: "华中", desc: "千湖之省,长江汉江交汇,西有神农架与三峡。", label: [112.3, 31.1] },
  "430000": { short: "湖南", en: "Hunan", type: "省", cap: "长沙", capLon: 112.98, capLat: 28.19, area: 21.2, pop: 6568, region: "华中", desc: "洞庭湖以南,湘资沅澧四水汇聚,三面环山向北开口。", label: [111.7, 27.4] },
  "440000": { short: "广东", en: "Guangdong", type: "省", cap: "广州", capLon: 113.28, capLat: 23.13, area: 18.0, pop: 12706, region: "华南", desc: "珠江三角洲冲积平原,海岸线绵长,南岭横亘于北。", label: [113.6, 24.0] },
  "450000": { short: "广西", en: "Guangxi", type: "自治区", cap: "南宁", capLon: 108.32, capLat: 22.82, area: 23.7, pop: 5027, region: "华南", desc: "喀斯特峰林闻名,西江水系贯穿,面向北部湾。", label: [108.8, 23.9] },
  "460000": { short: "海南", en: "Hainan", type: "省", cap: "海口", capLon: 110.33, capLat: 20.03, area: 3.54, pop: 1043, region: "华南", desc: "中国第二大岛,五指山居中,辖管南海诸岛。", label: [109.8, 19.1] },
  "500000": { short: "重庆", en: "Chongqing", type: "直辖市", cap: "重庆", capLon: 106.5, capLat: 29.53, area: 8.24, pop: 3191, region: "西南", desc: "山城江城,长江嘉陵江交汇,东部三峡奇险。" },
  "510000": { short: "四川", en: "Sichuan", type: "省", cap: "成都", capLon: 104.07, capLat: 30.66, area: 48.6, pop: 8368, region: "西南", desc: "西高东低:西部横断山脉与高原,东部成都平原与四川盆地。", label: [102.6, 30.7] },
  "520000": { short: "贵州", en: "Guizhou", type: "省", cap: "贵阳", capLon: 106.71, capLat: 26.58, area: 17.6, pop: 3865, region: "西南", desc: "喀斯特高原山地,乌江赤水河切割,地无三里平。" },
  "530000": { short: "云南", en: "Yunnan", type: "省", cap: "昆明", capLon: 102.71, capLat: 25.04, area: 39.4, pop: 4673, region: "西南", desc: "高山峡谷并行,金沙江、澜沧江、怒江三江并流。", label: [101.2, 24.9] },
  "540000": { short: "西藏", en: "Tibet", type: "自治区", cap: "拉萨", capLon: 91.13, capLat: 29.66, area: 122.8, pop: 365, region: "西南", desc: "世界屋脊,平均海拔4000米以上,珠峰与雅鲁藏布江所在。", label: [88.4, 31.7] },
  "610000": { short: "陕西", en: "Shaanxi", type: "省", cap: "西安", capLon: 108.95, capLat: 34.26, area: 20.6, pop: 3952, region: "西北", desc: "秦岭为界,北为黄土高原,中为关中平原,南是汉江谷地。", label: [109.3, 35.8] },
  "620000": { short: "甘肃", en: "Gansu", type: "省", cap: "兰州", capLon: 103.82, capLat: 36.06, area: 42.6, pop: 2465, region: "西北", desc: "狭长的河西走廊,连接黄土、青藏与蒙新三大高原。", label: [100.2, 38.9] },
  "630000": { short: "青海", en: "Qinghai", type: "省", cap: "西宁", capLon: 101.78, capLat: 36.62, area: 72.2, pop: 594, region: "西北", desc: "三江之源,青海湖居东北,柴达木盆地被群山环抱。", label: [96.2, 35.4] },
  "640000": { short: "宁夏", en: "Ningxia", type: "自治区", cap: "银川", capLon: 106.28, capLat: 38.47, area: 6.64, pop: 729, region: "西北", desc: "黄河穿境的塞上江南,贺兰山为屏,银川平原沃野。", label: [106.0, 37.2] },
  "650000": { short: "新疆", en: "Xinjiang", type: "自治区", cap: "乌鲁木齐", capLon: 87.62, capLat: 43.79, area: 166.0, pop: 2598, region: "西北", desc: "三山夹两盆:阿尔泰、天山、昆仑夹准噶尔与塔里木盆地。", label: [85.0, 41.6] },
  "710000": { short: "台湾", en: "Taiwan", type: "省", cap: "台北", capLon: 121.51, capLat: 25.04, area: 3.6, pop: 2340, region: "东南", desc: "中国第一大岛,中央山脉纵贯,玉山为东亚第一高峰。", label: [120.95, 23.8] },
  "810000": { short: "香港", en: "Hong Kong", type: "特别行政区", cap: "香港", capLon: 114.17, capLat: 22.32, area: 0.11, pop: 750, region: "华南", desc: "珠江口东岸,维多利亚港为天然深水良港。", callout: [115.7, 20.9] },
  "820000": { short: "澳门", en: "Macao", type: "特别行政区", cap: "澳门", capLon: 113.55, capLat: 22.2, area: 0.003, pop: 68, region: "华南", desc: "珠江口西岸,由澳门半岛与离岛组成。", callout: [112.4, 20.9] },
};

export interface Peak { n: string; lon: number; lat: number; h: number; major?: boolean }
export const PEAKS: Peak[] = [
  { n: "珠穆朗玛峰", lon: 86.925, lat: 27.988, h: 8849, major: true },
  { n: "乔戈里峰", lon: 76.514, lat: 35.881, h: 8611, major: true },
  { n: "希夏邦马峰", lon: 85.78, lat: 28.35, h: 8027 },
  { n: "南迦巴瓦峰", lon: 95.057, lat: 29.631, h: 7782, major: true },
  { n: "贡嘎山", lon: 101.879, lat: 29.596, h: 7556, major: true },
  { n: "慕士塔格峰", lon: 75.115, lat: 38.278, h: 7546 },
  { n: "托木尔峰", lon: 80.12, lat: 41.88, h: 7435 },
  { n: "念青唐古拉峰", lon: 90.6, lat: 30.38, h: 7162 },
  { n: "木孜塔格峰", lon: 87.4, lat: 36.42, h: 6973 },
  { n: "梅里雪山", lon: 98.67, lat: 28.43, h: 6740 },
  { n: "冈仁波齐", lon: 81.31, lat: 31.07, h: 6656 },
  { n: "阿尼玛卿山", lon: 99.43, lat: 34.95, h: 6282 },
  { n: "玉珠峰", lon: 94.2, lat: 35.62, h: 6178 },
  { n: "玉龙雪山", lon: 100.18, lat: 27.1, h: 5596 },
  { n: "博格达峰", lon: 88.31, lat: 43.78, h: 5445, major: true },
  { n: "玉山", lon: 120.96, lat: 23.47, h: 3952, major: true },
  { n: "太白山", lon: 107.77, lat: 34.0, h: 3767 },
  { n: "峨眉山", lon: 103.33, lat: 29.52, h: 3099 },
  { n: "神农架", lon: 110.3, lat: 31.45, h: 3106 },
  { n: "长白山", lon: 128.07, lat: 42.0, h: 2744 },
  { n: "华山", lon: 110.08, lat: 34.48, h: 2155 },
  { n: "黄岗山", lon: 117.95, lat: 27.85, h: 2158 },
  { n: "五指山", lon: 109.69, lat: 18.84, h: 1867 },
  { n: "黄山", lon: 118.17, lat: 30.13, h: 1864 },
  { n: "泰山", lon: 117.1, lat: 36.27, h: 1545 },
];

export interface Range { n: string; lon: number; lat: number; major?: boolean }
export const RANGES: Range[] = [
  { n: "喜马拉雅山脉", lon: 84.2, lat: 28.55, major: true },
  { n: "喀喇昆仑山", lon: 77.6, lat: 35.5 },
  { n: "昆仑山脉", lon: 86.5, lat: 36.3, major: true },
  { n: "天山", lon: 84.0, lat: 42.5, major: true },
  { n: "阿尔泰山", lon: 89.5, lat: 47.8, major: true },
  { n: "祁连山", lon: 98.5, lat: 38.4, major: true },
  { n: "阿尔金山", lon: 90.0, lat: 38.4 },
  { n: "巴颜喀拉山", lon: 97.6, lat: 34.0 },
  { n: "唐古拉山", lon: 91.6, lat: 33.2 },
  { n: "冈底斯山", lon: 83.0, lat: 31.1 },
  { n: "念青唐古拉山", lon: 92.5, lat: 30.8 },
  { n: "横断山脉", lon: 99.2, lat: 29.2, major: true },
  { n: "秦岭", lon: 107.8, lat: 33.7, major: true },
  { n: "大巴山", lon: 108.5, lat: 32.0 },
  { n: "太行山", lon: 113.7, lat: 37.0, major: true },
  { n: "吕梁山", lon: 111.0, lat: 37.6 },
  { n: "阴山", lon: 109.5, lat: 41.4 },
  { n: "贺兰山", lon: 105.9, lat: 38.8 },
  { n: "燕山", lon: 118.3, lat: 40.4 },
  { n: "大兴安岭", lon: 123.2, lat: 50.2, major: true },
  { n: "小兴安岭", lon: 128.6, lat: 48.6 },
  { n: "长白山脉", lon: 128.8, lat: 43.2 },
  { n: "大别山", lon: 115.8, lat: 31.2 },
  { n: "武夷山脉", lon: 117.1, lat: 26.8 },
  { n: "南岭", lon: 112.5, lat: 25.4, major: true },
  { n: "雪峰山", lon: 110.4, lat: 27.3 },
  { n: "乌蒙山", lon: 104.3, lat: 27.0 },
  { n: "台湾山脉", lon: 121.3, lat: 24.4 },
];

export const SEAS: { n: string; lon: number; lat: number; size: number }[] = [
  { n: "渤海", lon: 120.3, lat: 39.2, size: 1 },
  { n: "黄海", lon: 123.3, lat: 35.6, size: 1.35 },
  { n: "东海", lon: 125.8, lat: 29.0, size: 1.5 },
  { n: "南海", lon: 114.8, lat: 15.6, size: 1.9 },
  { n: "台湾海峡", lon: 119.6, lat: 24.2, size: 0.8 },
  { n: "北部湾", lon: 107.8, lat: 19.6, size: 0.8 },
  { n: "太平洋", lon: 133.5, lat: 26.5, size: 1.6 },
  { n: "孟加拉湾", lon: 87.0, lat: 12.0, size: 1.2 },
  { n: "琼州海峡", lon: 110.1, lat: 20.3, size: 0.55 },
];

export const ISLANDS: { n: string; lon: number; lat: number }[] = [
  { n: "东沙群岛", lon: 116.7, lat: 20.7 },
  { n: "西沙群岛", lon: 112.3, lat: 16.5 },
  { n: "中沙群岛", lon: 114.0, lat: 15.7 },
  { n: "南沙群岛", lon: 114.2, lat: 9.8 },
  { n: "曾母暗沙", lon: 112.3, lat: 3.9 },
  { n: "钓鱼岛", lon: 123.47, lat: 25.74 },
];

export const MAJOR_RIVERS = new Set(["长江", "黄河", "黑龙江", "西江", "雅鲁藏布江", "澜沧江", "怒江", "塔里木河", "松花江"]);
export const MAJOR_LAKES = new Set(["青海湖", "鄱阳湖", "洞庭湖", "太湖", "纳木错", "色林错", "博斯腾湖", "呼伦湖"]);

export interface Spot { n: string; sub: string; lon: number; lat: number; dist: number; icon: string }
export const SPOTS: Spot[] = [
  { n: "珠穆朗玛峰", sub: "8849 m · 世界之巅", lon: 86.93, lat: 28.0, dist: 8, icon: "▲" },
  { n: "青藏高原", sub: "平均海拔 4000 m+", lon: 90.5, lat: 33.5, dist: 40, icon: "◭" },
  { n: "雅鲁藏布大峡谷", sub: "世界最深大峡谷", lon: 95.0, lat: 29.7, dist: 7, icon: "≋" },
  { n: "塔里木盆地", sub: "塔克拉玛干沙漠", lon: 83.5, lat: 39.0, dist: 24, icon: "◌" },
  { n: "青海湖", sub: "中国最大湖泊", lon: 100.2, lat: 36.9, dist: 6, icon: "◍" },
  { n: "长江三峡", sub: "重庆 → 宜昌", lon: 109.8, lat: 30.9, dist: 7, icon: "≈" },
  { n: "黄河河套", sub: "几字弯", lon: 109.0, lat: 38.5, dist: 16, icon: "≈" },
  { n: "秦岭", sub: "南北地理分界线", lon: 108.0, lat: 33.7, dist: 11, icon: "▲" },
  { n: "鄱阳湖", sub: "最大淡水湖", lon: 116.3, lat: 29.1, dist: 6, icon: "◍" },
  { n: "渤海湾", sub: "内海 · 黄河入海", lon: 118.8, lat: 38.4, dist: 14, icon: "◠" },
  { n: "珠江三角洲", sub: "粤港澳大湾区", lon: 113.5, lat: 22.8, dist: 6, icon: "✦" },
  { n: "南海诸岛", sub: "东沙·西沙·中沙·南沙", lon: 113.5, lat: 11.0, dist: 55, icon: "✧" },
];
