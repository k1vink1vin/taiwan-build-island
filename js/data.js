// 台灣建設島的資料
// 年份為整理用的概略值，若有錯誤歡迎發 PR 修正。

export const CATEGORIES = {
  rail:      { name: '軌道建設', color: '#e4572e' },
  transport: { name: '交通建設', color: '#2e86ab' },
  public:    { name: '公共建築', color: '#6f9a2f' },
  landmark:  { name: '地標',     color: '#a66bd1' },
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
export const PROJECTS = [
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
  { id: 'xinyi', name: '台北捷運信義線', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#e3002c', underground: true, start: 2006, end: 2013,
    desc: '淡水信義線的東段，從中正紀念堂延伸到象山，2013 年通車。' },
  { id: 'songshan', name: '台北捷運松山線', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#008659', underground: true, start: 2008, end: 2014,
    desc: '松山新店線的北段，沿南京東路到松山車站，2014 年通車。' },
  { id: 'wanda', name: '台北捷運萬大線', cat: 'rail', gov: 'local', county: 'TPE', type: 'metro', line: '#a1d884', underground: true, start: 2014, end: null,
    desc: '從中正紀念堂經萬華、中和到土城、樹林的地下捷運，施工中，第一期會先通車。' },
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
  { id: 'nanshan', name: '台北南山廣場', cat: 'landmark', gov: 'private', county: 'TPE', type: 'nanshan', start: 2014, end: 2018,
    desc: '高 272 公尺，造型取自「門」，在台北 101 旁邊，2018 年完工。' },

  // ── 新北市 ──
  { id: 'circular', name: '台北捷運環狀線（第一階段）', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#fedb00', start: 2009, end: 2020,
    desc: '從新店大坪林到新北產業園區的中運量高架捷運，2020 年通車。' },
  { id: 'sanying', name: '新北捷運三鶯線', cat: 'rail', gov: 'local', county: 'NTP', type: 'metro', line: '#77c4e0', start: 2016, end: null,
    desc: '從頂埔到三峽、鶯歌，再延伸到桃園八德的高架捷運。通車時程請以官方公告為準。' },
  { id: 'danhai', name: '淡海輕軌', cat: 'rail', gov: 'local', county: 'NTP', type: 'lrt', line: '#3fa9c9', start: 2014, end: 2018,
    desc: '新北市的第一條輕軌，綠山線在 2018 年通車，藍海線第一期在 2020 年通車。' },
  { id: 'ankeng', name: '安坑輕軌', cat: 'rail', gov: 'local', county: 'NTP', type: 'lrt', line: '#c39b6a', viaduct: true, start: 2016, end: 2023,
    desc: '連接新店安坑和十四張的輕軌，2023 年通車，有一段高架經過山區。' },
  { id: 'danjiang', name: '淡江大橋', cat: 'transport', gov: 'central', county: 'NTP', type: 'danjiang', start: 2019, end: 2025,
    desc: '跨越淡水河口的單塔斜張橋，設計者是建築師札哈・哈蒂（Zaha Hadid），2025 年通車。' },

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
  { id: 'tcmrt', name: '台中捷運綠線', cat: 'rail', gov: 'local', county: 'TXG', type: 'metro', line: '#88c440', start: 2009, end: 2021,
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
  { id: 'gangshan', name: '高雄捷運岡山路竹延伸線（一期）', cat: 'rail', gov: 'local', county: 'KHH', type: 'metro', line: '#e2231a', start: 2017, end: 2024,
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
