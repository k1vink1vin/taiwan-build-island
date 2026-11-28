// 台灣建設島的資料
// 年份為整理用的概略值，若有錯誤歡迎發 PR 修正。

// zone：同縣市同類的建設會集中在同一個「園區」
export const CATEGORIES = {
  rail:      { name: '軌道建設', zone: '捷運鐵道園區',   color: '#e4572e' },
  transport: { name: '交通建設', zone: '交通園區',       color: '#2e86ab' },
  public:    { name: '公共建築', zone: '公共建設園區',   color: '#6f9a2f' },
  commerce:  { name: '商場商辦', zone: '商業園區',       color: '#e0a21b' },
  tech:      { name: '半導體科技', zone: '半導體科技園區', color: '#5b6bd6' },
  energy:    { name: '能源水利', zone: '能源水利園區',   color: '#1aa39a' },
  landmark:  { name: '地標',     zone: '地標園區',       color: '#a66bd1' },
};

export const GOV = {
  central: { name: '中央', color: '#1f4f99' },
  local:   { name: '縣市', color: '#2f9e57' },
  private: { name: '民間', color: '#8a6d3b' },
};

// ───── 縣市（每一座都是自己的小島國） ─────
// lon/lat：島在地圖上的大概位置（離島有往本島拉近）
// ground：地面顏色  flag：國旗／國界顏色  biome：地貌風格  short：旗子上的字
export const COUNTIES = [
  { id: 'KEE', name: '基隆市', short: '基隆', lon: 121.76, lat: 25.15, ground: '#9fc58a', flag: '#1d6fb8', biome: 'harbor' },
  { id: 'TPE', name: '臺北市', short: '北市', lon: 121.56, lat: 25.06, ground: '#b5d39a', flag: '#c8102e', biome: 'metro' },
  { id: 'NTP', name: '新北市', short: '新北', lon: 121.38, lat: 24.98, ground: '#a3cf8c', flag: '#0a8f5a', biome: 'city' },
  { id: 'TYN', name: '桃園市', short: '桃園', lon: 121.18, lat: 24.93, ground: '#bcd68f', flag: '#e2731c', biome: 'city' },
  { id: 'HSZ', name: '新竹市', short: '竹市', lon: 120.94, lat: 24.82, ground: '#b9d4a2', flag: '#3a5bbf', biome: 'city' },
  { id: 'HSQ', name: '新竹縣', short: '竹縣', lon: 121.12, lat: 24.70, ground: '#99c27a', flag: '#4c9a2a', biome: 'hills' },
  { id: 'MIA', name: '苗栗縣', short: '苗栗', lon: 120.86, lat: 24.50, ground: '#93be76', flag: '#b5651d', biome: 'hills' },
  { id: 'TXG', name: '臺中市', short: '中市', lon: 120.70, lat: 24.18, ground: '#b0d28f', flag: '#00a19a', biome: 'metro' },
  { id: 'CHA', name: '彰化縣', short: '彰化', lon: 120.48, lat: 23.98, ground: '#c4d989', flag: '#d4a017', biome: 'farm' },
  { id: 'NAN', name: '南投縣', short: '南投', lon: 120.98, lat: 23.82, ground: '#7fae67', flag: '#2b7a4b', biome: 'mountain' },
  { id: 'YUN', name: '雲林縣', short: '雲林', lon: 120.38, lat: 23.72, ground: '#cddc8a', flag: '#7a9a01', biome: 'farm' },
  { id: 'CYI', name: '嘉義市', short: '嘉市', lon: 120.58, lat: 23.50, ground: '#bfd79c', flag: '#c2185b', biome: 'city' },
  { id: 'CYQ', name: '嘉義縣', short: '嘉縣', lon: 120.33, lat: 23.42, ground: '#c2d78e', flag: '#5e35b1', biome: 'farm' },
  { id: 'TNN', name: '臺南市', short: '南市', lon: 120.28, lat: 23.05, ground: '#d0d896', flag: '#e0522b', biome: 'city' },
  { id: 'KHH', name: '高雄市', short: '高雄', lon: 120.36, lat: 22.68, ground: '#b4d495', flag: '#0078c8', biome: 'metro' },
  { id: 'PIF', name: '屏東縣', short: '屏東', lon: 120.62, lat: 22.40, ground: '#a9d17f', flag: '#ef8a00', biome: 'tropical' },
  { id: 'TTT', name: '臺東縣', short: '臺東', lon: 121.12, lat: 22.92, ground: '#93c07c', flag: '#00838f', biome: 'coast' },
  { id: 'HUA', name: '花蓮縣', short: '花蓮', lon: 121.50, lat: 23.75, ground: '#86b56f', flag: '#1565c0', biome: 'mountain' },
  { id: 'ILA', name: '宜蘭縣', short: '宜蘭', lon: 121.74, lat: 24.62, ground: '#a7d08b', flag: '#2e7d32', biome: 'farm' },
  { id: 'PEN', name: '澎湖縣', short: '澎湖', lon: 119.62, lat: 23.55, ground: '#d6cf9c', flag: '#4a6fa5', biome: 'basalt', outlying: true },
  { id: 'KIN', name: '金門縣', short: '金門', lon: 119.30, lat: 24.55, ground: '#c9d39a', flag: '#b71c1c', biome: 'minnan', outlying: true },
  { id: 'LIE', name: '連江縣', short: '馬祖', lon: 119.98, lat: 25.75, ground: '#b3c99a', flag: '#37474f', biome: 'stone', outlying: true },
];

// ───── 中央路網（把各縣市串起來） ─────
// kind: hsr 高鐵 / tra 台鐵 / freeway 國道 / road 省道 / mrt 捷運
export const NETWORK = [
  { id: 'hsr', name: '台灣高鐵', kind: 'hsr', since: 2007,
    counties: ['TPE', 'NTP', 'TYN', 'HSQ', 'MIA', 'TXG', 'CHA', 'YUN', 'CYQ', 'TNN', 'KHH'] },
  { id: 'tra', name: '台鐵環島鐵路', kind: 'tra', since: 1991, loop: true,
    counties: ['KEE', 'TPE', 'NTP', 'TYN', 'HSZ', 'MIA', 'TXG', 'CHA', 'YUN', 'CYI', 'TNN', 'KHH', 'PIF', 'TTT', 'HUA', 'ILA'] },
  { id: 'fwy1', name: '國道 1 號', kind: 'freeway', since: 1978,
    counties: ['KEE', 'TPE', 'NTP', 'TYN', 'HSQ', 'MIA', 'TXG', 'CHA', 'YUN', 'CYQ', 'TNN', 'KHH'] },
  { id: 'fwy3', name: '國道 3 號（福爾摩沙高速公路）', kind: 'freeway', since: 2004, off: 7,
    counties: ['KEE', 'NTP', 'TYN', 'HSQ', 'MIA', 'TXG', 'NAN', 'YUN', 'CYQ', 'TNN', 'KHH', 'PIF'] },
  { id: 'fwy5', name: '國道 5 號', kind: 'freeway', since: 2006, counties: ['TPE', 'ILA'] },
  { id: 'fwy6', name: '國道 6 號', kind: 'freeway', since: 2009, counties: ['TXG', 'NAN'] },
  { id: 't9', name: '台 9 線（花東・南迴）', kind: 'road', since: 1950, counties: ['HUA', 'TTT', 'PIF'] },
];

// 離島的航線與渡輪
export const SEA_AIR = [
  { kind: 'air', from: 'TPE', to: 'KIN', name: '台北—金門航線' },
  { kind: 'air', from: 'TPE', to: 'LIE', name: '台北—馬祖航線' },
  { kind: 'air', from: 'KHH', to: 'PEN', name: '高雄—澎湖航線' },
  { kind: 'air', from: 'TXG', to: 'KIN', name: '台中—金門航線' },
  { kind: 'ferry', from: 'CYQ', to: 'PEN', name: '布袋—馬公航線' },
  { kind: 'ferry', from: 'KEE', to: 'LIE', name: '基隆—馬祖（臺馬輪）' },
];

// ───── 建設 ─────
// county：所在縣市  gov：主辦（中央／縣市／民間）
// route：中央的線狀工程，畫成路網的一段（沒有建地）
//   { counties: [...] } 新路線；{ on: 路網id, from, to } 路網上的一段
const BASE = [
  // 中央路網上的工程
  { id: 'tymrt', name: '桃園機場捷運', cat: 'rail', gov: 'central', county: 'TYN', start: 2006, end: 2017,
    route: { kind: 'mrt', color: '#8246af', counties: ['TPE', 'NTP', 'TYN'] },
    desc: '從台北車站經新北到桃園機場與中壢的捷運，2017 年通車，台北車站可以預辦登機。' },
  { id: 'nanhui', name: '南迴鐵路電氣化', cat: 'rail', gov: 'central', county: 'TTT', start: 2013, end: 2020,
    route: { on: 'tra', from: 'PIF', to: 'TTT', style: 'electrify' },
    desc: '台鐵環島最後一段沒有電氣化的路段，2020 年完成，從此可以搭電聯車環島一圈。' },
  { id: 'suhua', name: '台 9 線蘇花改', cat: 'transport', gov: 'central', county: 'HUA', start: 2011, end: 2020,
    route: { kind: 'road', counties: ['ILA', 'HUA'], style: 'tunnel' },
    desc: '用長隧道和橋梁避開容易坍方的蘇花公路舊路段，2020 年全線通車，宜蘭到花蓮更安全。' },
  { id: 'wuyang', name: '國道 1 號五股楊梅高架', cat: 'transport', gov: 'central', county: 'NTP', start: 2009, end: 2013,
    route: { on: 'fwy1', from: 'NTP', to: 'TYN', style: 'upperdeck' },
    desc: '在國道 1 號上方再蓋一層約 40 公里的高架道路，2013 年通車，紓解北部塞車。' },
  { id: 'hsr_pt', name: '高鐵延伸屏東', cat: 'rail', gov: 'central', county: 'PIF', start: 2024, end: null,
    route: { kind: 'hsr', counties: ['KHH', 'PIF'] },
    desc: '把高鐵從左營往南延伸到屏東的計畫，已經核定，工程推動中。時程請以官方公告為準。' },

  // ── 臺北市 ──
  { id: 'xinyi', cab: 'tpe', name: '台北捷運信義線', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#e3002c', underground: true, start: 2006, end: 2013,
    desc: '淡水信義線的東段，從中正紀念堂延伸到象山，2013 年通車。' },
  { id: 'songshan', cab: 'tpe', name: '台北捷運松山線', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#008659', underground: true, start: 2008, end: 2014,
    desc: '松山新店線的北段，沿南京東路到松山車站，2014 年通車。' },
  { id: 'wanda', cab: 'tpe', name: '台北捷運萬大線', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#a1d884', underground: true, start: 2014, end: null,
    desc: '從中正紀念堂經萬華、中和到土城、樹林的地下捷運，施工中，第一期預計 2027 年完工、2027 年底到 2028 年通車。' },
  { id: 'hsr_ng', name: '高鐵南港站', cat: 'rail', gov: 'central', county: 'TPE', type: 'hsrstation', start: 2011, end: 2016,
    desc: '高鐵往北延伸的終點站，和台鐵、捷運共構，2016 年啟用。' },
  { id: 'tpac', name: '臺北表演藝術中心', cat: 'public', gov: 'local', county: 'TPE', type: 'tpac', start: 2012, end: 2022,
    desc: '大都會建築事務所（OMA）設計，方形主體插進一顆圓球（球劇場）和一個藍盒子，2022 年全館啟用。' },
  { id: 'tmc', name: '臺北流行音樂中心', cat: 'public', gov: 'local', county: 'TPE', type: 'tmc', start: 2015, end: 2020,
    desc: '在南港的流行音樂展演場館，有可以容納五千人的表演廳，2020 年啟用。' },
  { id: 'dome', name: '臺北大巨蛋', cat: 'public', gov: 'local', county: 'TPE', type: 'dome', start: 2011, end: 2023,
    desc: '可以容納約 4 萬人的室內棒球場，2023 年底啟用。' },
  { id: 'taozhu', name: '陶朱隱園', cat: 'landmark', gov: 'private', county: 'TPE', type: 'taozhu', start: 2013, end: 2018,
    desc: '每層樓都旋轉一點，像 DNA 雙螺旋一樣扭轉的住宅大樓，陽台上種滿植物。' },
  { id: 'nanshan', name: '台北南山廣場', cat: 'commerce', gov: 'private', county: 'TPE', type: 'nanshan', start: 2014, end: 2018,
    desc: '高 272 公尺，造型取自「門」，在台北 101 旁邊，2018 年完工。' },

  // ── 新北市 ──
  { id: 'circular', cab: 'circular', name: '台北捷運環狀線（第一階段）', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#fedb00', start: 2009, end: 2020,
    desc: '從新店大坪林到新北產業園區的中運量高架捷運，2020 年通車。' },
  { id: 'sanying', cab: 'sanying', name: '新北捷運三鶯線', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#77c4e0', start: 2016, end: 2026,
    desc: '從頂埔到三峽、鶯歌，再延伸到桃園八德的高架捷運，2026 年 6 月 30 日通車。' },
  { id: 'danhai', name: '淡海輕軌', cat: 'rail', gov: 'local', county: 'NTP', type: 'lrt', line: '#3fa9c9', start: 2014, end: 2018,
    desc: '新北市的第一條輕軌，綠山線在 2018 年通車，藍海線第一期在 2020 年通車。' },
  { id: 'ankeng', name: '安坑輕軌', cat: 'rail', gov: 'local', county: 'NTP', type: 'lrt', line: '#c39b6a', viaduct: true, start: 2016, end: 2023,
    desc: '連接新店安坑和十四張的輕軌，2023 年通車，有一段高架經過山區。' },
  { id: 'danjiang', name: '淡江大橋', cat: 'transport', gov: 'central', county: 'NTP', type: 'danjiang', start: 2019, end: 2026,
    desc: '跨越淡水河口的單塔斜張橋，設計者是建築師札哈・哈蒂（Zaha Hadid），2026 年 5 月 12 日通車。' },

  // ── 桃園市 ──
  { id: 't3', name: '桃園機場第三航廈', cat: 'transport', gov: 'central', county: 'TYN', type: 'airport', start: 2020, end: null,
    desc: '桃園機場的新航廈，北登機廊廳已經啟用，主航廈施工中。' },

  // ── 新竹市 ──
  { id: 'hcbaseball', name: '新竹市立棒球場（整建）', cat: 'public', gov: 'local', county: 'HSZ', type: 'ballpark', start: 2019, end: 2022,
    desc: '把舊的新竹棒球場整個翻新，2022 年重新啟用，成為職棒球隊的主場。' },

  // ── 苗栗縣 ──
  { id: 'hsr_ml', name: '高鐵苗栗站', cat: 'rail', gov: 'central', county: 'MIA', type: 'hsrstation', start: 2012, end: 2015,
    desc: '2015 年底啟用的高鐵新站之一，在後龍。' },
  { id: 'hakka', name: '臺灣客家文化館', cat: 'public', gov: 'central', county: 'MIA', type: 'hakka', start: 2008, end: 2012,
    desc: '在苗栗銅鑼的國家級客家文化館，2012 年開館。' },

  // ── 臺中市 ──
  { id: 'tcmrt', cab: 'tc', name: '台中捷運綠線', cat: 'rail', gov: 'local', county: 'TXG', type: 'metro', line: '#88c440', start: 2009, end: 2021,
    desc: '從北屯到高鐵台中站的高架捷運，2021 年正式通車，是台中的第一條捷運。' },
  { id: 'tcstation', name: '台中鐵路高架化・新台中車站', cat: 'rail', gov: 'central', county: 'TXG', type: 'tcstation', start: 2009, end: 2016,
    desc: '新的高架台中車站在 2016 年啟用，旁邊的紅磚舊車站完整保留下來。' },
  { id: 'tcring', name: '國道 4 號台中環線（豐原潭子段）', cat: 'transport', gov: 'central', county: 'TXG', type: 'interchange', start: 2015, end: null,
    desc: '國道 4 號往東延伸，成為台中環線的一部分。完工時程請以官方公告為準。' },
  { id: 'nto', name: '臺中國家歌劇院', cat: 'public', gov: 'local', county: 'TXG', type: 'opera', start: 2009, end: 2016,
    desc: '伊東豊雄設計，用曲牆工法做出像洞穴一樣的「美聲涵洞」，2016 年開幕。' },
  { id: 'greenlib', name: '臺中綠美圖', cat: 'public', gov: 'local', county: 'TXG', type: 'greenlib', start: 2020, end: 2025,
    desc: '臺中市立圖書館總館和美術館的複合館，妹島和世與西澤立衛（SANAA）設計，2025 年開館。' },

  // ── 彰化縣 ──
  { id: 'hsr_ch', name: '高鐵彰化站', cat: 'rail', gov: 'central', county: 'CHA', type: 'hsrstation', start: 2012, end: 2015,
    desc: '2015 年底啟用的高鐵新站之一，在田中，四周都是稻田。' },

  // ── 南投縣 ──
  { id: 'xiangshan', name: '日月潭向山遊客中心', cat: 'public', gov: 'central', county: 'NAN', type: 'xiangshan', start: 2009, end: 2011,
    desc: '團紀彥設計的清水模建築，兩道長長的量體伸向日月潭，屋頂可以散步。' },

  // ── 雲林縣 ──
  { id: 'hsr_yl', name: '高鐵雲林站', cat: 'rail', gov: 'central', county: 'YUN', type: 'hsrstation', start: 2012, end: 2015,
    desc: '2015 年底啟用的高鐵新站之一，在虎尾。' },

  // ── 嘉義市 ──
  { id: 'cyelev', name: '嘉義市區鐵路高架化', cat: 'rail', gov: 'central', county: 'CYI', type: 'elevated', start: 2021, end: null,
    desc: '把嘉義市區的台鐵改成高架，施工中。' },

  // ── 嘉義縣 ──
  { id: 'npm_south', name: '故宮南部院區', cat: 'public', gov: 'central', county: 'CYQ', type: 'palace', start: 2011, end: 2015,
    desc: '主建築造型取自水墨的「濃墨、飛白、渲染」，前面有湖和九曲橋，2015 年開館。' },
  { id: 'heel', name: '高跟鞋教堂', cat: 'landmark', gov: 'central', county: 'CYQ', type: 'heel', start: 2015, end: 2016,
    desc: '用藍色玻璃做成的大高跟鞋，在布袋鹽田旁邊，2016 年完工。' },

  // ── 臺南市 ──
  { id: 'tnunder', name: '台南鐵路地下化', cat: 'rail', gov: 'central', county: 'TNN', type: 'tnstation', start: 2018, end: null,
    desc: '把台南市區的台鐵移到地下，施工中。旁邊的白色台南舊車站保留下來。' },
  { id: 'nmth', name: '國立臺灣歷史博物館', cat: 'public', gov: 'central', county: 'TNN', type: 'nmth', start: 2007, end: 2011,
    desc: '台灣第一座國家級的歷史博物館，在台江濕地旁邊，2011 年開館。' },
  { id: 'tnam2', name: '臺南市美術館二館', cat: 'public', gov: 'local', county: 'TNN', type: 'tnam', start: 2016, end: 2019,
    desc: '坂茂設計，白色方盒子上方有一大片像鳳凰花的五角形碎形屋頂，2019 年開館。' },
  { id: 'river', name: '台南河樂廣場', cat: 'landmark', gov: 'local', county: 'TNN', type: 'riverplaza', start: 2016, end: 2020,
    desc: '把舊的中國城購物中心拆掉，留下結構骨架，改成可以玩水的親水廣場，2020 年開放。' },

  // ── 高雄市 ──
  { id: 'khlrt', name: '高雄環狀輕軌', cat: 'rail', gov: 'local', county: 'KHH', type: 'lrt', line: '#7cc142', nowire: true, start: 2013, end: 2024,
    desc: '台灣第一條輕軌，用超級電容充電所以沒有架空電線，2015 年第一階段通車，2024 年完成整個環狀線。' },
  { id: 'gangshan', cab: 'kh', name: '高雄捷運岡山路竹延伸線（一期）', cat: 'rail', gov: 'local', county: 'KHH', type: 'metro', line: '#e2231a', start: 2017, end: 2024,
    desc: '紅線往北延伸到岡山，第一期 2024 年通車，後續路段施工中。' },
  { id: 'khunder', name: '高雄鐵路地下化・新高雄車站', cat: 'rail', gov: 'central', county: 'KHH', type: 'khstation', start: 2006, end: 2018,
    desc: '2018 年完成鐵路地下化，地面變成綠園道。新車站有大型屋頂，帝冠式舊車站保留在旁邊。' },
  { id: 'khport', name: '高雄港第七貨櫃中心', cat: 'transport', gov: 'central', county: 'KHH', type: 'port', start: 2016, end: 2024,
    desc: '高雄港洲際貨櫃中心第二期，有自動化碼頭，2024 年開始營運。' },
  { id: 'weiwuying', name: '衛武營國家藝術文化中心', cat: 'public', gov: 'central', county: 'KHH', type: 'weiwuying', start: 2010, end: 2018,
    desc: '麥肯諾（Mecanoo）設計，靈感來自榕樹，一大片連續的波浪屋頂下面是開放的榕樹廣場，2018 年開幕。' },
  { id: 'kpmc', name: '高雄流行音樂中心', cat: 'public', gov: 'local', county: 'KHH', type: 'kpmc', start: 2013, end: 2021,
    desc: '在高雄港邊，有六角形的「珊瑚礁群」、「海音館」和兩座塔，2021 年全區啟用。' },
  { id: 'khexpo', name: '高雄展覽館', cat: 'public', gov: 'central', county: 'KHH', type: 'exhibit', start: 2011, end: 2014,
    desc: '在港邊的會展中心，屋頂是波浪的造型，2014 年啟用。' },
  { id: 'khlib', name: '高雄市立圖書館總館', cat: 'public', gov: 'local', county: 'KHH', type: 'khlib', start: 2011, end: 2014,
    desc: '用懸吊結構蓋成的「樹屋」圖書館，有綠色的屋頂花園，2014 年開館。' },
  { id: 'khcruise', name: '高雄港埠旅運中心', cat: 'landmark', gov: 'central', county: 'KHH', type: 'cruise', start: 2014, end: 2023,
    desc: '港邊的郵輪碼頭和港務大樓，白色流線造型像鯨魚，2023 年啟用。' },

  // ── 屏東縣 ──
  { id: 'ptlib', name: '屏東縣立圖書館總館', cat: 'public', gov: 'local', county: 'PIF', type: 'ptlib', start: 2017, end: 2020,
    desc: '把舊圖書館改造成在千禧公園裡的玻璃盒子，四周都是大樹，2020 年開館。' },

  // ── 臺東縣 ──
  { id: 'tiehua', name: '鐵花村音樂聚落', cat: 'landmark', gov: 'private', county: 'TTT', type: 'tiehua', start: 2010, end: 2010,
    desc: '在舊鐵道宿舍旁的音樂聚落，晚上會點亮熱氣球燈籠，2010 年開幕。' },

  // ── 宜蘭縣 ──
  { id: 'lanyang', name: '蘭陽博物館', cat: 'public', gov: 'local', county: 'ILA', type: 'lanyang', start: 2007, end: 2010,
    desc: '造型取自北關海岸的單面山，一邊緩一邊陡，2010 年開館。' },

  // ── 基隆市 ──
  { id: 'kltower', name: '基隆塔', cat: 'landmark', gov: 'local', county: 'KEE', type: 'kltower', start: 2020, end: 2023,
    desc: '連接市區和中正公園的觀景塔和空橋，可以看到基隆港。開放年份請以官方資料為準。' },

  // ── 金門縣 ──
  { id: 'kinmen', name: '金門大橋', cat: 'transport', gov: 'central', county: 'KIN', type: 'kinmenbridge', start: 2011, end: 2022,
    desc: '連接大金門和小金門的跨海大橋，全長約 5.4 公里，2022 年通車。' },
];

// ───── 商場、商辦、科技廠房與更多建設 ─────
// mall: { style: 'box' | 'outlet' | 'lifestyle', color, sign }
// tower: { h, color, crown: 'flat' | 'spire' | 'slant' | 'step' }
// planned: true 表示還在規劃、尚未動工
const MORE = [
  // ── 臺北市 ──
  { id: 'uni', name: '統一時代百貨（原台北阪急）', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'box', color: '#c9b79c', sign: '統一時代' }, start: 2008, end: 2011,
    desc: '信義區的百貨公司，2011 年以台北阪急開幕，之後改名統一時代百貨。' },
  { id: 'breeze_sg', name: '微風松高', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'box', color: '#d8d2c4', sign: 'BREEZE' }, start: 2012, end: 2014,
    desc: '信義區松高路上的百貨，2014 年開幕。' },
  { id: 'a13', name: '遠東百貨信義 A13', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'lifestyle', color: '#b9c3c9', sign: 'A13' }, start: 2015, end: 2019,
    desc: '信義計畫區 A13 基地的遠東百貨，2019 年開幕，頂樓有空中花園。' },
  { id: 'eslite_nx', name: '誠品生活南西', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'box', color: '#6c6a63', sign: '誠品' }, start: 2014, end: 2016,
    desc: '中山區南京西路的誠品，2016 年開幕。' },
  { id: 'global_ng', name: '環球購物中心南港車站', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'box', color: '#cfd6da', sign: 'Global Mall' }, start: 2012, end: 2015,
    desc: '在台鐵、高鐵、捷運三鐵共構的南港車站裡的商場。' },
  { id: 'expo', name: '臺北國際花卉博覽會・花博公園', cat: 'public', gov: 'local', county: 'TPE', type: 'park', park: 'dome', start: 2009, end: 2010,
    desc: '2010 年舉辦的台北花博，會後留下花博公園、爭艷館和夢想館。' },
  { id: 'kidpark', name: '臺北市立兒童新樂園', cat: 'public', gov: 'local', county: 'TPE', type: 'amusement', start: 2011, end: 2014,
    desc: '從圓山搬到士林的兒童樂園，2014 年底開幕，有摩天輪和雲霄飛車。' },
  { id: 'beimen', name: '北門廣場（西區門戶）', cat: 'landmark', gov: 'local', county: 'TPE', type: 'beimen', start: 2016, end: 2017,
    desc: '拆掉忠孝橋引道，讓清代的台北府城北門重新露出來，周邊整理成廣場。' },
  { id: 'twins', name: '台北雙子星（C1／D1）', cat: 'commerce', gov: 'private', county: 'TPE', type: 'twintower', start: 2023, end: null,
    desc: '台北車站旁的雙塔開發案，有商辦、旅館和商場，施工中。時程請以官方公告為準。' },
  { id: 'nvidia', name: 'NVIDIA 台灣總部（北士科）', cat: 'tech', gov: 'private', county: 'TPE', type: 'ring', planned: true, start: 2025, end: null,
    desc: '輝達在台灣的第一個海外總部，落腳北投士林科技園區 T17、T18，2026 年 2 月與台北市簽約，預計投入 400 億元、提供上萬個工作機會。動工時程請以官方公告為準。' },

  // ── 新北市 ──
  { id: 'yulon', name: '新店裕隆城', cat: 'commerce', gov: 'private', county: 'NTP', type: 'mall', mall: { style: 'lifestyle', color: '#d6cbb8', sign: '裕隆城' }, start: 2017, end: 2021,
    desc: '在新店舊裕隆汽車廠址上蓋的大型購物中心和商辦，2021 年開幕。' },
  { id: 'mitsui_lk', name: '三井 Outlet Park 林口', cat: 'commerce', gov: 'private', county: 'NTP', type: 'mall', mall: { style: 'outlet', color: '#e9e2d3', sign: 'MITSUI' }, start: 2014, end: 2016,
    desc: '台灣第一家三井 Outlet，2016 年在林口開幕。' },
  { id: 'honhui', name: '新莊宏匯廣場', cat: 'commerce', gov: 'private', county: 'NTP', type: 'mall', mall: { style: 'lifestyle', color: '#c7ccd0', sign: '宏匯' }, start: 2015, end: 2019,
    desc: '新莊副都心的大型購物中心，2019 年開幕。' },
  { id: 'megacity', name: '板橋大遠百', cat: 'commerce', gov: 'private', county: 'NTP', type: 'mall', mall: { style: 'box', color: '#b8b2a6', sign: 'Mega City' }, start: 2008, end: 2011,
    desc: '新板特區的遠東百貨，2011 年開幕。' },
  { id: 'ntplib', name: '新北市立圖書館總館', cat: 'public', gov: 'local', county: 'NTP', type: 'ntplib', start: 2012, end: 2015,
    desc: '板橋的 24 小時圖書館，2015 年開館。' },
  { id: 'village', name: '林口世大運選手村', cat: 'public', gov: 'central', county: 'NTP', type: 'village', start: 2014, end: 2017,
    desc: '2017 台北世大運的選手村，比賽後改成社會住宅。' },

  // ── 桃園市 ──
  { id: 'gloria', name: '華泰名品城', cat: 'commerce', gov: 'private', county: 'TYN', type: 'mall', mall: { style: 'outlet', color: '#efe7d8', sign: 'GLORIA' }, start: 2013, end: 2015,
    desc: '高鐵桃園站旁的 Outlet，2015 年開幕。' },
  { id: 'xpark', name: 'Xpark 水族館', cat: 'landmark', gov: 'private', county: 'TYN', type: 'aquarium', start: 2017, end: 2020,
    desc: '青埔的都會型水族館，2020 年開幕。' },
  { id: 'tyunder', name: '桃園鐵路地下化', cat: 'rail', gov: 'central', county: 'TYN', type: 'trench', start: 2021, end: null,
    desc: '把桃園市區的台鐵移到地下，施工中。時程請以官方公告為準。' },

  // ── 新竹市 ──
  { id: 'bigcity', name: '遠東巨城購物中心', cat: 'commerce', gov: 'private', county: 'HSZ', type: 'mall', mall: { style: 'lifestyle', color: '#d9d3c7', sign: 'BIG CITY' }, start: 2009, end: 2012,
    desc: '新竹最大的購物中心，2012 年開幕。' },

  // ── 新竹縣 ──
  { id: 'fab20', name: '台積電寶山 Fab 20（2 奈米）', cat: 'tech', gov: 'private', county: 'HSQ', type: 'fab', fab: { sign: 'Fab 20' }, start: 2022, end: 2025,
    desc: '新竹科學園區寶山的 2 奈米晶圓廠，2025 年開始量產。' },

  // ── 苗栗縣 ──
  { id: 'ap6', name: '台積電竹南先進封測六廠', cat: 'tech', gov: 'private', county: 'MIA', type: 'fab', fab: { sign: 'AP6', small: true }, start: 2020, end: 2023,
    desc: '竹南科學園區的先進封裝測試廠，2023 年啟用。' },

  // ── 臺中市 ──
  { id: 'lalaport', name: 'LaLaport 台中', cat: 'commerce', gov: 'private', county: 'TXG', type: 'mall', mall: { style: 'lifestyle', color: '#e6dfd0', sign: 'LaLaport' }, start: 2020, end: 2023,
    desc: '東區台糖舊廠區的購物中心，2023 年開幕。' },
  { id: 'mitsui_tc', name: '三井 Outlet Park 台中港', cat: 'commerce', gov: 'private', county: 'TXG', type: 'mall', mall: { style: 'outlet', color: '#f0ebe0', sign: 'MITSUI', ferris: true }, start: 2016, end: 2018,
    desc: '台中港邊的 Outlet，有一座看得到海的摩天輪，2018 年開幕。' },
  { id: 'fab15', name: '台積電中科 Fab 15', cat: 'tech', gov: 'private', county: 'TXG', type: 'fab', fab: { sign: 'Fab 15' }, start: 2010, end: 2012,
    desc: '中部科學園區的 12 吋晶圓廠，2012 年開始生產。' },
  { id: 'fab25', name: '台積電中科 Fab 25', cat: 'tech', gov: 'private', county: 'TXG', type: 'fab', fab: { sign: 'Fab 25' }, start: 2025, end: null,
    desc: '中科的新一代先進製程晶圓廠，2025 年動工。' },
  { id: 'central_park', name: '臺中中央公園', cat: 'public', gov: 'local', county: 'TXG', type: 'park', park: 'lakes', start: 2014, end: 2020,
    desc: '水湳經貿園區的大型都市公園，在舊水湳機場跑道上，2020 年開放。' },
  { id: 'tc_flora', name: '臺中世界花卉博覽會', cat: 'public', gov: 'local', county: 'TXG', type: 'park', park: 'flora', start: 2016, end: 2018,
    desc: '2018 年在后里、外埔和豐原舉辦的花博。' },

  // ── 彰化縣 ──
  { id: 'google_ch', name: 'Google 彰化資料中心', cat: 'tech', gov: 'private', county: 'CHA', type: 'datacenter', start: 2011, end: 2013,
    desc: 'Google 在亞洲的資料中心之一，在彰濱工業區，2013 年啟用。' },
  { id: 'yuanlin', name: '員林鐵路高架化', cat: 'rail', gov: 'central', county: 'CHA', type: 'elevated', start: 2009, end: 2014,
    desc: '員林市區的台鐵改成高架，2014 年通車。' },

  // ── 嘉義市 ──
  { id: 'cyart', name: '嘉義市立美術館', cat: 'public', gov: 'local', county: 'CYI', type: 'cyart', start: 2017, end: 2020,
    desc: '把舊的菸酒公賣局紅磚建築整修，加上新的玻璃量體，2020 年開館。' },

  // ── 嘉義縣 ──
  { id: 'ap7', name: '台積電嘉義先進封裝廠（AP7）', cat: 'tech', gov: 'private', county: 'CYQ', type: 'fab', fab: { sign: 'AP7', small: true }, start: 2024, end: 2026,
    desc: '嘉義科學園區的先進封裝廠，2024 年動工，一期在 2026 年 6 月開始量產。' },

  // ── 臺南市 ──
  { id: 'fab18', name: '台積電南科 Fab 18（5／3 奈米）', cat: 'tech', gov: 'private', county: 'TNN', type: 'fab', fab: { sign: 'Fab 18' }, start: 2018, end: 2020,
    desc: '南部科學園區的 5 奈米和 3 奈米晶圓廠，2020 年開始量產。' },
  { id: 'chimei', name: '奇美博物館', cat: 'landmark', gov: 'private', county: 'TNN', type: 'chimei', start: 2011, end: 2015,
    desc: '白色的西洋古典建築，前面有阿波羅噴泉和橋，2015 年開館。' },
  { id: 'focus', name: '南紡購物中心', cat: 'commerce', gov: 'private', county: 'TNN', type: 'mall', mall: { style: 'lifestyle', color: '#d4cbbb', sign: '南紡' }, start: 2013, end: 2015,
    desc: '東區舊南紡廠區的購物中心，2015 年開幕。' },
  { id: 'mitsui_tn', name: '三井 Outlet Park 台南', cat: 'commerce', gov: 'private', county: 'TNN', type: 'mall', mall: { style: 'outlet', color: '#efe8da', sign: 'MITSUI' }, start: 2019, end: 2022,
    desc: '高鐵台南站旁的 Outlet，2022 年開幕。' },
  { id: 'tnlib', name: '臺南市立圖書館新總館', cat: 'public', gov: 'local', county: 'TNN', type: 'tnlib', start: 2017, end: 2021,
    desc: '麥肯諾（Mecanoo）設計，倒階梯狀的量體，外面有木頭色的直向格柵，2021 年開館。' },
  { id: 'hayashi', name: '林百貨（修復重新開幕）', cat: 'landmark', gov: 'local', county: 'TNN', type: 'hayashi', start: 2010, end: 2014,
    desc: '1932 年開幕的五層樓百貨公司，修復後在 2014 年重新營業，頂樓有神社。' },

  // ── 高雄市 ──
  { id: 'fab22', name: '台積電高雄 Fab 22（2 奈米）', cat: 'tech', gov: 'private', county: 'KHH', type: 'fab', fab: { sign: 'Fab 22' }, start: 2022, end: null,
    desc: '楠梓的 2 奈米晶圓廠，施工中。' },
  { id: 'eda', name: '義大世界購物廣場', cat: 'commerce', gov: 'private', county: 'KHH', type: 'mall', mall: { style: 'outlet', color: '#f1e3c6', sign: 'E-DA' }, start: 2008, end: 2010,
    desc: '高雄大樹的 Outlet 購物中心和遊樂園，2010 年開幕。' },
  { id: 'taroko', name: '大魯閣草衙道', cat: 'commerce', gov: 'private', county: 'KHH', type: 'mall', mall: { style: 'lifestyle', color: '#d9cdb4', sign: '草衙道', ferris: true }, start: 2014, end: 2016,
    desc: '高雄前鎮的購物中心和遊樂設施，2016 年開幕。' },

  // ── 屏東縣 ──
  { id: 'ptelev', name: '屏東鐵路高架化（屏東—潮州）', cat: 'rail', gov: 'central', county: 'PIF', type: 'elevated', start: 2009, end: 2015,
    desc: '屏東市區到潮州的台鐵改成高架並雙軌化，2015 年完成。' },

  // ── 花東 ──
  { id: 'huadong', name: '花東鐵路電氣化', cat: 'rail', gov: 'central', county: 'HUA', start: 2010, end: 2014,
    route: { on: 'tra', from: 'HUA', to: 'TTT', style: 'electrify' },
    desc: '花蓮到台東的台鐵完成電氣化，2014 年通車，太魯閣號、普悠瑪號可以開到台東。' },

  // ── 第三批 ──
  { id: 'skytower', name: '臺北天空塔', cat: 'commerce', gov: 'private', county: 'TPE', type: 'skytower', start: 2017, end: null,
    desc: '信義區高 280 公尺的大樓，有辦公室和飯店，是台北第二高樓。主體結構接近完工，目標 2026 年底完工、2027 年營運；開發商曾有財務與法律爭議。' },
  { id: 'ntpcart', name: '新北市美術館', cat: 'public', gov: 'local', county: 'NTP', type: 'ntpcart', start: 2019, end: 2025,
    desc: '在鶯歌大漢溪畔，被稱為「蘆葦叢中的美術館」，是新北第一座公立美術館，2025 年 4 月 25 日正式開館。' },
  { id: 'tcicec', name: '臺中國際會展中心（第一期）', cat: 'public', gov: 'local', county: 'TXG', type: 'convention', start: 2019, end: 2026,
    desc: '水湳經貿園區的會展中心，2019 年 3 月開工，2026 年 3 月啟用；西側第二期已決標，預計 2027 年動工。' },
  { id: 'khyellow', name: '高雄捷運黃線', cat: 'rail', gov: 'local', county: 'KHH', type: 'metro', line: '#f5b700', cab: 'kh', underground: true, start: 2023, end: null,
    desc: '高雄第三條捷運，經過鳥松、鳳山和前鎮，大部分是地下化，施工中，預計 2032 年起分段通車。' },
  { id: 'tcblue', name: '台中捷運藍線', cat: 'rail', gov: 'local', county: 'TXG', type: 'metro', line: '#1f6fb2', cab: 'tc', underground: true, start: 2025, end: null,
    desc: '沿台灣大道的地下捷運，從台中港到台中車站，機電工程已開工，目標 2034 年通車。' },
  { id: 'xidong', name: '汐東捷運', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#a2a2a2', cab: 'tpe', start: 2025, end: null,
    desc: '從台北南港東湖到新北汐止的捷運，2025 年動工。' },
  { id: 'klmrt', name: '基隆捷運（先期工程）', cat: 'rail', gov: 'central', county: 'KEE', type: 'metro', line: '#00a4b4', cab: 'tpe', start: 2025, end: null,
    desc: '連接基隆和台北南港的捷運，2025 年先期工程動工。' },
  { id: 'tymoa', name: '桃園市立美術館總館', cat: 'public', gov: 'local', county: 'TYN', type: 'ptlib', start: 2022, end: null,
    desc: '在桃園青埔，主體工程預計 2026 年下半年完工，目標 2028 年第一季開館。' },
  { id: 'hengshan', name: '橫山書法藝術館', cat: 'public', gov: 'local', county: 'TYN', type: 'hengshan', start: 2018, end: 2021,
    desc: '桃園市立美術館的分館，是全台第一座以書法為主題的公立美術館，2021 年開館。' },
];

// ───── 2000–2009 年的建設 ─────
const EARLY = [
  // 中央路網本身（network：對應 NETWORK 裡的路線）
  { id: 'hsr_main', name: '台灣高鐵', cat: 'rail', gov: 'central', county: 'TPE', start: 2000, end: 2007, route: { network: 'hsr' },
    desc: '台北到高雄的高速鐵路，2000 年動工、2007 年通車，南北最快約 90 分鐘。之後陸續加開南港、苗栗、彰化、雲林站。' },
  { id: 'fwy5_main', name: '國道 5 號・雪山隧道', cat: 'transport', gov: 'central', county: 'ILA', start: 1991, end: 2006, route: { network: 'fwy5' },
    desc: '台北到宜蘭的高速公路，雪山隧道長約 12.9 公里，2006 年通車。' },
  { id: 'fwy6_main', name: '國道 6 號（水沙連高速公路）', cat: 'transport', gov: 'central', county: 'NAN', start: 2004, end: 2009, route: { network: 'fwy6' },
    desc: '從台中霧峰到南投埔里的高速公路，2004 年開工、2009 年通車；埔里到花蓮的第二階段沒有興建。' },

  { id: 't2', name: '桃園機場第二航廈', cat: 'transport', gov: 'central', county: 'TYN', type: 'airport', start: 1996, end: 2000,
    desc: '桃園機場的第二座航廈，2000 年啟用。' },
  { id: 'tpe101', name: '台北 101', cat: 'landmark', gov: 'private', county: 'TPE', type: 'taipei101', start: 1999, end: 2004,
    desc: '高 508 公尺，造型取自竹節，2004 年完工時是世界第一高樓。' },
  { id: 'neihu', name: '台北捷運內湖線', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#c48c31', cab: 'wenhu', start: 2002, end: 2009,
    desc: '文湖線從中山國中延伸到內湖、南港展覽館的高架中運量捷運，2009 年通車。' },
  { id: 'luzhou', name: '台北捷運蘆洲線', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#f8b61c', underground: true, start: 2000, end: 2010,
    desc: '中和新蘆線的蘆洲支線，2010 年通車。' },
  { id: 'arena', name: '臺北小巨蛋', cat: 'public', gov: 'local', county: 'TPE', type: 'arena', start: 2001, end: 2005,
    desc: '可以容納約 1 萬 5 千人的室內體育館和演唱會場地，2005 年啟用。' },
  { id: 'miramar', name: '美麗華百樂園', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'lifestyle', color: '#e2d9c6', sign: '美麗華', ferris: true }, start: 2002, end: 2004,
    desc: '大直的購物中心，屋頂有一座大摩天輪，2004 年開幕。' },
  { id: 'qsquare', name: '京站時尚廣場', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'box', color: '#cfd3d6', sign: 'Q Square' }, start: 2007, end: 2009,
    desc: '台北轉運站上方的購物中心，2009 年底開幕。' },
  { id: 'khmrt', name: '高雄捷運紅線・橘線', cat: 'rail', gov: 'local', county: 'KHH', type: 'metro', line: '#e2231a', cab: 'kh', underground: true, start: 2001, end: 2008,
    desc: '高雄的第一套捷運系統，紅線和橘線在 2008 年通車，美麗島站有「光之穹頂」。' },
  { id: 'dream', name: '統一夢時代購物中心', cat: 'commerce', gov: 'private', county: 'KHH', type: 'mall', mall: { style: 'lifestyle', color: '#e6dccb', sign: '夢時代', ferris: true }, start: 2005, end: 2007,
    desc: '高雄前鎮的大型購物中心，屋頂有 Hello Kitty 摩天輪，2007 年開幕。' },
  { id: 'wgs', name: '高雄世運主場館', cat: 'public', gov: 'local', county: 'KHH', type: 'stadium', start: 2006, end: 2009,
    desc: '伊東豊雄設計，C 字形的看台像一條龍，屋頂鋪滿太陽能板，2009 年世運會主場館。' },
  { id: 'tcbaseball', name: '臺中洲際棒球場', cat: 'public', gov: 'local', county: 'TXG', type: 'ballpark', start: 2004, end: 2006,
    desc: '台中北屯的國際級棒球場，2006 年啟用。' },
  { id: 'ncfta', name: '國立傳統藝術中心（宜蘭園區）', cat: 'public', gov: 'central', county: 'ILA', type: 'oldstreet', start: 1996, end: 2002,
    desc: '在冬山河畔，重現傳統街屋和工藝的園區，2002 年開園。' },
  { id: 'prehistory', name: '國立臺灣史前文化博物館', cat: 'public', gov: 'central', county: 'TTT', type: 'nmth', start: 1993, end: 2002,
    desc: '介紹台灣史前文化和原住民族的博物館，2002 年開館。' },
  { id: 'nmmba', name: '國立海洋生物博物館', cat: 'public', gov: 'central', county: 'PIF', type: 'aquarium', sign: '海生館', start: 1991, end: 2000,
    desc: '屏東車城的海洋生物博物館，第一期在 2000 年開館。' },

  // ── 第四批：補齊 2000 年以後的建設 ──
  { id: 'fwy3_main', name: '國道 3 號全線通車', cat: 'transport', gov: 'central', county: 'TXG', start: 1987, end: 2004, route: { network: 'fwy3' },
    desc: '從基隆到屏東的第二條南北高速公路，分段興建了 17 年，最後一段（龍井—快官）在 2004 年 1 月 11 日通車。' },
  { id: 'xnm', name: '台北捷運小南門線', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#c0d72d', underground: true, start: 1996, end: 2000,
    desc: '從西門到中正紀念堂的短支線，2000 年通車；後來併入松山新店線營運。開工年為概略值。' },
  { id: 'tucheng', name: '台北捷運土城線', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#0070bd', underground: true, start: 1999, end: 2006,
    desc: '板南線從板橋新埔延伸到土城永寧，2006 年通車。開工年為概略值。' },
  { id: 'bannan_ext', name: '板南線南港延伸（昆陽—南港展覽館）', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#0070bd', underground: true, start: 2001, end: 2011,
    desc: '昆陽到南港站在 2008 年通車，南港到南港展覽館站在 2011 年通車。開工年為概略值。' },
  { id: 'xinyi_east', name: '台北捷運信義線東延段', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#e3002c', underground: true, start: 2016, end: 2026,
    desc: '從象山站延伸到廣慈／奉天宮站，只有 1.4 公里、一站，地質複雜，被稱為最難施工的捷運路段之一。2016 年 10 月開工，2026 年 8 月 30 日通車。' },
  { id: 'tygreen', name: '桃園捷運綠線', cat: 'rail', gov: 'local', county: 'TYN', type: 'metro', line: '#5bb031', cab: 'tc', start: 2018, end: null,
    desc: '桃園市區的第一條捷運，北段（坑口—藝文特區）正在系統測試，預計 2026 年底完工。開工年為概略值。' },
  { id: 'liujia', name: '台鐵六家線', cat: 'rail', gov: 'central', county: 'HSQ', type: 'elevated', start: 2007, end: 2011,
    desc: '連接台鐵新竹站和高鐵新竹站的支線，全長約 11 公里，2011 年通車。開工年為概略值。' },
  { id: 'shalun', name: '台鐵沙崙線', cat: 'rail', gov: 'central', county: 'TNN', type: 'elevated', start: 2008, end: 2011,
    desc: '連接台鐵中洲站和高鐵台南站的支線，2011 年 1 月通車。開工年為概略值。' },
  { id: 'ng_expo', name: '南港展覽館', cat: 'public', gov: 'central', county: 'TPE', type: 'convention', start: 2005, end: 2008,
    desc: '在台肥南港廠舊址蓋的會展中心，2008 年 3 月開幕，第一檔展覽是自行車展；二館在 2016 年啟用。' },
  { id: 'kh_arena', name: '高雄巨蛋（漢神巨蛋）', cat: 'public', gov: 'local', county: 'KHH', type: 'arena', start: 2004, end: 2008,
    desc: '可以容納約 1 萬 5 千人的室內體育館，旁邊是漢神巨蛋購物廣場，2004 年 8 月開工、2008 年 9 月啟用。' },
  { id: 'ntsec', name: '國立臺灣科學教育館（士林新館）', cat: 'public', gov: 'central', county: 'TPE', type: 'nmth', start: 1999, end: 2003,
    desc: '從南海路搬到士林的科學教育館新館，2003 年開館。年份為概略值。' },
  { id: 'nmtl', name: '國立臺灣文學館', cat: 'public', gov: 'central', county: 'TNN', type: 'nmth', start: 1997, end: 2003,
    desc: '修復日治時期的臺南州廳作為館舍，是全國第一座國家級文學博物館，2003 年 10 月 17 日開館。' },
  { id: 'beitou_lib', name: '臺北市立圖書館北投分館', cat: 'public', gov: 'local', county: 'TPE', type: 'ptlib', start: 2004, end: 2006,
    desc: '全國第一座綠建築圖書館，木造外觀、屋頂有太陽能板和雨水回收，2006 年改建完成。' },
  { id: 'ty_baseball', name: '桃園國際棒球場', cat: 'public', gov: 'local', county: 'TYN', type: 'ballpark', start: 2006, end: 2009,
    desc: '中壢的國際級棒球場，2009 年啟用。年份為概略值。' },
  { id: 'breeze_ctr', name: '微風廣場', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'box', color: '#d9cfbd', sign: 'BREEZE' }, start: 1999, end: 2001,
    desc: '台北東區復興南路的百貨公司，2001 年開幕。' },
  { id: 'livingmall', name: '京華城', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'box', color: '#c6b9a6', sign: '京華城' }, start: 1998, end: 2001,
    desc: '外觀有一顆大球的購物中心，2001 年開幕，2019 年停業後拆除改建。年份為概略值。' },
  { id: 'skm_tc', name: '台中新光三越', cat: 'commerce', gov: 'private', county: 'TXG', type: 'mall', mall: { style: 'box', color: '#cbbfa8', sign: '新光三越' }, start: 1998, end: 2000,
    desc: '台中七期的百貨公司，2000 年開幕，二十多年來是全台業績最高的百貨之一。' },
  { id: 'topcity', name: '台中大遠百', cat: 'commerce', gov: 'private', county: 'TXG', type: 'mall', mall: { style: 'box', color: '#b9b1a3', sign: 'Top City' }, start: 2004, end: 2006,
    desc: '台中七期的遠東百貨，2025 年成為全台業績最高的百貨。開幕年份為概略值。' },
  { id: 'lalaport_ng', name: 'LaLaport 南港', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'lifestyle', color: '#e2dccf', sign: 'LaLaport' }, start: 2019, end: 2025,
    desc: '南港的大型購物中心，2019 年 5 月動工，受疫情影響延後，2025 年 3 月 20 日開幕。' },
  { id: 'lalaport_kh', name: 'LaLaport 高雄', cat: 'commerce', gov: 'private', county: 'KHH', type: 'mall', mall: { style: 'lifestyle', color: '#e6dfd2', sign: 'LaLaport' }, start: 2022, end: null,
    desc: '高雄的 LaLaport，預計 2026 年開幕。時程請以官方公告為準。' },

  // ── 第五批 ──
  { id: 'tsmc_rd', name: '台積電全球研發中心', cat: 'tech', gov: 'private', county: 'HSQ', type: 'fab', fab: { sign: 'R&D', small: true }, start: 2021, end: 2023,
    desc: '新竹科學園區寶山一期的研發大樓，2023 年 7 月 28 日啟用，負責 2 奈米以下先進製程研發。開工年為概略值。' },
  { id: 'eq921', name: '921 地震教育園區', cat: 'public', gov: 'central', county: 'TXG', type: 'nmth', start: 2001, end: 2004,
    desc: '在霧峰光復國中原址保存車籠埔斷層和倒塌校舍，2004 年 9 月 21 日開放，二、三期在 2007 年完成。' },
  { id: 'a22', name: '機場捷運延伸線（A22 老街溪站）', cat: 'rail', gov: 'central', county: 'TYN', type: 'metro', line: '#8246af', cab: 'tymrt', underground: true, start: 2014, end: 2023,
    desc: '機場捷運從環北站往中壢延伸約 1.6 公里，2014 年開工、2023 年 7 月 31 日通車；之後還要延伸到 A23 中壢站。' },
  { id: 'sogo_fx', name: '遠東 SOGO 復興館', cat: 'commerce', gov: 'private', county: 'TPE', type: 'mall', mall: { style: 'box', color: '#d5cdbd', sign: 'SOGO' }, start: 2004, end: 2006,
    desc: '捷運忠孝復興站上方的百貨，2006 年 12 月開幕，和忠孝館、敦化館串成東區商圈。開工年為概略值。' },
  { id: 'nanhui_rd', name: '台 9 線南迴公路拓寬改善', cat: 'transport', gov: 'central', county: 'TTT', type: 'tunnel', start: 2010, end: 2019,
    desc: '屏東到台東的南迴公路拓寬，施工 9 年、2019 年 12 月完工；草埔到雙流段在 2023 年底通車。' },
  { id: 'tn_blue', name: '台南捷運藍線（第一期）', cat: 'rail', gov: 'local', county: 'TNN', type: 'metro', line: '#1f6fb2', cab: 'tc', planned: true, start: 2026, end: null,
    desc: '台南的第一條捷運，採單軌系統，基本設計已獲中央核定，正在招標，目標約 6 年後通車。' },
  { id: 'nlpi', name: '國立公共資訊圖書館', cat: 'public', gov: 'central', county: 'TXG', type: 'ntplib', start: 2008, end: 2012,
    desc: '台中五權南路的國家級公共圖書館新館，2012 年啟用，被國際圖書館協會聯合會列為「此生必去的圖書館」之一。開工年為概略值。' },
  { id: 'ncpi', name: '國家攝影文化中心臺北館', cat: 'public', gov: 'central', county: 'TPE', type: 'cyart', start: 2015, end: 2021,
    desc: '修復日治時期的大阪商船株式會社台北支店作為館舍，2021 年 4 月 20 日正式開館。' },
  { id: 'hsr_ila', name: '高鐵延伸宜蘭', cat: 'rail', gov: 'central', county: 'ILA', planned: true, start: 2026, end: null,
    route: { kind: 'hsr', counties: ['TPE', 'ILA'] },
    desc: '從南港往東延伸到宜蘭，全長約 60 公里，2026 年 7 月行政院核定，預計 2029 年動工、2036–2037 年通車，台北到宜蘭約 28 分鐘。' },
  { id: 'pt_hall', name: '屏東演藝廳', cat: 'public', gov: 'local', county: 'PIF', type: 'tmc', start: 2012, end: 2016,
    desc: '屏東市的大型表演廳，2016 年 12 月開幕。開工年為概略值。' },

  // ── 第六批 ──
  { id: 'alishan', name: '阿里山林業鐵路全線復駛', cat: 'rail', gov: 'central', county: 'CYQ', type: 'forestrail', start: 2009, end: 2024,
    desc: '2009 年莫拉克颱風後中斷，經過 15 年修復，2024 年 7 月 6 日全線通車。' },
  { id: 'railmuseum', name: '國家鐵道博物館', cat: 'public', gov: 'central', county: 'TPE', type: 'cyart', start: 2016, end: 2025,
    desc: '把原台北機廠修復成鐵道博物館，2016 年底啟動計畫，2025 年 7 月 31 日第一階段開館，假日有動態乘車體驗。' },
  { id: 'ntp_park', name: '新北大都會公園', cat: 'public', gov: 'local', county: 'NTP', type: 'park', park: 'lakes', start: 2016, end: 2018,
    desc: '在二重疏洪道內、橫跨三重、新莊、五股、蘆洲的大型公園，2018 年起陸續啟用溜滑梯、滑草場和主題遊樂區。開工年為概略值。' },
  { id: 'puppet', name: '雲林布袋戲館', cat: 'public', gov: 'local', county: 'YUN', type: 'cyart', start: 2004, end: 2007,
    desc: '把 1931 年的虎尾郡役所修復成布袋戲館，2007 年 11 月開館。開工年為概略值。' },
  { id: 'nmmst', name: '國立海洋科技博物館', cat: 'public', gov: 'central', county: 'KEE', type: 'exhibit', start: 2007, end: 2014,
    desc: '在基隆八斗子的北部火力發電廠舊址，2014 年開館。年份為概略值。' },
  { id: 'sml_ropeway', name: '日月潭纜車', cat: 'transport', gov: 'private', county: 'NAN', type: 'ropeway', start: 2007, end: 2009,
    desc: '連接日月潭和九族文化村的纜車，2009 年底開始營運，可以從空中看日月潭。開工年為概略值。' },

  // ── 第七批：離島與花東 ──
  { id: 'pen_cruise', name: '澎湖國際線郵輪旅運中心', cat: 'transport', gov: 'central', county: 'PEN', type: 'cruise', start: 2024, end: null,
    desc: '馬公港的國際郵輪旅運中心，2024 年 4 月動工，預計 2026 年第 3 季完工、第 4 季啟用。' },
  { id: 'fuao', name: '馬祖福澳港浮動碼頭', cat: 'transport', gov: 'local', county: 'LIE', type: 'port', start: 2023, end: 2025,
    desc: '南竿福澳港新增 3 席 500 噸級客船泊位的浮動碼頭，2025 年 6 月完工。開工年為概略值。' },
  { id: 'matsu_bridge', name: '馬祖大橋（南北竿大橋）', cat: 'transport', gov: 'local', county: 'LIE', type: 'kinmenbridge', planned: true, start: 2024, end: null,
    desc: '連接南竿和北竿的跨海大橋，造價約 381 億元，技術上確定可行，還在等中央審議核定。' },
  { id: 'beigan_airport', name: '北竿機場跑道改善', cat: 'transport', gov: 'central', county: 'LIE', type: 'airport', planned: true, start: 2025, end: null,
    desc: '把北竿機場跑道升級並延長，規劃 2025 年動工、2032 年完工；環評曾受質疑，時程可能變動。' },
  { id: 'hl_station', name: '花蓮車站新站', cat: 'rail', gov: 'central', county: 'HUA', type: 'tcstation', start: 2014, end: 2018,
    desc: '花蓮火車站改建，2014 年開工、耗資約 8.5 億元，新站每天可以容納 5 萬人次。完工年為概略值。' },
  { id: 'hl_railpark', name: '花蓮鐵道文化園區', cat: 'public', gov: 'local', county: 'HUA', type: 'oldstreet', start: 2003, end: 2011,
    desc: '把花蓮舊火車站周邊的鐵道建築修復了 8 年，2011 年正式啟用。' },
  { id: 'dongdamen', name: '花蓮東大門夜市', cat: 'commerce', gov: 'local', county: 'HUA', type: 'nightmarket', start: 2014, end: 2015,
    desc: '把花蓮多個夜市整併在一起，2015 年 7 月完工開幕，是東部最大的夜市。開工年為概略值。' },
  { id: 'tt_lib', name: '臺東縣立圖書館新館', cat: 'public', gov: 'local', county: 'TTT', type: 'tnlib', start: 2019, end: 2026,
    desc: '建築師張樞以「山嵐」為設計意象，歷經 14 年規劃興建，2026 年 4 月 22 日開幕。開工年為概略值。' },

  // ── 第八批：快速道路、醫院、大學 ──
  { id: 'th74', name: '台 74 線快速道路（中彰快速道路・台中環線）', cat: 'transport', gov: 'central', county: 'TXG', type: 'interchange', start: 1998, end: 2013,
    desc: '環繞台中市區的快速道路，2002 年 5 月第一段（中彰快速道路）通車，2013 年底全線完工。開工年為概略值。' },
  { id: 'ntucc', name: '台大癌醫中心醫院', cat: 'public', gov: 'central', county: 'TPE', type: 'hospital', start: 2009, end: 2019,
    desc: '由郭台銘捐款興建，地上 15 層、約 500 床，2018 年 12 月試營運，2019 年 7 月正式開院。開工年為概略值。' },
  { id: 'ntust_zb', name: '台科大竹北校區', cat: 'public', gov: 'central', county: 'HSQ', type: 'village', start: 2025, end: null,
    desc: '停工 5 年後在 2025 年重新啟動，投入約 11 億元，預計 2028 年完工。' },
  { id: 'nthu_kh', name: '清華大學高雄校區', cat: 'public', gov: 'central', county: 'KHH', type: 'ntplib', start: 2024, end: 2026,
    desc: '清華大學在高雄設立的校區，2026 年啟用，預計 10 年培育千名高科技人才。開工年為概略值。' },

  // ── 第九批 ──
  { id: 'comic', name: '國家漫畫博物館', cat: 'public', gov: 'central', county: 'TXG', type: 'oldstreet', start: 2020, end: 2023,
    desc: '在修復後的台中刑務所官舍群，2023 年 12 月 23 日試營運開展；北側新展館預計 2029 年完工。開工年為概略值。' },
  { id: 'apbaseball', name: '亞太國際棒球訓練中心', cat: 'public', gov: 'local', county: 'TNN', type: 'ballpark', start: 2018, end: 2026,
    desc: '2018 年 3 月 17 日動土，副球場等設施先啟用，成棒主球場在 2026 年 3 月通過中職一軍認證並正式啟用。' },
  { id: 'ty_lib', name: '桃園市立圖書館總館', cat: 'public', gov: 'local', county: 'TYN', type: 'ntplib', start: 2019, end: 2022,
    desc: '由圖書館棟和電影院棟組成，2022 年 12 月 17 日試營運開館。開工年為概略值。' },
  { id: 'circ_ns', name: '台北捷運環狀線南北環段', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#fedb00', cab: 'circular', underground: true, start: 2022, end: null,
    desc: '南環段從動物園到大坪林、北環段從新北產業園區到劍南路，共約 20.7 公里、18 座地下站，預計 2031 年完工。開工年為概略值。' },
  { id: 'circ_e', name: '台北捷運環狀線東環段', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#fedb00', cab: 'circular', underground: true, start: 2026, end: null,
    desc: '串連內湖科技園區的地下捷運，2026 年開工，預計 2032 年通車。' },

  // ── 第十批 ──
  { id: 'ap7_2', name: '台積電嘉義先進封裝（嘉科二期）', cat: 'tech', gov: 'private', county: 'CYQ', type: 'fab', fab: { sign: 'AP7-2', small: true }, start: 2026, end: null,
    desc: '嘉義科學園區二期，2026 年 7 月 12 日動土，規劃先進封裝第三、四廠，預計 2031 年完工。' },
  { id: 'tc_dome', name: '台中巨蛋', cat: 'public', gov: 'local', county: 'TXG', type: 'dome', start: 2024, end: null,
    desc: '隈研吾設計、北屯十四期重劃區的室內體育館，可容納約 1 萬 5 千人，2024 年 3 月 11 日動工，預計 2030 年完工。' },
  { id: 'fourseasons', name: '元利台北四季酒店', cat: 'commerce', gov: 'private', county: 'TPE', type: 'skytower', start: 2019, end: null,
    desc: '台北 101 正南方的飯店大樓，主體結構完成，預計 2027 年完工。開工年為概略值。' },

  // ── 第十一批：建設較少的縣市 ──
  { id: 'baguashan', name: '八卦山天空步道', cat: 'landmark', gov: 'local', county: 'CHA', type: 'skywalk', start: 2015, end: 2016,
    desc: '在八卦山樹冠間的高架步道，一期約 1 公里在 2016 年 7 月啟用，二期延伸約 0.7 公里在 2026 年 2 月完工，旁邊還有天空遊戲場。開工年為概略值。' },
  { id: 'hc_zoo', name: '新竹市立動物園（再生計畫）', cat: 'public', gov: 'local', county: 'HSZ', type: 'park', park: 'lakes', start: 2017, end: 2019,
    desc: '台灣原址現存最老的動物園（1936 年創立），2017 年 5 月休園整修，拆掉獸籠改成類棲地，2019 年 12 月 28 日重新開園。' },
  { id: 'pt_tobacco', name: '屏菸 1936 文化基地', cat: 'public', gov: 'local', county: 'PIF', type: 'cyart', start: 2018, end: 2022,
    desc: '把屏東菸葉廠舊廠房修復成文化園區，2022 年 2 月 25 日開幕。開工年為概略值。' },
  { id: 'pt_art', name: '屏東縣立美術館', cat: 'public', gov: 'local', county: 'PIF', type: 'greenlib', start: 2022, end: 2026,
    desc: '和屏菸 1936 文化基地相鄰，2026 年 3 月 28 日正式啟用。開工年為概略值。' },
  { id: 'ml_loco', name: '苗栗火車頭園區', cat: 'public', gov: 'local', county: 'MIA', type: 'tcstation', start: 2022, end: 2025,
    desc: '苗栗火車站旁的鐵道園區，展示經典火車頭和鐵道文物，2025 年 4 月 25 日開幕。開工年為概略值。' },
  { id: 'km_port', name: '金門港旅運中心', cat: 'transport', gov: 'central', county: 'KIN', type: 'cruise', start: 2019, end: 2026,
    desc: '水頭碼頭的新客運大樓，樓地板面積約 3.6 萬平方公尺，是舊旅運中心的 3.5 倍，試營運半年後在 2026 年正式啟用。開工年為概略值。' },

  // ── 第十二批 ──
  { id: 'hinoki', name: '檜意森活村', cat: 'landmark', gov: 'central', county: 'CYI', type: 'oldstreet', start: 2009, end: 2013,
    desc: '修復 29 棟日治時期的林業木造宿舍，是全台最大的日式建築群，經過四年整建在 2013 年完工。' },
  { id: 'kano', name: '嘉義市立棒球場・KANO 園區', cat: 'public', gov: 'local', county: 'CYI', type: 'ballpark', start: 2015, end: 2017,
    desc: '中職現役最老的球場（前身是 1918 年的嘉義公園野球場），旁邊的 KANO 園區在 2017 年開幕；球場修復後 2026 年重新迎來職棒賽。開工年為概略值。' },
  { id: 'yl_stadium', name: '雲林縣立田徑場', cat: 'public', gov: 'local', county: 'YUN', type: 'stadium', start: 2023, end: 2025,
    desc: '在雲林高鐵站旁，為了 2025 年全國運動會新建，總造價逾 21 億元、可容納約 1 萬 5 千人，2023 年動工、2025 年 7 月啟用。' },
  { id: 'paperdome', name: '埔里紙教堂', cat: 'landmark', gov: 'private', county: 'NAN', type: 'paperdome', start: 2006, end: 2008,
    desc: '坂茂為阪神大地震設計的臨時教堂，2006 年拆解運到台灣，在 921 地震受災的桃米村重建，2008 年完工。' },
  { id: 'kl_terminal', name: '基隆城際轉運站', cat: 'transport', gov: 'local', county: 'KEE', type: 'convention', start: 2021, end: 2024,
    desc: '台鐵基隆站旁的國道客運轉運站，總經費約 7.36 億元，2024 年 7 月 1 日正式啟用。開工年為概略值。' },

  // ── 第十三批：使用者表單建議（#1–#3）與建設較少的縣市 ──
  { id: 'greenring', name: '綠環塔（南山 A21）', cat: 'commerce', gov: 'private', county: 'TPE', type: 'ringtower', start: 2023, end: null,
    desc: '信義區高約 232 公尺、地上 43 層的圓柱形商辦大樓，外牆是玻璃帷幕，中段有一圈環狀露天平台，預計 2028 年完工。開工年為概略值。' },
  { id: 'tc_diamond', name: '台中之鑽（台中商銀總部大樓）', cat: 'commerce', gov: 'private', county: 'TXG', type: 'diamond', start: 2020, end: 2024,
    desc: 'Aedas 設計、高 225 公尺、地上 38 層地下 10 層，造型取自「聚寶盆」，2024 年完工，是台中最高的大樓，引進全台第一家 JW 萬豪酒店。開工年為概略值。' },
  { id: 'gateway', name: '未來之心 Gateway Plaza', cat: 'commerce', gov: 'private', county: 'HSQ', type: 'gateway', start: 2023, end: null,
    desc: '高鐵新竹站旁、總投資約 155 億元的雙塔購物中心與商辦，第一期（北棟）最快 2027 年啟用，第二期約 2029–2030 年完工。開工年為概略值。' },
  { id: 'dl_welfare', name: '斗六市多功能社福大樓', cat: 'public', gov: 'local', county: 'YUN', type: 'hospital', start: 2024, end: 2026,
    desc: '斥資約 3.46 億元，整合長照、托育、長青食堂和健康促進，2026 年 5 月落成啟用。開工年為概略值。' },
  { id: 'lunbei_lib', name: '崙背鄉新圖書館', cat: 'public', gov: 'local', county: 'YUN', type: 'ptlib', start: 2020, end: 2022,
    desc: '由台塑麥寮電廠促協金捐建，2020 年動工、2022 年主體完工，取代使用 44 年的舊館。' },
  { id: 'hc_dongmen', name: '新竹東門市場再生', cat: 'commerce', gov: 'local', county: 'HSZ', type: 'nightmarket', start: 2019, end: 2022,
    desc: '老市場經耐震補強、拉皮和霓虹裝置藝術改造，成為年輕人的熱門去處，市府也在這裡設立青創基地。年份為概略值。' },
  { id: 'xiying_bridge', name: '西瀛大橋（馬公—西嶼）', cat: 'transport', gov: 'local', county: 'PEN', type: 'kinmenbridge', planned: true, start: 2023, end: null,
    desc: '連接馬公和西嶼的新跨海橋，縣府正在爭取中央補助興建，仍在規劃階段。' },
  { id: 'jinsha_gym', name: '金門金沙運動館', cat: 'public', gov: 'local', county: 'KIN', type: 'arena', start: 2025, end: null,
    desc: '斥資約 3.8 億元的運動館，已經上樑，預計隔年完工啟用。開工年為概略值。' },
  { id: 'jinsha_theater', name: '金門金沙戲院修復', cat: 'landmark', gov: 'local', county: 'KIN', type: 'cyart', start: 2024, end: 2025,
    desc: '沉寂近 40 年的戲院，縣府核定 2 千萬元修繕後重新亮燈，為沙美商圈注入活力。年份為概略值。' },
  { id: 'nangan_airport', name: '南竿機場航站擴建', cat: 'transport', gov: 'central', county: 'LIE', type: 'airport', start: 2023, end: null,
    desc: '民航局在建的南竿機場航站擴建工程；馬祖大橋完工前仍維持南北竿雙機場營運。開工年為概略值。' },
  { id: 'ph_museum', name: '澎湖生活博物館', cat: 'public', gov: 'central', county: 'PEN', type: 'nmth', start: 2005, end: 2010,
    desc: '介紹澎湖人生活和海洋文化的博物館，2009 年完工、2010 年 4 月 3 日開館。開工年為概略值。' },
  { id: 'ph_reclaim', name: '澎湖開拓館', cat: 'public', gov: 'local', county: 'PEN', type: 'cyart', start: 2001, end: 2003,
    desc: '修復日治時期的澎湖廳長官邸，2003 年 7 月開館，介紹澎湖開拓史。開工年為概略值。' },
  { id: 'mg_terminal', name: '馬公港旅客服務中心（整建）', cat: 'transport', gov: 'central', county: 'PEN', type: 'cruise', start: 2023, end: 2025,
    desc: '台灣港務公司出資整建的馬公港客運大樓，2025 年重新啟用。開工年為概略值。' },

  // ── 第十四批：運動中心、社會住宅、美術館、西濱快速公路 ──
  { id: 'zs_sports', name: '臺北市中山運動中心', cat: 'public', gov: 'local', county: 'TPE', type: 'convention', start: 2001, end: 2003,
    desc: '台北市第一座市民運動中心，有溫水游泳池、羽球場和健身中心，2003 年 3 月啟用並委外經營。開工年為概略值。' },
  { id: 'bt_sports', name: '臺北市北投運動中心', cat: 'public', gov: 'local', county: 'TPE', type: 'convention', start: 2002, end: 2004,
    desc: '北投區的市民運動中心，2004 年 6 月啟用。開工年為概略值。' },
  { id: 'xinglong_ph', name: '興隆公共住宅', cat: 'public', gov: 'local', county: 'TPE', type: 'village', start: 2013, end: 2017,
    desc: '在文山區原安康平宅基地上興建，是台北市第一個落成的社會住宅。年份為概略值。' },
  { id: 'jiankang_ph', name: '健康公共住宅', cat: 'public', gov: 'local', county: 'TPE', type: 'village', start: 2015, end: 2018,
    desc: '台北市繼興隆公宅之後第二個落成的社會住宅，2018 年 6 月 1 日開放入住。開工年為概略值。' },
  { id: 'desui_ph', name: '中和德穗安居社會住宅', cat: 'public', gov: 'local', county: 'NTP', type: 'village', start: 2025, end: null,
    desc: '1 幢 2 棟、地上 14 層共 339 戶的社會住宅，預計 2029 年完工。' },
  { id: 'tnam1', name: '臺南市美術館一館', cat: 'public', gov: 'local', county: 'TNN', type: 'cyart', start: 2015, end: 2018,
    desc: '修復 1931 年的臺南警察署作為館舍，外牆恢復原本的黃色，2018 年 10 月開始營運。開工年為概略值。' },
  { id: 'th61_cha', name: '台 61 線西濱快速公路（彰化段全線通車）', cat: 'transport', gov: 'central', county: 'CHA', type: 'interchange', start: 2010, end: 2019,
    desc: '被稱為「窮人高速公路」的西部濱海快速公路，彰化芳苑到大城段在 2019 年 12 月通車，彰化段全線完工。開工年為概略值。' },
  { id: 'th61_hsz', name: '台 61 線鳳鼻—香山段（補足斷鏈）', cat: 'transport', gov: 'central', county: 'HSZ', type: 'interchange', start: 2025, end: null,
    desc: '台 61 線唯一的斷鏈路段，約 10 公里，目前要借道台 15 線，預計 2034–2035 年完工。開工年為概略值。' },

  // ── 第十五批：能源、水利、機場 ──
  { id: 'formosa1', name: '海洋竹南離岸風場', cat: 'energy', gov: 'private', county: 'MIA', type: 'windfarm', start: 2017, end: 2019,
    desc: '台灣第一座商業規模離岸風場，在竹南龍鳳漁港外海；2017 年豎立示範風機，2019 年 11 月啟用，共 22 座風機、128 MW。' },
  { id: 'tpc_owf1', name: '台電離岸風電一期', cat: 'energy', gov: 'central', county: 'CHA', type: 'windfarm', start: 2019, end: 2021,
    desc: '彰化芳苑外海，21 座風機、裝置容量 109.2 MW，2021 年底正式商轉。開工年為概略值。' },
  { id: 'gch_owf', name: '大彰化離岸風場', cat: 'energy', gov: 'private', county: 'CHA', type: 'windfarm', start: 2020, end: 2025,
    desc: '沃旭能源開發的離岸風場群，各階段完工併網後總裝置容量約 1.82 GW，可供約 200 萬戶家庭用電。年份為概略值。' },
  { id: 'tc_lng', name: '台中液化天然氣接收站（中油二接）', cat: 'energy', gov: 'central', county: 'TXG', type: 'lng', start: 2005, end: 2009,
    desc: '台中港的第二座 LNG 接收站，2009 年 7 月啟用；三期擴建施工中、四期規劃中，完成後年處理量可達 1300 萬噸。開工年為概略值。' },
  { id: 'gt_lng', name: '觀塘第三天然氣接收站', cat: 'energy', gov: 'central', county: 'TYN', type: 'lng', start: 2019, end: 2025,
    desc: '桃園觀塘工業區的第三座 LNG 接收站，經過藻礁保育爭議，2025 年底試運轉並逐步商轉。開工年為概略值。' },
  { id: 'zw_pipe', name: '曾文南化聯通管', cat: 'energy', gov: 'central', county: 'TNN', type: 'waterpipe', start: 2021, end: 2024,
    desc: '連接曾文水庫和南化水庫的輸水管，讓水可以調度送到高雄，工程進度超前，2024 年完工。開工年為概略值。' },
  { id: 'khh_terminal', name: '高雄國際機場新航廈', cat: 'transport', gov: 'central', county: 'KHH', type: 'airport', start: 2025, end: null,
    desc: '總經費約 880 億元、分兩期興建，完成後年運量 1650 萬人次；第一期預計 2032 年前完工。' },

  // ── 第十六批：文創園區與航廈整建 ──
  { id: 'newhorizon', name: '臺北文創大樓', cat: 'commerce', gov: 'private', county: 'TPE', type: 'greenlib', start: 2009, end: 2013,
    desc: '伊東豊雄設計、位在松山文創園區旁的商場和辦公大樓，2013 年落成；營運單位和松山文創園區不同。開工年為概略值。' },
  { id: 'songshan_cp', name: '松山文創園區', cat: 'public', gov: 'local', county: 'TPE', type: 'cyart', start: 2008, end: 2011,
    desc: '把日治時期的松山菸廠修復成文創園區，2011 年對外開放，是台北設計展和各種展演的重要場地。年份為概略值。' },
  { id: 'tpe_t1', name: '桃園機場第一航廈整建', cat: 'transport', gov: 'central', county: 'TYN', type: 'airport', start: 2010, end: 2013,
    desc: '1979 年啟用的第一航廈大規模拉皮和擴建，2013 年 6 月重新啟用，年容量從 1200 萬提升到 1500 萬人次；目前正在評估拆除重建。' },

  // ── 第十七批：補齊缺口（駁二、華山）＋捷運路線逐條核對 ──
  { id: 'pier2', name: '駁二藝術特區', cat: 'public', gov: 'local', county: 'KHH', type: 'cyart', start: 2000, end: 2002,
    desc: '高雄港第二號接駁碼頭的舊倉庫，2000 年為了找國慶煙火施放場地被發現，整建後在 2002 年 3 月 24 日開放，之後從 3 座倉庫擴展到 26 座。' },
  { id: 'huashan', name: '華山 1914 文化創意產業園區', cat: 'public', gov: 'private', county: 'TPE', type: 'cyart', start: 2007, end: 2007,
    desc: '1914 年日治時期酒廠改建的文創園區，2007 年由台灣文創發展公司以促參方式取得營運權，是台灣第一個民間營運的文創園區，一年有上千場展演。' },
  { id: 'xinzhuang', name: '台北捷運新莊線', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#f8b61c', underground: true, start: 2001, end: 2013,
    desc: '中和新蘆線的新莊支線，台北市段在 2010 年 11 月通車，2013 年 6 月 29 日全線通車到迴龍。開工年為概略值。' },
  { id: 'dingpu', name: '板南線頂埔延伸段', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#0070bd', underground: true, start: 2009, end: 2015,
    desc: '板南線從永寧延伸到頂埔，現在也是三鶯線的起點。年份為概略值。' },
  { id: 'tc_shulin', name: '新北捷運土城樹林線', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#0070bd', underground: true, start: 2024, end: null,
    desc: '從土城延伸到樹林的捷運，已全面動工，目標 2031 年完工。開工年為概略值。' },
  { id: 'a23', name: '機場捷運延伸 A23 中壢站', cat: 'rail', gov: 'central', county: 'TYN', type: 'metro', line: '#8246af', cab: 'tymrt', underground: true, start: 2023, end: null,
    desc: '機場捷運從 A22 老街溪站再延伸到 A23 中壢站，和桃園鐵路地下化的中壢車站共構，預計 2028 年 7 月完工。開工年為概略值。' },

  // ── 第十八批：對照公開清單（體育場館、電廠、台積電廠區）補上的缺口 ──
  { id: 'tpe_stadium', name: '臺北田徑場', cat: 'public', gov: 'local', county: 'TPE', type: 'stadium', start: 2007, end: 2009,
    desc: '可容納約 2 萬人的田徑場，2009 年啟用，是 2009 台北聽障奧運的主場館。開工年為概略值。' },
  { id: 'hsq_gym', name: '新竹縣體育館', cat: 'public', gov: 'local', county: 'HSQ', type: 'arena', start: 2003, end: 2005,
    desc: '可容納約 8 千人的室內體育館，2005 年啟用，是職籃球隊的主場。開工年為概略值。' },
  { id: 'heping_gym', name: '臺北和平籃球館', cat: 'public', gov: 'local', county: 'TPE', type: 'arena', start: 2015, end: 2017,
    desc: '可容納約 7 千人的籃球館，為 2017 台北世大運興建，2017 年啟用。開工年為概略值。' },
  { id: 'linkou_power', name: '林口電廠更新改建', cat: 'energy', gov: 'central', county: 'NTP', type: 'powerplant', start: 2014, end: 2018,
    desc: '拆除舊機組、改建 3 部 800 MW 超超臨界機組，新 1 號機 2016 年 10 月商轉、新 2 號機 2017 年 4 月商轉，新 3 號機約 2018 年底併聯。' },
  { id: 'fab14', name: '台積電南科 Fab 14', cat: 'tech', gov: 'private', county: 'TNN', type: 'fab', fab: { sign: 'Fab 14' }, start: 2001, end: 2004,
    desc: '南部科學園區的 12 吋晶圓廠（GIGAFAB），是台積電目前六座超大晶圓廠之一。年份為概略值。' },
];

export const PROJECTS = [...EARLY, ...BASE, ...MORE];
