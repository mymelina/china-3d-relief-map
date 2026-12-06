export interface ProvinceMeta {
  adcode: number;
  name: string;
  shortName: string;
  abbr: string;
  capital: {
    name: string;
    coord: [number, number];
    elevation: number;
  };
  step: 1 | 2 | 3;
  avgElevation: number;
  highestPeak: {
    name: string;
    elevation: number;
  };
  region: '华北' | '东北' | '华东' | '华中' | '华南' | '西南' | '西北' | '港澳台';
  landform: string;
  hydrology: string;
  climate: string;
  areaKm2: string;
  famousGeoSpots: string[];
}

export interface MountainRangeData {
  id: string;
  name: string;
  enName: string;
  category: '一二级阶梯界山' | '二三级阶梯界山' | '世界屋脊极高山' | '西北天山阿尔泰' | '重要地理分界山脉' | '东南与海岛名山';
  points: [number, number][];
  peakName: string;
  peakElevation: number;
  peakCoord: [number, number];
  width: number;
  orientation: string;
  description: string;
}

export interface RiverSystemData {
  id: string;
  name: string;
  enName: string;
  lengthKm: number;
  basinAreaKm2: string;
  source: string;
  estuary: string;
  color: string;
  glowColor: string;
  width: number;
  points: [number, number][];
  description: string;
}

export interface LakeAndSeaData {
  id: string;
  name: string;
  enName: string;
  kind: 'lake' | 'sea' | 'strait';
  subType: string;
  coord: [number, number];
  radiusX: number;
  radiusY: number;
  rotation: number;
  areaOrDepth: string;
  elevationOrDepthM: number;
  description: string;
}

export interface GeoDividingLine {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  points: [number, number][];
  description: string;
}

export interface CrossSectionPreset {
  id: string;
  name: string;
  subtitle: string;
  startLabel: string;
  endLabel: string;
  points: [number, number][];
  description: string;
}

export interface DroneTourPreset {
  id: string;
  name: string;
  subtitle: string;
  durationSec: number;
  waypoints: {
    coord: [number, number];
    title: string;
    caption: string;
    altitude: number;
  }[];
}

export const PROVINCE_META_MAP: Record<number, ProvinceMeta> = {
  110000: {
    adcode: 110000,
    name: '北京市',
    shortName: '北京',
    abbr: '京',
    capital: { name: '北京', coord: [116.4053, 39.9050], elevation: 43 },
    step: 3,
    avgElevation: 180,
    highestPeak: { name: '东灵山', elevation: 2303 },
    region: '华北',
    landform: '西北高、东南低，太行山与燕山交汇形成“北京湾”半圆形山前平原',
    hydrology: '永定河、潮白河、北运河、拒马河、密云水库',
    climate: '暖温带半湿润大陆性季风气候',
    areaKm2: '1.64万 km²',
    famousGeoSpots: ['燕山山脉', '太行山东麓', '永定河峡谷', '密云水库']
  },
  120000: {
    adcode: 120000,
    name: '天津市',
    shortName: '天津',
    abbr: '津',
    capital: { name: '天津', coord: [117.1902, 39.1256], elevation: 5 },
    step: 3,
    avgElevation: 35,
    highestPeak: { name: '九山顶', elevation: 1078 },
    region: '华北',
    landform: '华北平原东北部冲积平原与滨海湿地，北部燕山南麓山地',
    hydrology: '海河干流、永定新河、滦河入津水系、渤海湾',
    climate: '暖温带半湿润季风气候',
    areaKm2: '1.19万 km²',
    famousGeoSpots: ['海河入海口', '盘山风景名胜', '渤海湾海岸', '七里海湿地']
  },
  130000: {
    adcode: 130000,
    name: '河北省',
    shortName: '河北',
    abbr: '冀',
    capital: { name: '石家庄', coord: [114.5025, 38.0455], elevation: 81 },
    step: 3,
    avgElevation: 480,
    highestPeak: { name: '小五台山', elevation: 2882 },
    region: '华北',
    landform: '兼备高原（坝上）、山地（太行与燕山）、丘陵、盆地、平原与海滨的完整地貌缩影',
    hydrology: '海河水系、滦河、白洋淀、衡水湖、渤海湾',
    climate: '温带大陆性季风气候',
    areaKm2: '18.88万 km²',
    famousGeoSpots: ['太行山东麓大峡谷', '坝上草原高原', '华北明珠白洋淀', '燕山主峰雾灵山']
  },
  140000: {
    adcode: 140000,
    name: '山西省',
    shortName: '山西',
    abbr: '晋',
    capital: { name: '太原', coord: [112.5492, 37.8570], elevation: 800 },
    step: 2,
    avgElevation: 1280,
    highestPeak: { name: '五台山叶斗峰', elevation: 3061 },
    region: '华北',
    landform: '“表里山河”黄土高原东翼，东依太行、西临吕梁，中部串珠状断陷盆地',
    hydrology: '黄河晋陕大峡谷、汾河、桑干河、滹沱河、运城盐湖',
    climate: '温带大陆性季风气候',
    areaKm2: '15.67万 km²',
    famousGeoSpots: ['五台山华北屋脊', '黄河壶口瀑布', '北岳恒山', '太行山王莽岭']
  },
  150000: {
    adcode: 150000,
    name: '内蒙古自治区',
    shortName: '内蒙古',
    abbr: '蒙',
    capital: { name: '呼和浩特', coord: [111.6708, 40.8183], elevation: 1050 },
    step: 2,
    avgElevation: 1150,
    highestPeak: { name: '贺兰山主峰敖包疙瘩', elevation: 3556 },
    region: '华北',
    landform: '横跨东北、华北、西北的辽阔高原，大兴安岭森林、呼伦贝尔与锡林郭勒草原、阴山及巴丹吉林沙漠',
    hydrology: '黄河“几”字弯河套水系、额尔古纳河、嫩江、西辽河、呼伦湖、乌梁素海',
    climate: '温带大陆性季风至干旱气候梯度带',
    areaKm2: '118.3万 km²',
    famousGeoSpots: ['呼伦贝尔大草原', '大兴安岭林海', '阴山山脉', '巴丹吉林沙漠必鲁图峰']
  },
  210000: {
    adcode: 210000,
    name: '辽宁省',
    shortName: '辽宁',
    abbr: '辽',
    capital: { name: '沈阳', coord: [123.4291, 41.7968], elevation: 50 },
    step: 3,
    avgElevation: 240,
    highestPeak: { name: '岗山', elevation: 1373 },
    region: '东北',
    landform: '“六山一水三分田”，东西两侧山地丘陵（千山、努鲁儿虎山），中部辽河平原，南伸辽东半岛',
    hydrology: '辽河、浑河、鸭绿江、大凌河、渤海与北黄海',
    climate: '温带季风气候',
    areaKm2: '14.86万 km²',
    famousGeoSpots: ['千山山脉', '盘锦辽河口红海滩', '辽东半岛老铁山水道', '鸭绿江口湿地']
  },
  220000: {
    adcode: 220000,
    name: '吉林省',
    shortName: '吉林',
    abbr: '吉',
    capital: { name: '长春', coord: [125.3245, 43.8868], elevation: 237 },
    step: 3,
    avgElevation: 420,
    highestPeak: { name: '长白山白云峰', elevation: 2691 },
    region: '东北',
    landform: '东南部高耸长白山火山地貌，中部松辽平原黑土地，西部科尔沁草甸湿地',
    hydrology: '松花江、图们江、鸭绿江、长白山天池、查干湖',
    climate: '温带大陆性季风气候',
    areaKm2: '18.74万 km²',
    famousGeoSpots: ['长白山天池火山口', '松花江雾凇走廊', '向海与莫莫格湿地', '查干湖内陆湖']
  },
  230000: {
    adcode: 230000,
    name: '黑龙江省',
    shortName: '黑龙江',
    abbr: '黑',
    capital: { name: '哈尔滨', coord: [126.6425, 45.7570], elevation: 128 },
    step: 3,
    avgElevation: 310,
    highestPeak: { name: '大秃顶子山', elevation: 1690 },
    region: '东北',
    landform: '“五山一水一草三分田”，大兴安岭、小兴安岭与张广才岭拱卫松嫩平原与三江平原',
    hydrology: '黑龙江、松花江、乌苏里江、嫩江、兴凯湖、镜泊湖、五大连池',
    climate: '寒温带与温带大陆性季风气候',
    areaKm2: '47.3万 km²',
    famousGeoSpots: ['五大连池火山群', '三江平原抚远黑瞎子岛', '镜泊湖火山堰塞湖', '漠河神州北极']
  },
  310000: {
    adcode: 310000,
    name: '上海市',
    shortName: '上海',
    abbr: '沪',
    capital: { name: '上海', coord: [121.4726, 31.2317], elevation: 4 },
    step: 3,
    avgElevation: 4,
    highestPeak: { name: '大金山岛', elevation: 103 },
    region: '华东',
    landform: '长江三角洲冲积平原前缘，河网密布，崇明岛为中国第三大岛及最大河口冲积岛',
    hydrology: '长江入海口、黄浦江、苏州河、淀山湖、东海与杭州湾',
    climate: '亚热带季风气候',
    areaKm2: '0.63万 km²',
    famousGeoSpots: ['长江入海口崇明东滩', '黄浦江吴淞口', '佘山火山岩残丘', '九段沙湿地']
  },
  320000: {
    adcode: 320000,
    name: '江苏省',
    shortName: '江苏',
    abbr: '苏',
    capital: { name: '南京', coord: [118.7674, 32.0415], elevation: 20 },
    step: 3,
    avgElevation: 18,
    highestPeak: { name: '云台山玉女峰', elevation: 625 },
    region: '华东',
    landform: '中国地势最平缓省份，平原与水面占比超85%，江淮平原、苏南太湖平原与徐淮低山丘陵',
    hydrology: '长江横贯东西、淮河、京杭大运河、太湖、洪泽湖、高邮湖、黄海辐射沙脊群',
    climate: '亚热带向暖温带过渡季风气候',
    areaKm2: '10.72万 km²',
    famousGeoSpots: ['太湖水网', '洪泽湖悬湖', '盐城黄海条子泥湿地', '南京钟山紫金山']
  },
  330000: {
    adcode: 330000,
    name: '浙江省',
    shortName: '浙江',
    abbr: '浙',
    capital: { name: '杭州', coord: [120.1536, 30.2875], elevation: 19 },
    step: 3,
    avgElevation: 360,
    highestPeak: { name: '龙泉山黄茅尖', elevation: 1929 },
    region: '华东',
    landform: '“七山一水两分田”，浙南仙霞岭、括苍山与浙北杭嘉湖平原、宁绍平原，东海岛屿最多省份',
    hydrology: '钱塘江（富春江-新安江）、瓯江、京杭大运河、杭州西湖、千岛湖、舟山群岛海域',
    climate: '亚热带季风气候',
    areaKm2: '10.55万 km²',
    famousGeoSpots: ['钱塘江大潮喇叭口', '舟山群岛与东极岛', '雁荡山流纹岩地貌', '江郎山丹霞']
  },
  340000: {
    adcode: 340000,
    name: '安徽省',
    shortName: '安徽',
    abbr: '皖',
    capital: { name: '合肥', coord: [117.2830, 31.8612], elevation: 30 },
    step: 3,
    avgElevation: 210,
    highestPeak: { name: '黄山莲花峰', elevation: 1864 },
    region: '华东',
    landform: '长江、淮河横贯全省，自然划分为淮北平原、江淮丘陵与皖南山区三大地理单元',
    hydrology: '长江（皖江段）、淮河、新安江、巢湖（五大淡水湖之一）',
    climate: '暖温带与亚热带过渡季风气候',
    areaKm2: '14.01万 km²',
    famousGeoSpots: ['黄山花岗岩峰林', '大别山天堂寨', '天柱山与九华山', '八百里巢湖']
  },
  350000: {
    adcode: 350000,
    name: '福建省',
    shortName: '福建',
    abbr: '闽',
    capital: { name: '福州', coord: [119.3062, 26.0753], elevation: 14 },
    step: 3,
    avgElevation: 520,
    highestPeak: { name: '武夷山黄岗山', elevation: 2158 },
    region: '华东',
    landform: '“八山一水一分田”，武夷山脉与戴云山脉平行斜贯，海岸线曲折深邃，隔台湾海峡望台湾',
    hydrology: '闽江、九龙江、汀江、晋江、台湾海峡',
    climate: '亚热带海洋性季风气候',
    areaKm2: '12.4万 km²',
    famousGeoSpots: ['武夷山丹霞与九曲溪', '泰宁大金湖丹霞', '平潭岛海蚀地貌', '太姥山晶洞花岗岩']
  },
  360000: {
    adcode: 360000,
    name: '江西省',
    shortName: '江西',
    abbr: '赣',
    capital: { name: '南昌', coord: [115.8922, 28.6765], elevation: 25 },
    step: 3,
    avgElevation: 310,
    highestPeak: { name: '武夷山黄岗山', elevation: 2158 },
    region: '华东',
    landform: '三面环山（幕阜山、武夷山、罗霄山）、北临长江，中部赣抚平原向鄱阳湖盆地汇聚成完整水系盆地',
    hydrology: '鄱阳湖（中国第一大淡水湖）、赣江、抚河、信江、饶河、修水',
    climate: '亚热带湿润季风气候',
    areaKm2: '16.69万 km²',
    famousGeoSpots: ['鄱阳湖浩渺水体', '庐山断块山奇观', '三清山花岗岩峰林', '龙虎山丹霞']
  },
  370000: {
    adcode: 370000,
    name: '山东省',
    shortName: '山东',
    abbr: '鲁',
    capital: { name: '济南', coord: [117.0009, 36.6758], elevation: 55 },
    step: 3,
    avgElevation: 140,
    highestPeak: { name: '泰山玉皇顶', elevation: 1545 },
    region: '华东',
    landform: '鲁中泰山、鲁山、沂蒙山隆起，鲁西北黄河三角洲冲积平原，鲁东胶东丘陵半岛伸入渤黄二海',
    hydrology: '黄河入海段、京杭大运河、小清河、微山湖（南四湖）、东平湖、渤海与黄海',
    climate: '暖温带季风气候',
    areaKm2: '15.79万 km²',
    famousGeoSpots: ['五岳独尊泰山', '东营黄河入海口三角洲', '青岛崂山海岸花岗岩', '济南七十二名泉']
  },
  410000: {
    adcode: 410000,
    name: '河南省',
    shortName: '河南',
    abbr: '豫',
    capital: { name: '郑州', coord: [113.6654, 34.7580], elevation: 110 },
    step: 3,
    avgElevation: 260,
    highestPeak: { name: '老鸦岔脑', elevation: 2414 },
    region: '华中',
    landform: '地跨中国地势第二、三级阶梯过渡带，西有太行、伏牛、桐柏、大别四山环抱，东展辽阔黄淮海大平原',
    hydrology: '黄河中下游分界及“地上悬河”、淮河源头、卫河、伊洛河、丹江口水库（南水北调中线源头）',
    climate: '暖温带向亚热带过渡季风气候',
    areaKm2: '16.7万 km²',
    famousGeoSpots: ['中岳嵩山古地质构造', '焦作云台山红石峡', '伏牛山老君山', '南太行林虑山大峡谷']
  },
  420000: {
    adcode: 420000,
    name: '湖北省',
    shortName: '湖北',
    abbr: '鄂',
    capital: { name: '武汉', coord: [114.2986, 30.5844], elevation: 23 },
    step: 3,
    avgElevation: 430,
    highestPeak: { name: '神农顶', elevation: 3106 },
    region: '华中',
    landform: '西倚巫山、武当山与神农架（华中屋脊），东接大别山、幕阜山，中南部为富庶的江汉平原千湖之省',
    hydrology: '长江三峡至中游干流、汉江（长江最大支流）、清江、洪湖、梁子湖、丹江口水库',
    climate: '亚热带季风性湿润气候',
    areaKm2: '18.59万 km²',
    famousGeoSpots: ['长江三峡（西陵峡）与三峡大坝', '神农架华中屋脊', '恩施大峡谷喀斯特', '武当山古山岳']
  },
  430000: {
    adcode: 430000,
    name: '湖南省',
    shortName: '湖南',
    abbr: '湘',
    capital: { name: '长沙', coord: [112.9823, 28.1941], elevation: 45 },
    step: 3,
    avgElevation: 390,
    highestPeak: { name: '酃峰（神农峰）', elevation: 2115 },
    region: '华中',
    landform: '东、南、西三面环山（武陵山、雪峰山、南岭、罗霄山），向北敞开为马蹄形洞庭湖盆地',
    hydrology: '洞庭湖（中国第二大淡水湖）、湘江、资江、沅江、澧水“四水入洞庭”',
    climate: '亚热带季风湿润气候',
    areaKm2: '21.18万 km²',
    famousGeoSpots: ['张家界石英砂岩峰林', '八百里洞庭湖', '南岳衡山祝融峰', '崀山丹霞与雪峰山']
  },
  440000: {
    adcode: 440000,
    name: '广东省',
    shortName: '广东',
    abbr: '粤',
    capital: { name: '广州', coord: [113.2806, 23.1252], elevation: 21 },
    step: 3,
    avgElevation: 220,
    highestPeak: { name: '石坑崆', elevation: 1902 },
    region: '华南',
    landform: '北依南岭山脉，中南部丘陵台地交错，珠江三角洲河网冲积平原，大陆海岸线长度居全国第一',
    hydrology: '珠江水系（西江、北江、东江汇入珠江口）、韩江、鉴江、南海与琼州海峡',
    climate: '亚热带与热带海洋性季风气候',
    areaKm2: '17.97万 km²',
    famousGeoSpots: ['丹霞山（丹霞地貌命名地）', '珠江口万山群岛', '雷州半岛火山群', '肇庆鼎湖山与七星岩']
  },
  450000: {
    adcode: 450000,
    name: '广西壮族自治区',
    shortName: '广西',
    abbr: '桂',
    capital: { name: '南宁', coord: [108.3200, 22.8240], elevation: 79 },
    step: 2,
    avgElevation: 410,
    highestPeak: { name: '猫儿山', elevation: 2142 },
    region: '华南',
    landform: '四周云贵高原边缘山地环绕，中部为庞大的“广西盆地”，发育世界级峰丛峰林喀斯特地貌',
    hydrology: '西江干流（红水河-黔江-浔江）、漓江、柳江、郁江、左江、右江、北部湾',
    climate: '亚热带与热带季风气候',
    areaKm2: '23.76万 km²',
    famousGeoSpots: ['桂林漓江峰林喀斯特', '乐业大石围天坑群', '德天跨国大瀑布', '北海涠洲岛火山岛']
  },
  460000: {
    adcode: 460000,
    name: '海南省',
    shortName: '海南',
    abbr: '琼',
    capital: { name: '海口', coord: [110.3312, 20.0320], elevation: 14 },
    step: 3,
    avgElevation: 240,
    highestPeak: { name: '五指山', elevation: 1867 },
    region: '华南',
    landform: '海南岛呈穹隆状“中间高耸、四周阶梯下降”，中部五指山与鹦哥岭热带雨林，管辖辽阔南海诸岛',
    hydrology: '南渡江、昌化江、万泉河、松涛水库、琼州海峡、西沙/中沙/南沙群岛海域',
    climate: '热带季风与热带海洋气候',
    areaKm2: '3.54万 km²（陆域）',
    famousGeoSpots: ['五指山热带雨林核心区', '三亚珊瑚礁海岸', '海口石山火山群', '西沙与南沙群岛珊瑚环礁']
  },
  500000: {
    adcode: 500000,
    name: '重庆市',
    shortName: '重庆',
    abbr: '渝',
    capital: { name: '重庆', coord: [106.5050, 29.5332], elevation: 259 },
    step: 2,
    avgElevation: 750,
    highestPeak: { name: '阴条岭', elevation: 2797 },
    region: '西南',
    landform: '四川盆地东南部平行岭谷区（世界上最典型的褶皱山系之一），东北部大巴山与巫山交汇切割长江三峡',
    hydrology: '长江干流、嘉陵江、乌江、涪江、渠江、大宁河',
    climate: '亚热带季风性湿润气候',
    areaKm2: '8.24万 km²',
    famousGeoSpots: ['长江三峡（瞿塘峡·巫峡）', '武隆天生三桥喀斯特', '奉节小寨天坑', '平行岭谷华蓥山与缙云山']
  },
  510000: {
    adcode: 510000,
    name: '四川省',
    shortName: '四川',
    abbr: '川/蜀',
    capital: { name: '成都', coord: [104.0657, 30.6595], elevation: 500 },
    step: 2,
    avgElevation: 2450,
    highestPeak: { name: '贡嘎山（蜀山之王）', elevation: 7556 },
    region: '西南',
    landform: '东西地貌悬殊：西部为第一级阶梯川西高山高原与横断山脉深切峡谷，东部为富庶的紫色四川盆地与成都平原',
    hydrology: '长江上游（金沙江-川江）、雅砻江、岷江、大渡河、嘉陵江、沱江、泸沽湖',
    climate: '东部亚热带湿润盆地气候与西部高山高原垂直气候',
    areaKm2: '48.6万 km²',
    famousGeoSpots: ['蜀山之王贡嘎雪山', '九寨沟与黄龙钙华奇观', '稻城亚丁三神山', '峨眉山断块绝壁与成都平原']
  },
  520000: {
    adcode: 520000,
    name: '贵州省',
    shortName: '贵州',
    abbr: '贵/黔',
    capital: { name: '贵阳', coord: [106.7135, 26.5783], elevation: 1100 },
    step: 2,
    avgElevation: 1100,
    highestPeak: { name: '赫章韭菜坪', elevation: 2901 },
    region: '西南',
    landform: '中国唯一没有平原支撑的喀斯特高原山地省，苗岭、乌蒙山、大娄山、武陵山横亘，峡谷深切',
    hydrology: '乌江、赤水河、北盘江、南盘江、清水江、草海',
    climate: '亚热带湿润季风高原气候',
    areaKm2: '17.62万 km²',
    famousGeoSpots: ['黄果树大瀑布群', '梵净山变质岩孤峰', '荔波锥状喀斯特峰丛', '马岭河与北盘江大峡谷']
  },
  530000: {
    adcode: 530000,
    name: '云南省',
    shortName: '云南',
    abbr: '云/滇',
    capital: { name: '昆明', coord: [102.7123, 25.0406], elevation: 1891 },
    step: 2,
    avgElevation: 1980,
    highestPeak: { name: '梅里雪山卡瓦格博峰', elevation: 6740 },
    region: '西南',
    landform: '西北部横断山脉“三江并流”高山峡谷，东南部云贵高原红土坝子与石林喀斯特，海拔高差超6600米',
    hydrology: '金沙江（虎跳峡）、澜沧江、怒江、红河（元江）、珠江源（南盘江）、滇池、洱海、抚仙湖',
    climate: '低纬高原季风与立体垂直气候（一山分四季）',
    areaKm2: '39.41万 km²',
    famousGeoSpots: ['三江并流世界自然遗产', '梅里雪山与玉龙雪山', '虎跳峡深切大峡谷', '路南石林与抚仙湖深水湖']
  },
  540000: {
    adcode: 540000,
    name: '西藏自治区',
    shortName: '西藏',
    abbr: '藏',
    capital: { name: '拉萨', coord: [91.1322, 29.6604], elevation: 3650 },
    step: 1,
    avgElevation: 4700,
    highestPeak: { name: '珠穆朗玛峰（世界最高峰）', elevation: 8848.86 },
    region: '西南',
    landform: '“世界屋脊”青藏高原主体，喜马拉雅山脉、冈底斯-念青唐古拉山、昆仑山、唐古拉山并列，藏北羌塘高原与藏南谷地',
    hydrology: '雅鲁藏布江、怒江、澜沧江、金沙江、狮泉河、纳木错、色林错、羊卓雍措、玛旁雍措',
    climate: '高原高寒与藏东南亚热带垂直气候',
    areaKm2: '122.84万 km²',
    famousGeoSpots: ['珠穆朗玛峰（8848.86m）', '雅鲁藏布大峡谷与南迦巴瓦峰', '冈仁波齐与玛旁雍措', '藏北羌塘内流湖群（色林错·纳木错）']
  },
  610000: {
    adcode: 610000,
    name: '陕西省',
    shortName: '陕西',
    abbr: '陕/秦',
    capital: { name: '西安', coord: [108.9480, 34.2632], elevation: 400 },
    step: 2,
    avgElevation: 1120,
    highestPeak: { name: '秦岭太白山拔仙台', elevation: 3771 },
    region: '西北',
    landform: '南北狭长三大自然区：陕北黄土高原沟壑区、关中渭河断陷平原（八百里秦川）、陕南秦巴山地',
    hydrology: '黄河（晋陕峡谷）、渭河（黄河最大支流）、汉江（长江最大支流发源地）、嘉陵江、洛河',
    climate: '跨温带、暖温带、北亚热带三重气候带（秦岭为界）',
    areaKm2: '20.56万 km²',
    famousGeoSpots: ['中华龙脉秦岭主峰太白山', '西岳华山花岗岩绝壁', '陕北黄土高原乾坤湾', '八百里秦川渭河平原']
  },
  620000: {
    adcode: 620000,
    name: '甘肃省',
    shortName: '甘肃',
    abbr: '甘/陇',
    capital: { name: '兰州', coord: [103.8236, 36.0580], elevation: 1520 },
    step: 2,
    avgElevation: 2150,
    highestPeak: { name: '阿尔金山仙米达坂', elevation: 5830 },
    region: '西北',
    landform: '地处青藏高原、蒙新高原、黄土高原三大高原交汇带，祁连山北麓延伸出1000公里狭长“河西走廊”绿洲带',
    hydrology: '黄河穿兰州城而过、洮河、渭河源、黑河（弱水）、石羊河、疏勒河',
    climate: '温带干旱半干旱向高原高寒过渡气候',
    areaKm2: '42.58万 km²',
    famousGeoSpots: ['祁连山冰川与河西走廊', '张掖七彩丹霞地貌', '敦煌鸣沙山与月牙泉', '甘南玛曲黄河首曲湿地']
  },
  630000: {
    adcode: 630000,
    name: '青海省',
    shortName: '青海',
    abbr: '青',
    capital: { name: '西宁', coord: [101.7789, 36.6232], elevation: 2261 },
    step: 1,
    avgElevation: 4050,
    highestPeak: { name: '昆仑山布喀达坂峰', elevation: 6860 },
    region: '西北',
    landform: '青藏高原东北部，昆仑山、唐古拉山、巴颜喀拉山、祁连山环抱“聚宝盆”柴达木盆地与三江源高原',
    hydrology: '三江源（长江源沱沱河、黄河源约古宗列曲、澜沧江源扎曲）、青海湖（中国最大内陆咸水湖）、茶卡盐湖',
    climate: '高原大陆性气候',
    areaKm2: '72.23万 km²',
    famousGeoSpots: ['中华水塔三江源国家级保护区', '中国最大湖泊青海湖', '柴达木盆地俄博梁雅丹与盐湖群', '阿尼玛卿雪山与年保玉则']
  },
  640000: {
    adcode: 640000,
    name: '宁夏回族自治区',
    shortName: '宁夏',
    abbr: '宁',
    capital: { name: '银川', coord: [106.2782, 38.4664], elevation: 1112 },
    step: 2,
    avgElevation: 1350,
    highestPeak: { name: '贺兰山敖包疙瘩', elevation: 3556 },
    region: '西北',
    landform: '西依贺兰山屏障风沙、南耸六盘山湿岛、中北部黄河冲积出肥沃的“塞上江南”银川平原',
    hydrology: '黄河（青铜峡至石嘴山段自流灌溉水网）、清水河、沙湖',
    climate: '温带大陆性半干旱至干旱气候',
    areaKm2: '6.64万 km²',
    famousGeoSpots: ['贺兰山脉天然生态屏障', '沙坡头黄河与腾格里沙漠交汇', '塞上江南银川平原', '六盘山黄土高原绿岛']
  },
  650000: {
    adcode: 650000,
    name: '新疆维吾尔自治区',
    shortName: '新疆',
    abbr: '新',
    capital: { name: '乌鲁木齐', coord: [87.6177, 43.7928], elevation: 800 },
    step: 2,
    avgElevation: 1900,
    highestPeak: { name: '乔戈里峰 K2（喀喇昆仑山）', elevation: 8611 },
    region: '西北',
    landform: '中国面积最大省级行政区，典型“三山夹两盆”构造：北阿尔泰山、中天山山脉、南昆仑山与喀喇昆仑山，夹准噶尔盆地与塔里木盆地',
    hydrology: '塔里木河（中国最长内陆河）、伊犁河、额尔齐斯河（唯一注入北冰洋水系）、博斯腾湖、赛里木湖、喀纳斯湖、艾丁湖（-154m）',
    climate: '温带大陆性干旱气候',
    areaKm2: '166.49万 km²',
    famousGeoSpots: ['天山山脉（托木尔峰·博格达峰）与伊犁河谷', '塔里木盆地与塔克拉玛干沙漠', '喀喇昆仑乔戈里峰与慕士塔格峰', '吐鲁番盆地艾丁湖（中国陆地最低点 -154m）']
  },
  710000: {
    adcode: 710000,
    name: '台湾省',
    shortName: '台湾',
    abbr: '台',
    capital: { name: '台北', coord: [121.5091, 25.0443], elevation: 10 },
    step: 3,
    avgElevation: 780,
    highestPeak: { name: '玉山主峰（中国东部最高峰）', elevation: 3952 },
    region: '港澳台',
    landform: '中国第一大岛，中央山脉、玉山山脉、雪山山脉、阿里山脉、海岸山脉五大山脉纵贯南北，西侧嘉南平原，东临太平洋深海沟',
    hydrology: '浊水溪、高屏溪、淡水河、日月潭、台湾海峡与太平洋黑潮',
    climate: '热带与亚热带季风海洋性气候',
    areaKm2: '3.6万 km²',
    famousGeoSpots: ['中国东部最高峰玉山（3952m）', '日月潭高山湖泊', '太鲁阁大理岩大峡谷', '花东纵谷与清水断崖']
  },
  810000: {
    adcode: 810000,
    name: '香港特别行政区',
    shortName: '香港',
    abbr: '港',
    capital: { name: '香港', coord: [114.1734, 22.3200], elevation: 15 },
    step: 3,
    avgElevation: 120,
    highestPeak: { name: '大帽山', elevation: 957 },
    region: '港澳台',
    landform: '珠江口东侧丘陵岛屿与深水溺谷海湾，由香港岛、九龙半岛、新界及260余个离岛组成',
    hydrology: '深圳河、维多利亚港深水海峡、珠江口与南海',
    climate: '亚热带海洋性季风气候',
    areaKm2: '1113 km²',
    famousGeoSpots: ['维多利亚港天然深水良港', '西贡六角柱状流纹质火山岩（世界地质公园）', '大屿山与太平山', '麦理浩径山海海岸']
  },
  820000: {
    adcode: 820000,
    name: '澳门特别行政区',
    shortName: '澳门',
    abbr: '澳',
    capital: { name: '澳门', coord: [113.5491, 22.1990], elevation: 8 },
    step: 3,
    avgElevation: 28,
    highestPeak: { name: '叠石塘山', elevation: 170.6 },
    region: '港澳台',
    landform: '珠江口西侧河口三角洲花岗岩丘陵与连岛沙洲，由澳门半岛、氹仔岛和路环岛组成',
    hydrology: '濠江（十字门水道）、西江磨刀门入海口、南海',
    climate: '亚热带海洋性季风气候',
    areaKm2: '33.3 km²',
    famousGeoSpots: ['十字门水道河口地貌', '路环叠石塘山与黑沙海滩', '珠江口西岸三角洲湿地']
  }
};

export const MOUNTAIN_RANGES: MountainRangeData[] = [
  {
    id: 'himalayas',
    name: '喜马拉雅山脉',
    enName: 'Himalayas',
    category: '世界屋脊极高山',
    points: [
      [78.8, 32.4], [81.2, 30.4], [84.0, 28.7], [86.92, 27.98],
      [88.9, 27.8], [91.8, 28.1], [95.06, 29.63]
    ],
    peakName: '珠穆朗玛峰',
    peakElevation: 8848.86,
    peakCoord: [86.925, 27.988],
    width: 1.35,
    orientation: '弧形山脉（西段西北-东南，东段近东西）',
    description: '地球上最高大雄伟的年轻褶皱山系，平均海拔超6000米，耸立着世界最高峰珠穆朗玛峰（8848.86m）及南迦巴瓦峰（7782m），阻挡印度洋暖湿气流北上。'
  },
  {
    id: 'kunlun',
    name: '昆仑山脉',
    enName: 'Kunlun Mountains',
    category: '一二级阶梯界山',
    points: [
      [75.2, 38.6], [77.5, 36.7], [81.0, 35.9], [85.2, 36.2],
      [89.8, 36.1], [94.2, 35.8], [98.5, 35.4]
    ],
    peakName: '公格尔山 / 布喀达坂峰',
    peakElevation: 7649,
    peakCoord: [75.31, 38.59],
    width: 1.25,
    orientation: '东西走向（全长约2500公里）',
    description: '被誉为“中华万山之祖”，西起帕米尔高原，东延至青海巴颜喀拉山，是塔里木盆地与青藏高原、中国地势第一与第二级阶梯的宏伟北界。'
  },
  {
    id: 'karakoram',
    name: '喀喇昆仑山脉',
    enName: 'Karakoram Range',
    category: '世界屋脊极高山',
    points: [
      [74.8, 36.9], [76.51, 35.88], [78.2, 34.9], [79.8, 33.8]
    ],
    peakName: '乔戈里峰 (K2)',
    peakElevation: 8611,
    peakCoord: [76.513, 35.882],
    width: 1.15,
    orientation: '西北—东南走向',
    description: '世界山岳冰川最发达的极高山系，主峰乔戈里峰（K2，海拔8611米）为世界第二高峰。'
  },
  {
    id: 'tianshan',
    name: '天山山脉',
    enName: 'Tianshan Mountains',
    category: '西北天山阿尔泰',
    points: [
      [75.5, 40.6], [78.5, 41.4], [80.12, 42.04], [83.8, 43.2],
      [86.5, 43.7], [88.33, 43.80], [91.5, 43.3], [94.0, 43.1]
    ],
    peakName: '托木尔峰 / 博格达峰',
    peakElevation: 7443,
    peakCoord: [80.12, 42.04],
    width: 1.2,
    orientation: '东西走向',
    description: '横亘新疆中部的巨型山系，将新疆自然分隔为北疆准噶尔盆地与南疆塔里木盆地，孕育了伊犁河谷雪岭云杉与高山冰川绿洲。'
  },
  {
    id: 'altai',
    name: '阿尔泰山脉',
    enName: 'Altai Mountains',
    category: '西北天山阿尔泰',
    points: [
      [85.9, 48.9], [87.8, 48.2], [89.6, 47.4], [91.2, 46.3]
    ],
    peakName: '友谊峰',
    peakElevation: 4374,
    peakCoord: [87.82, 49.14],
    width: 0.95,
    orientation: '西北—东南走向',
    description: '新疆“三山夹两盆”最北端山系，承接北冰洋与大西洋水汽，发育喀纳斯湖与额尔齐斯河水系。'
  },
  {
    id: 'qilian',
    name: '祁连山脉',
    enName: 'Qilian Mountains',
    category: '一二级阶梯界山',
    points: [
      [94.8, 39.4], [97.2, 38.9], [99.5, 38.2], [101.6, 37.5], [103.2, 36.9]
    ],
    peakName: '团结峰（疏勒南山）',
    peakElevation: 5808,
    peakCoord: [97.52, 38.51],
    width: 1.0,
    orientation: '西北—东南走向',
    description: '中国地势第一、二级阶梯分界线，山顶冰川融水滋养了河西走廊武威、张掖、酒泉、敦煌四大绿洲，被誉为河西走廊的“生命母亲山”。'
  },
  {
    id: 'tanggula',
    name: '唐古拉山脉',
    enName: 'Tanggula Mountains',
    category: '世界屋脊极高山',
    points: [
      [88.5, 33.4], [91.1, 33.45], [93.5, 32.8], [95.8, 32.1]
    ],
    peakName: '各拉丹冬峰（长江源）',
    peakElevation: 6621,
    peakCoord: [91.10, 33.45],
    width: 0.95,
    orientation: '近东西—西北东南走向',
    description: '青藏高原腹地中央山脉、青海与西藏界山，主峰各拉丹冬雪山冰川是中华民族母亲河——长江的正源发源地。'
  },
  {
    id: 'bayankala',
    name: '巴颜喀拉山脉',
    enName: 'Bayan Har Mountains',
    category: '世界屋脊极高山',
    points: [
      [95.2, 34.8], [97.6, 34.3], [99.8, 33.8], [101.8, 33.2]
    ],
    peakName: '勒那冬则峰（黄河源）',
    peakElevation: 5267,
    peakCoord: [97.55, 34.25],
    width: 0.85,
    orientation: '西北—东南走向',
    description: '昆仑山脉南支，是长江水系与黄河水系的天然分水岭，北麓约古宗列盆地为黄河正源。'
  },
  {
    id: 'gangdise_nyainqen',
    name: '冈底斯—念青唐古拉山',
    enName: 'Gangdise - Nyainqentanglha',
    category: '世界屋脊极高山',
    points: [
      [80.2, 31.5], [81.31, 31.07], [85.5, 30.2], [90.58, 30.38], [94.2, 30.5]
    ],
    peakName: '念青唐古拉峰 / 冈仁波齐',
    peakElevation: 7162,
    peakCoord: [90.58, 30.38],
    width: 1.0,
    orientation: '东西弧形走向',
    description: '横贯西藏中南部，是藏北羌塘内流区与藏南雅鲁藏布江外流区的分水岭，北麓坐落圣湖纳木错。'
  },
  {
    id: 'hengduan',
    name: '横断山脉',
    enName: 'Hengduan Mountains',
    category: '一二级阶梯界山',
    points: [
      [97.8, 32.2], [98.8, 30.2], [101.88, 29.59], [99.8, 28.0], [100.2, 26.2], [101.2, 24.8]
    ],
    peakName: '贡嘎山（蜀山之王）',
    peakElevation: 7556,
    peakCoord: [101.88, 29.59],
    width: 1.25,
    orientation: '南北纵向平行山系',
    description: '中国唯一南北纵向排列的巨型山系，“七脉六江”并流（怒江、澜沧江、金沙江、雅砻江、大渡河、岷江），地势第一、二级阶梯东南界。'
  },
  {
    id: 'qinling',
    name: '秦岭山脉',
    enName: 'Qinling Mountains',
    category: '重要地理分界山脉',
    points: [
      [104.2, 34.0], [106.2, 33.9], [107.77, 33.95], [109.6, 33.85], [111.8, 33.75]
    ],
    peakName: '太白山拔仙台 / 西岳华山',
    peakElevation: 3771.2,
    peakCoord: [107.77, 33.95],
    width: 0.95,
    orientation: '东西走向',
    description: '被称为“中华父亲山”，是中国地理最重要的南北分界线、长江与黄河两大流域分水岭、800mm等降水量线及1月0℃等温线通过处。'
  },
  {
    id: 'daxinganling',
    name: '大兴安岭',
    enName: 'Greater Khingan Range',
    category: '二三级阶梯界山',
    points: [
      [122.8, 52.6], [121.6, 50.2], [120.5, 47.8], [119.3, 45.4], [117.8, 43.2]
    ],
    peakName: '黄岗梁',
    peakElevation: 2029,
    peakCoord: [117.75, 43.52],
    width: 1.05,
    orientation: '东北—西南走向',
    description: '中国地势第二、三级阶梯北段分界线，西侧为辽阔的内蒙古高原（约1000米），东侧陡降至东北松嫩平原（<200米），亦是400mm等降水量线北端。'
  },
  {
    id: 'taihang',
    name: '太行山脉',
    enName: 'Taihang Mountains',
    category: '二三级阶梯界山',
    points: [
      [115.2, 40.1], [114.3, 38.6], [113.7, 37.0], [113.3, 35.4]
    ],
    peakName: '小五台山（邻近五台山3061m）',
    peakElevation: 2882,
    peakCoord: [115.02, 39.88],
    width: 0.85,
    orientation: '东北—西南走向',
    description: '中国地势第二、三级阶梯中段分界线，西倚黄土高原（山西高原），东临一望无际的华北平原，“太行八陉”沟通晋冀豫。'
  },
  {
    id: 'wushan',
    name: '巫山山脉',
    enName: 'Wushan Mountains',
    category: '二三级阶梯界山',
    points: [
      [110.5, 31.8], [109.9, 31.0], [109.3, 30.1]
    ],
    peakName: '神农架神农顶（邻接）',
    peakElevation: 3106,
    peakCoord: [110.33, 31.45],
    width: 0.8,
    orientation: '东北—西南走向',
    description: '中国地势第二、三级阶梯分界线，隔开四川盆地与江汉平原，长江横切巫山形成雄奇天下的“长江三峡”。'
  },
  {
    id: 'xuefeng',
    name: '雪峰山脉',
    enName: 'Xuefeng Mountains',
    category: '二三级阶梯界山',
    points: [
      [111.5, 28.6], [110.8, 27.5], [110.1, 26.3]
    ],
    peakName: '苏宝顶',
    peakElevation: 1934,
    peakCoord: [110.35, 27.25],
    width: 0.78,
    orientation: '东北—西南走向',
    description: '中国地势第二、三级阶梯南段分界线，西侧为云贵高原余脉，东侧为江南丘陵与洞庭湖盆地。'
  },
  {
    id: 'changbai',
    name: '长白山脉',
    enName: 'Changbai Mountains',
    category: '东南与海岛名山',
    points: [
      [130.6, 44.4], [128.06, 42.00], [125.8, 40.9], [123.2, 39.8]
    ],
    peakName: '长白山白云峰（天池）',
    peakElevation: 2691,
    peakCoord: [128.055, 41.995],
    width: 0.9,
    orientation: '东北—西南走向',
    description: '中国东北最高山系，主峰拥有著名的火山口湖“长白山天池”，是松花江、图们江、鸭绿江三江之源。'
  },
  {
    id: 'xiaoxinganling',
    name: '小兴安岭',
    enName: 'Lesser Khingan Range',
    category: '东南与海岛名山',
    points: [
      [126.2, 49.9], [127.6, 48.5], [128.9, 47.0]
    ],
    peakName: '平顶山',
    peakElevation: 1429,
    peakCoord: [128.4, 48.0],
    width: 0.75,
    orientation: '西北—东南走向',
    description: '黑龙江省北部重要林区山脉，分隔黑龙江河谷与松嫩平原，拥有壮丽的红松原始森林。'
  },
  {
    id: 'helan_yinshan',
    name: '阴山—贺兰山脉',
    enName: 'Yinshan & Helan Mountains',
    category: '重要地理分界山脉',
    points: [
      [105.9, 38.0], [106.2, 39.2], [107.5, 41.1], [110.5, 41.2], [113.8, 41.3]
    ],
    peakName: '贺兰山主峰敖包疙瘩',
    peakElevation: 3556,
    peakCoord: [105.95, 38.82],
    width: 0.75,
    orientation: '贺兰山南北走向 · 阴山东西走向',
    description: '阻挡腾格里沙漠与蒙古寒流南下的生态屏障，是季风区与非季风区、内流区与外流区的重要地理分界线，拱卫河套平原与银川平原。'
  },
  {
    id: 'wuyi',
    name: '武夷山脉',
    enName: 'Wuyi Mountains',
    category: '东南与海岛名山',
    points: [
      [118.8, 28.2], [117.78, 27.86], [116.8, 26.4], [116.0, 25.1]
    ],
    peakName: '黄岗山',
    peakElevation: 2158,
    peakCoord: [117.78, 27.86],
    width: 0.8,
    orientation: '东北—西南走向',
    description: '江西与福建界山、江南丘陵与浙闽沿海丘陵分水岭，主峰黄岗山为华东大陆最高峰，拥有世界文化与自然双遗产丹霞地貌。'
  },
  {
    id: 'nanling',
    name: '南岭山脉（五岭）',
    enName: 'Nanling Mountains',
    category: '重要地理分界山脉',
    points: [
      [110.4, 25.8], [111.8, 25.3], [113.2, 25.1], [115.2, 25.3]
    ],
    peakName: '猫儿山',
    peakElevation: 2142,
    peakCoord: [110.42, 25.88],
    width: 0.8,
    orientation: '东西走向',
    description: '由越城岭、都庞岭、萌渚岭、骑田岭、大庾岭“五岭”组成，是长江水系（洞庭湖/鄱阳湖）与珠江水系的天然分水岭，划分岭南与江南。'
  },
  {
    id: 'taiwan_shanmai',
    name: '台湾山脉（中央山脉·玉山）',
    enName: 'Taiwan Central & Yushan Range',
    category: '东南与海岛名山',
    points: [
      [121.7, 24.7], [121.25, 23.9], [120.957, 23.47], [120.75, 22.4]
    ],
    peakName: '玉山主峰（中国东部最高峰）',
    peakElevation: 3952,
    peakCoord: [120.957, 23.470],
    width: 0.65,
    orientation: '北北东—南南西走向',
    description: '太平洋板块与欧亚板块碰撞隆起的高峻海岛山系，主峰玉山海拔3952米，为中国东部最高峰。'
  },
  {
    id: 'taishan',
    name: '泰山与鲁中山地',
    enName: 'Mount Tai & Shandong Hills',
    category: '东南与海岛名山',
    points: [
      [116.8, 36.1], [117.10, 36.26], [118.2, 36.4]
    ],
    peakName: '泰山玉皇顶（五岳之首）',
    peakElevation: 1545,
    peakCoord: [117.10, 36.26],
    width: 0.65,
    orientation: '近东西走向',
    description: '拔地而起于华北平原东侧的古老断块山，被尊为“五岳独尊”，世界文化与自然双重遗产。'
  }
];

export const RIVER_SYSTEMS: RiverSystemData[] = [
  {
    id: 'yangtze',
    name: '长江（沱沱河—金沙江—川江—扬子江）',
    enName: 'Yangtze River',
    lengthKm: 6300,
    basinAreaKm2: '180万 km²',
    source: '青藏高原唐古拉山脉主峰各拉丹冬雪山西南侧沱沱河',
    estuary: '上海市崇明岛以东注入东海',
    color: '#00E5FF',
    glowColor: '#38BDF8',
    width: 1.35,
    points: [
      [91.1, 33.4], [93.2, 34.1], [95.6, 33.5], [97.2, 32.4],
      [98.6, 30.5], [99.4, 28.2], [99.9, 26.9], [101.8, 26.5],
      [103.0, 27.2], [104.6, 28.7], [105.4, 28.9], [106.55, 29.56],
      [107.8, 30.2], [109.5, 31.0], [111.28, 30.70], [112.2, 30.3],
      [113.1, 29.5], [114.30, 30.58], [115.98, 29.72], [117.0, 30.5],
      [118.4, 31.6], [118.78, 32.06], [119.9, 32.1], [120.9, 31.8], [121.85, 31.45]
    ],
    description: '中国第一大河、世界第三长河，全长6300余公里，横跨中国地势三级阶梯，串联巴蜀、荆楚、赣皖与长三角，水能与航运价值冠绝全国。'
  },
  {
    id: 'yellow_river',
    name: '黄河（几字弯母亲河）',
    enName: 'Yellow River',
    lengthKm: 5464,
    basinAreaKm2: '79.5万 km²',
    source: '青海省巴颜喀拉山北麓约古宗列盆地',
    estuary: '山东省东营市垦利区注入渤海',
    color: '#FBBF24',
    glowColor: '#F59E0B',
    width: 1.25,
    points: [
      [96.2, 34.8], [98.1, 34.9], [100.5, 34.3], [102.2, 33.6],
      [100.3, 35.8], [101.5, 36.1], [103.82, 36.06], [105.1, 37.5],
      [106.28, 38.47], [106.8, 40.1], [108.5, 40.8], [110.8, 40.5],
      [111.2, 39.2], [110.4, 37.2], [110.45, 36.15], [110.35, 34.60],
      [111.8, 34.7], [113.66, 34.88], [115.1, 35.4], [117.00, 36.72],
      [118.2, 37.4], [119.1, 37.75]
    ],
    description: '中华民族母亲河、中国第二长河，呈恢弘的“几”字形大拐弯，流经青藏高原、河套平原、黄土高原晋陕大峡谷与华北平原。'
  },
  {
    id: 'yarlung_tsangpo',
    name: '雅鲁藏布江',
    enName: 'Yarlung Tsangpo River',
    lengthKm: 2057,
    basinAreaKm2: '24万 km²',
    source: '喜马拉雅山北麓杰马央宗冰川',
    estuary: '经墨脱大拐弯出境称布拉马普特拉河注入孟加拉湾',
    color: '#38BDF8',
    glowColor: '#0284C7',
    width: 1.0,
    points: [
      [82.2, 30.4], [84.8, 29.6], [87.6, 29.2], [89.5, 29.3],
      [91.8, 29.2], [94.2, 29.5], [95.3, 29.8], [95.0, 28.2]
    ],
    description: '世界海拔最高的大河（平均海拔4000米以上），在南迦巴瓦峰围绕形成马蹄形大拐弯，切出世界第一大峡谷——雅鲁藏布大峡谷。'
  },
  {
    id: 'lancang',
    name: '澜沧江（湄公河上游）',
    enName: 'Lancang - Mekong River',
    lengthKm: 2161,
    basinAreaKm2: '16.7万 km²（国内）',
    source: '青海省唐古拉山北麓查加日玛峰扎曲',
    estuary: '云南西双版纳出境称湄公河注入南海',
    color: '#2DD4BF',
    glowColor: '#14B8A6',
    width: 0.9,
    points: [
      [94.4, 33.4], [96.5, 32.1], [97.2, 31.1], [98.6, 29.2],
      [99.15, 27.2], [99.4, 25.4], [100.3, 23.6], [100.8, 21.9]
    ],
    description: '发源于三江源，纵贯横断山脉“三江并流”核心区，是中国连接东南亚最著名的国际河流。'
  },
  {
    id: 'nujiang',
    name: '怒江（萨尔温江上游）',
    enName: 'Nujiang - Salween River',
    lengthKm: 2013,
    basinAreaKm2: '13.6万 km²（国内）',
    source: '唐古拉山南麓那曲',
    estuary: '出云南入缅甸称萨尔温江注入印度洋安达曼海',
    color: '#22D3EE',
    glowColor: '#06B6D4',
    width: 0.85,
    points: [
      [91.8, 31.8], [94.2, 31.4], [96.6, 30.4], [98.3, 28.6],
      [98.85, 26.6], [98.9, 24.8], [98.6, 23.8]
    ],
    description: '中国西南注入印度洋水系的重要大河，穿行于高黎贡山与碧罗雪山之间，形成壮观的怒江大峡谷。'
  },
  {
    id: 'pearl_river',
    name: '珠江水系（南盘江—红水河—西江）',
    enName: 'Pearl River System',
    lengthKm: 2320,
    basinAreaKm2: '45.3万 km²',
    source: '云南省曲靖市马雄山南盘江源',
    estuary: '广东省珠江口八大口门注入南海',
    color: '#34D399',
    glowColor: '#10B981',
    width: 1.1,
    points: [
      [103.8, 25.8], [103.5, 24.4], [105.2, 24.8], [106.8, 25.1],
      [108.2, 24.1], [109.6, 23.5], [111.3, 23.4], [112.5, 23.1],
      [113.3, 23.0], [113.65, 22.4]
    ],
    description: '中国南方最大河系，年径流量居全国第二（仅次于长江），由西江、北江、东江及珠江三角洲诸河汇聚而成。'
  },
  {
    id: 'heilongjiang_songhua',
    name: '黑龙江—松花江水系',
    enName: 'Amur & Songhua River System',
    lengthKm: 4440,
    basinAreaKm2: '55.7万 km²（松花江流域）',
    source: '长白山天池（松花江正源）与额尔古纳河（黑龙江源）',
    estuary: '同江汇合后经三江平原东流注入鄂霍次克海',
    color: '#60A5FA',
    glowColor: '#3B82F6',
    width: 1.05,
    points: [
      [128.05, 42.02], [126.5, 43.8], [124.8, 45.1], [126.64, 45.78],
      [128.8, 46.2], [130.3, 46.8], [132.5, 47.7], [134.8, 48.4]
    ],
    description: '滋养中国东北松嫩平原与三江平原肥沃黑土地的巨型水系。'
  },
  {
    id: 'tarim',
    name: '塔里木河（中国第一大内陆河）',
    enName: 'Tarim River',
    lengthKm: 2179,
    basinAreaKm2: '102万 km²',
    source: '喀喇昆仑山叶尔羌河与天山阿克苏河汇流',
    estuary: '新疆若羌县台特玛湖（罗布泊地区）',
    color: '#FCD34D',
    glowColor: '#F59E0B',
    width: 0.9,
    points: [
      [76.8, 37.8], [78.5, 39.6], [80.8, 40.5], [83.2, 41.1],
      [85.8, 41.2], [87.5, 40.6], [88.3, 39.5]
    ],
    description: '中国最长的内陆河，环绕塔克拉玛干沙漠北缘流淌，孕育了世界最大的胡杨林生态走廊。'
  },
  {
    id: 'huaihe',
    name: '淮河',
    enName: 'Huaihe River',
    lengthKm: 1000,
    basinAreaKm2: '27万 km²',
    source: '河南省桐柏山太白顶',
    estuary: '经洪泽湖入江水道汇入长江及苏北灌溉总渠入黄海',
    color: '#4ADE80',
    glowColor: '#22C55E',
    width: 0.9,
    points: [
      [113.3, 32.4], [114.8, 32.3], [116.2, 32.5], [117.4, 32.9],
      [118.6, 33.3], [119.5, 32.5]
    ],
    description: '与秦岭共同构成中国最重要的南北地理气候分界线（秦岭—淮河线）。'
  },
  {
    id: 'grand_canal',
    name: '京杭大运河（世界文化遗产）',
    enName: 'Beijing-Hangzhou Grand Canal',
    lengthKm: 1794,
    basinAreaKm2: '贯通五大水系',
    source: '北京通州北运河',
    estuary: '浙江杭州钱塘江畔',
    color: '#A78BFA',
    glowColor: '#8B5CF6',
    width: 0.85,
    points: [
      [116.65, 39.90], [117.18, 39.12], [116.3, 37.4], [115.9, 36.2],
      [116.6, 35.4], [117.8, 34.4], [119.0, 33.5], [119.4, 32.4],
      [120.3, 31.5], [120.6, 31.3], [120.16, 30.28]
    ],
    description: '世界上里程最长、工程最大的古代人工运河，南北纵贯京津冀鲁苏浙，沟通海河、黄河、淮河、长江、钱塘江五大水系。'
  },
  {
    id: 'hanjiang',
    name: '汉江（长江最大支流）',
    enName: 'Hanjiang River',
    lengthKm: 1577,
    basinAreaKm2: '15.9万 km²',
    source: '陕西省秦岭南麓宁强县嶓冢山',
    estuary: '湖北省武汉市汉口龙王庙汇入长江',
    color: '#38BDF8',
    glowColor: '#0EA5E9',
    width: 0.85,
    points: [
      [106.4, 33.1], [107.8, 33.0], [109.1, 32.7], [111.5, 32.5],
      [112.2, 31.8], [112.8, 30.7], [114.28, 30.57]
    ],
    description: '长江最长支流，孕育汉中盆地与江汉平原，丹江口水库是国家南水北调中线工程的核心水源地。'
  },
  {
    id: 'liaohe',
    name: '辽河',
    enName: 'Liaohe River',
    lengthKm: 1345,
    basinAreaKm2: '21.9万 km²',
    source: '河北省七老图山（老哈河）与吉林东辽河',
    estuary: '辽宁省盘锦市注入渤海辽东湾',
    color: '#67E8F9',
    glowColor: '#06B6D4',
    width: 0.8,
    points: [
      [118.5, 42.2], [121.2, 43.5], [123.6, 42.8], [122.8, 41.6], [121.9, 40.9]
    ],
    description: '中国东北南部最大河流，冲积形成辽河平原与壮观的盘锦红海滩湿地。'
  }
];

export const LAKES_AND_SEAS: LakeAndSeaData[] = [
  // Major Lakes
  {
    id: 'qinghai_lake',
    name: '青海湖',
    enName: 'Qinghai Lake',
    kind: 'lake',
    subType: '中国最大湖泊·高原内陆咸水湖',
    coord: [100.18, 36.88],
    radiusX: 0.65,
    radiusY: 0.42,
    rotation: -18,
    areaOrDepth: '面积约 4625 km²',
    elevationOrDepthM: 3196,
    description: '中国面积最大的内陆咸水湖，镶嵌在祁连山南麓青藏高原东北隅的蔚蓝明珠。'
  },
  {
    id: 'poyang_lake',
    name: '鄱阳湖',
    enName: 'Poyang Lake',
    kind: 'lake',
    subType: '中国第一大淡水湖',
    coord: [116.28, 29.15],
    radiusX: 0.45,
    radiusY: 0.62,
    rotation: 12,
    areaOrDepth: '丰水期面积约 4125 km²',
    elevationOrDepthM: 16,
    description: '中国第一大淡水湖，承纳江西赣、抚、信、饶、修五河之水，经湖口北注入长江，具有极其重要的长江洪水调蓄功能。'
  },
  {
    id: 'dongting_lake',
    name: '洞庭湖',
    enName: 'Dongting Lake',
    kind: 'lake',
    subType: '中国第二大淡水湖',
    coord: [112.85, 29.15],
    radiusX: 0.58,
    radiusY: 0.38,
    rotation: -8,
    areaOrDepth: '面积约 2625 km²',
    elevationOrDepthM: 33,
    description: '“衔远山，吞长江，浩浩汤汤”，湖南湘、资、沅、澧四水汇聚于此，经岳阳城陵矶注入长江。'
  },
  {
    id: 'taihu_lake',
    name: '太湖',
    enName: 'Taihu Lake',
    kind: 'lake',
    subType: '中国第三大淡水湖',
    coord: [120.22, 31.22],
    radiusX: 0.42,
    radiusY: 0.36,
    rotation: 0,
    areaOrDepth: '面积 2427.8 km²',
    elevationOrDepthM: 3,
    description: '长三角核心大型浅水湖泊，地跨江苏、浙江两省，滋养鱼米之乡苏锡常与杭嘉湖平原。'
  },
  {
    id: 'hongze_lake',
    name: '洪泽湖',
    enName: 'Hongze Lake',
    kind: 'lake',
    subType: '中国第四大淡水湖',
    coord: [118.68, 33.32],
    radiusX: 0.38,
    radiusY: 0.32,
    rotation: 15,
    areaOrDepth: '面积 2069 km²',
    elevationOrDepthM: 12,
    description: '淮河中下游结合部的大型平原水库型湖泊，南水北调东线重要调蓄枢纽。'
  },
  {
    id: 'chaohu_lake',
    name: '巢湖',
    enName: 'Chaohu Lake',
    kind: 'lake',
    subType: '中国第五大淡水湖',
    coord: [117.52, 31.56],
    radiusX: 0.34,
    radiusY: 0.22,
    rotation: 10,
    areaOrDepth: '面积 780 km²',
    elevationOrDepthM: 10,
    description: '镶嵌于皖中合肥境内的鸟巢状大湖，经裕溪河沟通长江。'
  },
  {
    id: 'hulun_lake',
    name: '呼伦湖（达赉湖）',
    enName: 'Hulun Lake',
    kind: 'lake',
    subType: '内蒙古第一大湖·中国第四大淡水湖',
    coord: [117.42, 48.95],
    radiusX: 0.52,
    radiusY: 0.30,
    rotation: 38,
    areaOrDepth: '面积 2339 km²',
    elevationOrDepthM: 545,
    description: '呼伦贝尔大草原上的璀璨明珠，调节草原气候与额尔古纳河水系生态。'
  },
  {
    id: 'namtso_lake',
    name: '纳木错 & 色林错',
    enName: 'Namtso & Siling Co',
    kind: 'lake',
    subType: '西藏第一、二大湖泊（高原天湖）',
    coord: [90.60, 30.72],
    radiusX: 0.55,
    radiusY: 0.32,
    rotation: 22,
    areaOrDepth: '色林错 2391 km² · 纳木错 1961 km²',
    elevationOrDepthM: 4718,
    description: '念青唐古拉山北麓与藏北羌塘高原的高原内陆大湖群，世界海拔最高的大型湖泊。'
  },
  {
    id: 'bosten_lake',
    name: '博斯腾湖',
    enName: 'Bosten Lake',
    kind: 'lake',
    subType: '中国最大内陆吞吐淡水湖',
    coord: [87.02, 41.98],
    radiusX: 0.45,
    radiusY: 0.26,
    rotation: 5,
    areaOrDepth: '面积约 1646 km²',
    elevationOrDepthM: 1048,
    description: '位于新疆天山南麓焉耆盆地，承接开都河来水，流出孔雀河滋养库尔勒绿洲。'
  },
  {
    id: 'dianchi_fuxian',
    name: '滇池 & 抚仙湖',
    enName: 'Dianchi & Fuxian Lake',
    kind: 'lake',
    subType: '云贵高原明珠·中国最大蓄水量深水淡水湖',
    coord: [102.72, 24.80],
    radiusX: 0.28,
    radiusY: 0.40,
    rotation: 8,
    areaOrDepth: '抚仙湖最大水深 158.9m',
    elevationOrDepthM: 1886,
    description: '云贵高原断陷湖群代表，抚仙湖水质为I类，蓄水量占全国淡水湖泊总量近10%。'
  },
  // Four Seas & Major Straits
  {
    id: 'bohai_sea',
    name: '渤海',
    enName: 'Bohai Sea',
    kind: 'sea',
    subType: '中国内海（四大海域最北）',
    coord: [120.0, 38.8],
    radiusX: 1.5,
    radiusY: 1.2,
    rotation: 25,
    areaOrDepth: '面积 7.7万 km² · 平均水深 18m',
    elevationOrDepthM: -18,
    description: '被辽东半岛与山东半岛环抱的中国唯一内海，包含辽东湾、渤海湾、莱州湾，黄河、海河、辽河注入其中。'
  },
  {
    id: 'yellow_sea',
    name: '黄海',
    enName: 'Yellow Sea',
    kind: 'sea',
    subType: '太平洋西北部半封闭浅海',
    coord: [123.2, 35.0],
    radiusX: 1.8,
    radiusY: 2.2,
    rotation: -10,
    areaOrDepth: '面积 38万 km² · 平均水深 44m',
    elevationOrDepthM: -44,
    description: '位于中国大陆与朝鲜半岛之间，南以长江口北岸启东角至济州岛连线与东海分界。'
  },
  {
    id: 'east_china_sea',
    name: '东海',
    enName: 'East China Sea',
    kind: 'sea',
    subType: '中国陆架最宽广的边缘海',
    coord: [124.8, 28.5],
    radiusX: 2.1,
    radiusY: 2.6,
    rotation: 25,
    areaOrDepth: '面积 77万 km² · 平均水深 370m',
    elevationOrDepthM: -370,
    description: '北接黄海，南以广东南澳岛至台湾鹅銮鼻连线接南海，涵盖舟山渔场、钓鱼岛及其附属岛屿与冲绳海槽。'
  },
  {
    id: 'south_china_sea',
    name: '南海（及南海诸岛）',
    enName: 'South China Sea',
    kind: 'sea',
    subType: '中国面积最大、水深最深的近海',
    coord: [114.5, 19.2],
    radiusX: 2.6,
    radiusY: 2.0,
    rotation: 15,
    areaOrDepth: '面积约 350万 km² · 最大水深 5559m',
    elevationOrDepthM: -1212,
    description: '中国四大海域之首，分布着东沙群岛、西沙群岛、中沙群岛和南沙群岛（最南端曾母暗沙），是连接太平洋与印度洋的国际航道枢纽。'
  },
  {
    id: 'taiwan_strait',
    name: '台湾海峡',
    enName: 'Taiwan Strait',
    kind: 'strait',
    subType: '连通东海与南海的战略水道',
    coord: [119.6, 24.3],
    radiusX: 0.7,
    radiusY: 1.3,
    rotation: 32,
    areaOrDepth: '平均宽约 180 km · 平均水深 60m',
    elevationOrDepthM: -60,
    description: '位于福建省与台湾省之间，贯通中国东海与南海的重要海上走廊。'
  },
  {
    id: 'qiongzhou_strait',
    name: '琼州海峡',
    enName: 'Qiongzhou Strait',
    kind: 'strait',
    subType: '中国三大海峡之一（内水海峡）',
    coord: [110.1, 20.15],
    radiusX: 0.55,
    radiusY: 0.25,
    rotation: 8,
    areaOrDepth: '东西长约 80 km · 平均宽 29.5 km',
    elevationOrDepthM: -44,
    description: '位于广东雷州半岛与海南岛之间，沟通北部湾与南海主海域。'
  }
];

export const GEO_DIVIDING_LINES: GeoDividingLine[] = [
  {
    id: 'step_1_2',
    name: '地势第一、二级阶梯分界线',
    subtitle: '昆仑山脉 — 阿尔金山脉 — 祁连山脉 — 横断山脉东缘',
    color: '#F43F5E',
    points: [
      [75.5, 38.2], [79.5, 36.2], [85.0, 36.2], [89.5, 37.8],
      [94.5, 39.3], [98.5, 38.5], [102.5, 36.8], [103.5, 33.2],
      [102.8, 29.8], [101.8, 26.5], [100.2, 24.2]
    ],
    description: '西侧为平均海拔4000米以上的“世界屋脊”青藏高原（第一级阶梯），越过此线向北、向东骤降至海拔1000—2000米的高原与盆地（第二级阶梯），蕴藏巨大水能落差。'
  },
  {
    id: 'step_2_3',
    name: '地势第二、三级阶梯分界线',
    subtitle: '大兴安岭 — 太行山脉 — 巫山 — 雪峰山',
    color: '#FB923C',
    points: [
      [122.8, 52.5], [120.8, 48.5], [118.8, 44.5], [116.5, 41.2],
      [114.6, 39.2], [113.5, 36.0], [111.5, 33.2], [109.9, 30.8],
      [110.8, 28.2], [110.0, 25.8], [108.5, 23.2]
    ],
    description: '西侧为海拔1000—2000米的内蒙古高原、黄土高原、四川盆地、云贵高原，东侧为海拔500米以下的东北平原、华北平原、长江中下游平原与东南丘陵。'
  },
  {
    id: 'qinling_huaihe',
    name: '秦岭—淮河线（中国南北分界线）',
    subtitle: '800mm年等降水量线 · 1月0℃等温线 · 亚热带与暖温带分界',
    color: '#10B981',
    points: [
      [104.2, 33.8], [106.5, 33.9], [108.5, 33.9], [110.8, 33.8],
      [113.2, 32.5], [115.8, 32.6], [118.2, 33.2], [120.3, 34.0]
    ],
    description: '中国自然地理与人文地理最核心的分界线：界定了北方旱地小麦与南方水田水稻、河流冬季有无结冰期、落叶阔叶林与常绿阔叶林。'
  },
  {
    id: 'hu_line',
    name: '胡焕庸线（黑河—腾冲线）',
    subtitle: '中国人口地理与自然生态格局45°对角分界线',
    color: '#FACC15',
    points: [
      [127.52, 50.24], [121.5, 44.5], [115.2, 39.5], [109.5, 34.8],
      [104.5, 30.2], [98.50, 25.02]
    ],
    description: '1935年由地理学家胡焕庸先生提出：北起黑龙江黑河、南至云南腾冲。线东南占国土约43%却承载约94%人口，线西北占国土约57%而人口约6%，与400mm等降水量线高度吻合。'
  },
  {
    id: 'isohyet_400',
    name: '400毫米年等降水量线',
    subtitle: '大兴安岭—张家口—兰州—拉萨—喜马拉雅山东部（农耕与游牧分界）',
    color: '#A855F7',
    points: [
      [121.8, 51.5], [118.5, 44.2], [114.88, 40.76], [109.8, 38.2],
      [103.82, 36.06], [98.5, 33.0], [91.13, 29.66], [94.5, 28.0]
    ],
    description: '中国半湿润区与半干旱区的分界线，也是森林植被与草原植被、中华传统农耕文明与草原游牧文明的天然地理交融带。'
  }
];

export const CROSS_SECTION_PRESETS: CrossSectionPreset[] = [
  {
    id: 'north_30',
    name: '北纬 30° 中国三级阶梯大剖面',
    subtitle: '西藏冈底斯山 → 雅鲁藏布大峡谷 → 横断山脉贡嘎山 → 四川盆地 → 巫山三峡 → 江汉平原 → 杭州湾东海',
    startLabel: '藏西高原 (82°E, 30°N)',
    endLabel: '舟山东海 (122.5°E, 30°N)',
    points: [
      [82.0, 30.0], [88.0, 30.0], [94.5, 30.0], [99.5, 30.0],
      [101.9, 29.6], [104.1, 30.6], [106.5, 29.6], [110.0, 30.8],
      [114.3, 30.5], [118.2, 30.1], [120.2, 30.3], [122.5, 30.0]
    ],
    description: '沿着最富传奇色彩的北纬30°线横切中国全境，直观展现第一级阶梯青藏高原（4500m+）、贡嘎雪山极高山（7556m）、第二级阶梯四川盆地凹陷（450m）、巫山三峡切割以及第三级阶梯长江中下游平原（<50m）的壮阔地势落差！'
  },
  {
    id: 'west_east_axis',
    name: '丝路天山—黄土高原—泰山—黄海剖面',
    subtitle: '帕米尔/天山 → 塔里木盆地 → 吐鲁番洼地(-154m) → 祁连山 → 黄土高原 → 太行山 → 华北平原 → 泰山',
    startLabel: '天山托木尔峰 (79°E, 41.5°N)',
    endLabel: '山东半岛黄海 (122°E, 36.8°N)',
    points: [
      [79.0, 41.5], [83.5, 39.8], [89.3, 42.7], [98.0, 38.6],
      [103.8, 36.1], [109.0, 36.6], [113.8, 37.2], [116.5, 36.5],
      [117.1, 36.26], [122.0, 36.8]
    ],
    description: '横贯中国北方的高差奇观剖面：历经7000米天山、中国陆地最低点吐鲁番艾丁湖（-154m）、祁连山冰川、黄土高原、太行山陡坎，直至华北平原拔地而起的五岳之首泰山。'
  },
  {
    id: 'south_north_axis',
    name: '东经 108° 南北纵贯大剖面',
    subtitle: '内蒙古高原 → 阴山 → 黄土高原 → 渭河平原 → 秦岭太白山 → 大巴山 → 四川盆地 → 云贵高原 → 北部湾南海',
    startLabel: '中蒙边境高原 (108°E, 42.5°N)',
    endLabel: '广西北部湾南海 (108.5°E, 21.0°N)',
    points: [
      [108.0, 42.5], [108.2, 41.1], [108.5, 37.5], [108.9, 34.3],
      [107.8, 33.95], [108.5, 32.0], [107.2, 29.8], [106.7, 26.6],
      [108.3, 22.8], [108.5, 21.0]
    ],
    description: '纵贯中国南北中轴，清晰展示阴山、黄土高原、八百里秦川断陷盆地、秦岭南北分界屏风、四川盆地、贵州喀斯特高原直至南海之滨的层峦叠嶂。'
  },
  {
    id: 'xinjiang_three_mountains',
    name: '新疆“三山夹两盆”经典构造剖面',
    subtitle: '阿尔泰山脉 → 准噶尔盆地 → 天山山脉 → 塔里木盆地 → 昆仑山脉 → 藏北羌塘高原',
    startLabel: '阿勒泰阿尔泰山 (88°E, 48.5°N)',
    endLabel: '藏北羌塘高原 (85°E, 33.5°N)',
    points: [
      [88.0, 48.5], [86.5, 45.4], [85.0, 43.3], [83.5, 39.5],
      [83.8, 36.2], [85.0, 33.5]
    ],
    description: '地理教科书级地形剖面：由北向南依次切过阿尔泰山、准噶尔盆地、天山山脉、塔里木盆地、昆仑山脉直至青藏高原，完美呈现“三山夹两盆”褶皱断块盆山耦合地貌！'
  }
];

export const DRONE_TOURS: DroneTourPreset[] = [
  {
    id: 'yangtze_odyssey',
    name: '《长江万里行·从雪山到东海》',
    subtitle: '唐古拉山源头 → 横断金沙江 → 巴蜀盆地 → 三峡巫山 → 江汉洞庭 → 鄱阳皖江 → 长三角入海口',
    durationSec: 36,
    waypoints: [
      { coord: [91.1, 33.4], title: '1. 长江正源·唐古拉山各拉丹冬', caption: '海拔6621米雪山冰川融水汇聚成沱沱河，开启6300公里万里长江征程。', altitude: 1.4 },
      { coord: [99.8, 27.2], title: '2. 金沙江·横断山脉虎跳峡', caption: '穿行于三江并流深切峡谷，在玉龙雪山与哈巴雪山之间奔腾咆哮。', altitude: 1.2 },
      { coord: [105.8, 29.4], title: '3. 川江巴蜀·四川盆地与两江交汇', caption: '金沙江与岷江在宜宾汇合成长江干流，至重庆朝天门吸纳嘉陵江。', altitude: 1.1 },
      { coord: [110.2, 30.9], title: '4. 巫山天堑·长江三峡与大国重器', caption: '劈开第二、三级阶梯界山巫山，历经瞿塘峡、巫峡、西陵峡与三峡水利枢纽。', altitude: 1.0 },
      { coord: [114.3, 30.5], title: '5. 九省通衢·江汉平原与洞庭鄱阳', caption: '步入辽阔的第三级阶梯，洞庭湖、汉江、鄱阳湖相继汇入，江面浩瀚。', altitude: 1.1 },
      { coord: [121.5, 31.3], title: '6. 大江入海·长三角与崇明东滩', caption: '奔流过南京、镇江、南通与上海，于崇明岛畔浩荡注入东海。', altitude: 1.15 }
    ]
  },
  {
    id: 'yellow_river_tour',
    name: '《黄河九曲·华夏文明摇篮巡礼》',
    subtitle: '巴颜喀拉山源头 → 兰州穿城 → 塞上江南河套几字弯 → 晋陕大峡谷壶口 → 中原地上悬河 → 渤海入海口',
    durationSec: 34,
    waypoints: [
      { coord: [97.2, 34.6], title: '1. 黄河之源·巴颜喀拉山与扎陵鄂陵双湖', caption: '发源于青海省约古宗列盆地，高原湖泊清澈如镜。', altitude: 1.35 },
      { coord: [103.8, 36.1], title: '2. 陇原咽喉·兰州黄河穿城而过', caption: '切穿龙羊峡、刘家峡高山峡谷，成为唯一黄河穿城而过的省会城市。', altitude: 1.15 },
      { coord: [107.8, 40.4], title: '3. 塞上江南·贺兰山与河套大拐弯', caption: '北上银川平原与内蒙古河套平原，在阴山阻挡下形成宏伟的“几”字北翼。', altitude: 1.2 },
      { coord: [110.4, 36.1], title: '4. 晋陕大峡谷·黄土高原与壶口瀑布', caption: '折向南流劈开黄土高原，十里龙槽倾泻而下化作“黄河之心”壶口瀑布。', altitude: 1.1 },
      { coord: [113.6, 34.8], title: '5. 出山入原·桃花峪中下游分界与华北平原', caption: '在潼关受秦岭阻拦东折，出孟津桃花峪后步入华北平原形成世界奇观“地上悬河”。', altitude: 1.1 },
      { coord: [118.9, 37.7], title: '6. 黄蓝交汇·山东东营黄河三角洲入渤海', caption: '每年造陆数千亩，浑黄河水与蔚蓝渤海交汇成壮观分界线。', altitude: 1.15 }
    ]
  },
  {
    id: 'three_steps_roof',
    name: '《世界屋脊至东海·中国三级阶梯穿越》',
    subtitle: '珠穆朗玛峰 → 冈仁波齐与纳木错 → 贡嘎雪山 → 成都平原 → 武夷山与台湾玉山',
    durationSec: 34,
    waypoints: [
      { coord: [86.92, 27.98], title: '1. 地球之巅·喜马拉雅山珠穆朗玛峰', caption: '海拔8848.86米的世界最高峰，傲立于第一级阶梯南缘。', altitude: 1.45 },
      { coord: [90.6, 30.5], title: '2. 雪域天湖·念青唐古拉山与纳木错', caption: '平均海拔4500米以上的青藏高原腹地，雪峰与高原蓝宝石交相辉映。', altitude: 1.35 },
      { coord: [101.88, 29.59], title: '3. 阶梯陡坎·蜀山之王贡嘎山（7556m）', caption: '第一级阶梯向第二级阶梯跌落的剧烈构造带，30公里内高差逾6000米！', altitude: 1.2 },
      { coord: [104.5, 30.5], title: '4. 天府之国·四川紫色盆地', caption: '群山环抱的富庶盆地，都江堰水利工程润泽千里成都平原。', altitude: 1.1 },
      { coord: [117.8, 27.8], title: '5. 东南丘陵·武夷山脉丹霞翠谷', caption: '第三级阶梯典型的东南丘陵地貌，九曲溪环绕丹霞赤壁。', altitude: 1.1 },
      { coord: [120.95, 23.47], title: '6. 宝岛脊梁·台湾海峡与玉山主峰（3952m）', caption: '飞越台湾海峡，俯瞰中国东部最高峰玉山与太平洋海岸。', altitude: 1.2 }
    ]
  },
  {
    id: 'silk_road_northwest',
    name: '《丝绸之路·河西走廊与西域山河》',
    subtitle: '古都长安(西安) → 陇山黄河 → 祁连山河西走廊 → 敦煌月牙泉 → 天山山脉与塔里木盆地',
    durationSec: 32,
    waypoints: [
      { coord: [108.95, 34.26], title: '1. 丝路起点·八百里秦川与古都长安', caption: '南依秦岭、北临渭河，丝绸之路自此向西北万里延伸。', altitude: 1.15 },
      { coord: [100.5, 38.8], title: '2. 河西走廊·祁连雪山与张掖七彩丹霞', caption: '南靠海拔5000米祁连山冰川、北临巴丹吉林沙漠的千年绿洲黄金通道。', altitude: 1.2 },
      { coord: [94.68, 40.14], title: '3. 大漠敦煌·玉门关与阳关', caption: '出河西走廊西端，踏入浩瀚西域门户。', altitude: 1.2 },
      { coord: [88.3, 43.8], title: '4. 天山明珠·博格达峰与吐鲁番洼地', caption: '北望5445米天山博格达雪峰，南俯海拔-154米的吐鲁番艾丁湖，极高与极低在此同框！', altitude: 1.25 },
      { coord: [81.5, 41.2], title: '5. 三山夹两盆·塔里木河与天山大峡谷', caption: '俯瞰天山、塔里木盆地与昆仑山交织的壮美西域大地。', altitude: 1.35 }
    ]
  }
];
