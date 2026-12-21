/*
 * 山海有约 · 矿大物理08-4班同学地图
 * ------------------------------------------------
 * 日常维护只需要改这个文件。
 *
 * cities：城市及地图排布
 *   lon / lat    真实经纬度（页面会投影成地图上的小圆点）
 *   anchor       [x, y] 头像徽章在这张 390 × 480 地图上的中心位置；
 *                与真实位置不同的时候，页面会自动画一条引导线。
 *   label        "top" 或 "bottom"，城市名牌在头像组的上方或下方。
 *   routeVia     可选 [x, y]：自定义虚线引导的二阶贝塞尔控制点（拥挤区域绕行用）。
 *   verse        点开同学明信片时展示的一句话。
 *
 * members：同学名单（当前发布 21 人；其他人头像已备好在 archive/）
 *   新增时把 city 设为 cities 中的 id、published 设为 true，
 *   avatar 指向 192px 小图（地图与名册），large 指向 384px 大图（明信片按需加载）。
 *   执行 `python tools/optimize_avatars.py` 会自动从 archive 原图生成两套 WebP。
 */
window.CLASS_MAP_DATA = {
  meta: {
    className: "矿大物理08-4班",
    schoolLine: "PHYSICS · CLASS 08-4",
    title: "山海有约",
    kicker: "同窗分布图",
    tagline: "散作满天星，各自有山海。",
    totalMembers: 25
  },

  cities: [
    {
      id: "xining", name: "西宁", region: "青海 · 西宁", shortRegion: "青海",
      lon: 101.7782, lat: 36.6171, anchor: [137, 151], label: "bottom",
      verse: "高原风起，日光落满长街。"
    },
    {
      id: "ledu", name: "乐都", region: "青海 · 乐都", shortRegion: "青海",
      lon: 102.4017, lat: 36.4821, anchor: [119, 226], label: "bottom",
      verse: "河湟谷地，彩陶故里听风吟。"
    },
    {
      id: "jiamusi", name: "佳木斯", region: "黑龙江 · 佳木斯", shortRegion: "黑龙江",
      lon: 130.3616, lat: 46.8096, anchor: [360, 84], label: "top",
      verse: "东极晨光，先照进松花江畔。"
    },
    {
      id: "dezhou", name: "德州", region: "山东 · 德州", shortRegion: "山东",
      lon: 116.3593, lat: 37.4396, anchor: [240, 94], label: "top",
      verse: "运河穿城，晨光里飘着扒鸡香。"
    },
    {
      id: "panzhihua", name: "攀枝花", region: "四川 · 攀枝花", shortRegion: "四川",
      lon: 101.7186, lat: 26.5823, anchor: [135, 345], label: "bottom",
      verse: "阳光正好，山河都是暖色。"
    },
    {
      id: "yantai", name: "烟台", region: "山东 · 烟台", shortRegion: "山东",
      lon: 121.4479, lat: 37.4638, anchor: [285, 143], label: "top",
      verse: "海风有信，浪花写下归期。"
    },
    {
      id: "xian", name: "西安", region: "陕西 · 西安", shortRegion: "陕西",
      lon: 108.9398, lat: 34.3416, anchor: [207, 146], label: "bottom",
      verse: "长安月色，穿过千年城墙。"
    },
    {
      id: "shantou", name: "汕头", region: "广东 · 汕头", shortRegion: "广东",
      lon: 116.6819, lat: 23.3541, anchor: [277, 406], label: "bottom",
      verse: "潮声入夜，一盏工夫茶慢慢喝。"
    },
    {
      id: "shanghai", name: "上海", region: "上海", shortRegion: "上海",
      lon: 121.4737, lat: 31.2304, anchor: [340, 261], label: "bottom",
      verse: "霓虹与江风，都奔向远方。"
    },
    {
      id: "suzhou", name: "苏州", region: "江苏 · 苏州", shortRegion: "江苏",
      lon: 120.5853, lat: 31.2989, anchor: [344, 193], label: "bottom",
      verse: "小桥流水，把日子过成园林。"
    },
    {
      id: "xuzhou", name: "徐州", region: "江苏 · 徐州", shortRegion: "江苏",
      lon: 117.1848, lat: 34.2618, anchor: [252, 195], label: "bottom",
      verse: "楚风汉韵，云龙湖畔慢看夕阳。"
    },
    {
      id: "nanjing", name: "南京", region: "江苏 · 南京", shortRegion: "江苏",
      lon: 118.7969, lat: 32.0603, anchor: [250, 303], label: "bottom",
      verse: "六朝烟雨，梧桐深处是金陵。"
    },
    {
      id: "quanzhou", name: "泉州", region: "福建 · 泉州", shortRegion: "福建",
      lon: 118.6757, lat: 24.8685, anchor: [331, 406], label: "bottom",
      verse: "刺桐花开，古港的风还在讲故事。"
    },
    {
      id: "chengdu", name: "成都", region: "四川 · 成都", shortRegion: "四川",
      lon: 104.0665, lat: 30.5723, anchor: [195, 345], label: "bottom", routeVia: [158, 260],
      verse: "烟火慢煮，天府自有闲适。"
    },
    {
      id: "kuerle", name: "库尔勒", region: "新疆 · 库尔勒", shortRegion: "新疆",
      lon: 86.1453, lat: 41.7643, anchor: [80, 132], label: "bottom",
      verse: "孔雀河畔，梨香飘过天山南麓。"
    },
    {
      id: "hefei", name: "合肥", region: "安徽 · 合肥", shortRegion: "安徽",
      lon: 117.2272, lat: 31.8206, anchor: [295, 332], label: "bottom",
      verse: "江淮之间，庐州月色正温柔。"
    },
    {
      id: "changchun", name: "长春", region: "吉林 · 长春", shortRegion: "吉林",
      lon: 125.3245, lat: 43.8868, anchor: [330, 122], label: "bottom",
      verse: "北国春城，净月潭畔风也温柔。"
    },
    {
      id: "shenzhen", name: "深圳", region: "广东 · 深圳", shortRegion: "广东",
      lon: 114.0579, lat: 22.5431, anchor: [347, 332], label: "bottom",
      verse: "南海之滨，鹏城灯火与潮共生。"
    },
    {
      id: "chongqing", name: "重庆", region: "重庆", shortRegion: "重庆",
      lon: 106.5516, lat: 29.5630, anchor: [206, 245], label: "bottom",
      verse: "两江交汇，山城灯火层层入云。"
    }
  ],

  members: [
    { id: "yang-zhen", no: 1, name: "杨珍", city: "xining", avatar: "assets/avatars/thumb/yang-zhen-192.webp", large: "assets/avatars/large/yang-zhen-384.webp", published: true },
    { id: "tang-zhanyuan", no: 2, name: "唐占远", city: "jiamusi", avatar: "assets/avatars/thumb/tang-zhanyuan-192.webp", large: "assets/avatars/large/tang-zhanyuan-384.webp", published: true },
    { id: "lan-bo", no: 3, name: "兰波", city: "panzhihua", avatar: "assets/avatars/thumb/lan-bo-192.webp", large: "assets/avatars/large/lan-bo-384.webp", published: true },
    { id: "liu-xiaoyang", no: 4, name: "刘晓阳", city: "yantai", avatar: "assets/avatars/thumb/liu-xiaoyang-192.webp", large: "assets/avatars/large/liu-xiaoyang-384.webp", published: true },
    { id: "liu-hongkai", no: 5, name: "刘宏恺", city: "shantou", avatar: "assets/avatars/thumb/liu-hongkai-192.webp", large: "assets/avatars/large/liu-hongkai-384.webp", published: true, sourceRemark: "刘洪凯" },
    { id: "huang-yijia", no: 6, name: "黄逸佳", city: "shanghai", avatar: "assets/avatars/thumb/huang-yijia-192.webp", large: "assets/avatars/large/huang-yijia-384.webp", published: true },
    { id: "li-zhimin", no: 7, name: "李志敏", city: "suzhou", avatar: "assets/avatars/thumb/li-zhimin-192.webp", large: "assets/avatars/large/li-zhimin-384.webp", published: true },
    { id: "cuan-zhenyi", no: 8, name: "爨振翼", city: "shanghai", avatar: "assets/avatars/thumb/cuan-zhenyi-192.webp", large: "assets/avatars/large/cuan-zhenyi-384.webp", published: true },
    { id: "wu-qinfeng", no: 9, name: "吴钦峰", city: "quanzhou", avatar: "assets/avatars/thumb/wu-qinfeng-192.webp", large: "assets/avatars/large/wu-qinfeng-384.webp", published: true },
    { id: "xiong-wenjun", no: 10, name: "熊文浚", city: "suzhou", avatar: "assets/avatars/thumb/xiong-wenjun-192.webp", large: "assets/avatars/large/xiong-wenjun-384.webp", published: true },
    { id: "qin-yushun", no: 11, name: "秦毓顺", city: "chengdu", avatar: "assets/avatars/thumb/qin-yushun-192.webp", large: "assets/avatars/large/qin-yushun-384.webp", published: true },
    { id: "hu-jing", no: 12, name: "胡京", city: "xuzhou", avatar: "assets/avatars/thumb/hu-jing-192.webp", large: "assets/avatars/large/hu-jing-384.webp", published: true },
    { id: "su-zikang", no: 13, name: "苏子康", city: "nanjing", avatar: "assets/avatars/thumb/su-zikang-192.webp", large: "assets/avatars/large/su-zikang-384.webp", published: true },
    { id: "zhang-haibing", no: 14, name: "张海兵", city: "xian", avatar: "assets/avatars/thumb/zhang-haibing-192.webp", large: "assets/avatars/large/zhang-haibing-384.webp", published: true },
    { id: "tong-lingling", no: 15, name: "童岭岭", city: "ledu", avatar: "assets/avatars/thumb/tong-lingling-192.webp", large: "assets/avatars/large/tong-lingling-384.webp", published: true, sourceRemark: "童玲玲" },
    { id: "wang-xiaojun", no: 16, name: "王晓军", city: "dezhou", avatar: "assets/avatars/thumb/wang-xiaojun-192.webp", large: "assets/avatars/large/wang-xiaojun-384.webp", published: true },
    { id: "jun", no: 17, name: "赵军", city: "kuerle", avatar: "assets/avatars/thumb/jun-192.webp", large: "assets/avatars/large/jun-384.webp", published: true, sourceRemark: "军" },
    { id: "feng-yaoyao", no: 18, name: "冯耀耀", city: "hefei", avatar: "assets/avatars/thumb/feng-yaoyao-192.webp", large: "assets/avatars/large/feng-yaoyao-384.webp", published: true },
    { id: "zhang-bairui", no: 19, name: "张柏瑞", city: "changchun", avatar: "assets/avatars/thumb/zhang-bairui-192.webp", large: "assets/avatars/large/zhang-bairui-384.webp", published: true },
    { id: "yin", no: 20, name: "李科明", city: "shenzhen", avatar: "assets/avatars/thumb/yin-192.webp", large: "assets/avatars/large/yin-384.webp", published: true, sourceRemark: "饮" },
    { id: "liu-yingjie", no: 21, name: "刘英杰", city: "chongqing", avatar: "assets/avatars/thumb/liu-yingjie-192.webp", large: "assets/avatars/large/liu-yingjie-384.webp", published: true }
  ]
};
