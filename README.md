# 🏝️ 台灣建設島 Taiwan Build Island

用 [three.js](https://threejs.org/) 做的 3D 低多邊形「建設島」。

**22 個縣市各自是一座小島國**：每個縣市有自己的國旗、國界色帶、縣市府和地貌（都會、農田、丘陵、高山、熱帶、玄武岩、閩南聚落、石頭屋…）。
**中央路網把它們串起來**：台鐵環島線是一個正圓，沿線 16 個縣市依實際方位排在圓周上；高鐵、、國道 1／5／6 號、台 9 線用跨海大橋連接各縣市，每次進入一個縣市都會經過該縣市顏色的「國門」；離島則用航線和渡輪連接。

島上收錄 **2000 年以後已完成、施工中或已確定規劃**的建設，目前 216 項：

| 分類 | 例子 |
|---|---|
| 🚇 軌道建設 | 桃園機場捷運、環狀線、淡海／安坑輕軌、高雄環狀輕軌、台中捷運綠線、南迴電氣化、高鐵新站、鐵路地下化／高架化、高鐵延伸屏東 |
| 🛣️ 交通建設 | 蘇花改、五股楊梅高架、淡江大橋、金門大橋、桃園機場第三航廈、高雄港第七貨櫃中心 |
| 🏛️ 公共建築 | 臺中國家歌劇院、衛武營、北藝中心、高流、北流、故宮南院、臺北大巨蛋、綠美圖、向山遊客中心、客家文化館 |
| 📍 地標 | 陶朱隱園、南山廣場、高雄港埠旅運中心、河樂廣場、高跟鞋教堂、基隆塔、鐵花村 |
| 🛍️ 商場商辦 | 信義 A13、微風松高、統一時代、誠品南西、LaLaport 台中、三井 Outlet（林口、台中港、台南）、華泰名品城、裕隆城、宏匯廣場、遠東巨城、南紡購物中心、草衙道、台北雙子星 |
| 🔬 科技建設 | 台積電寶山 Fab 20、南科 Fab 18、中科 Fab 15／25、高雄 Fab 22、竹南 AP6、嘉義 AP7、Google 彰化資料中心、NVIDIA 北士科總部（規劃中） |
| ⚡ 能源水利 | 海洋竹南離岸風場、台電離岸一期、大彰化離岸風場、台中 LNG 接收站、觀塘第三天然氣接收站、曾文南化聯通管 |

**每個縣市裡，同類的建設集中在一個園區**：捷運鐵道園區、交通園區、公共建設園區、商業園區、半導體科技園區、地標園區，各有自己的地面顏色、圍籬和寫著園區名稱的大門。

## 幫忙補充建設

島上沒有的建設，請到 [「建議新建設」表單](https://github.com/k1vink1vin/taiwan-build-island/issues/new?template=new-project.yml) 填寫（需要 GitHub 帳號），只填名稱也可以。資料有誤請用 [「資料修正」表單](https://github.com/k1vink1vin/taiwan-build-island/issues/new?template=fix-project.yml)。網站右側面板和每張建設卡片上也有連結。

維護者整理建議時，可以用下面的指令列出還沒處理的表單：

```bash
gh issue list --label 建設建議 --state open
```

確認資料後加進 `js/data.js`，在 commit 訊息寫 `Closes #編號` 就會自動關閉該表單。

## 功能

- 捷運以各線車款的車頭為主角：地下線是從隧道口駛出的車頭，高架線是停在車站的列車；台鐵、機捷、輕軌也都有車頭
- 每個建設都有依照真實外觀做的模型，例如歌劇院的曲牆洞口、衛武營的波浪屋頂、北藝中心的方塊加圓球、台中車站保留的紅磚舊站、淡江大橋的單塔斜張和高雄輕軌沒有架空線
- 中央的線狀工程（機捷、南迴電氣化、蘇花改、五楊高架、高鐵延伸屏東）直接畫在路網上
- 高鐵、台鐵、捷運列車與國道車流都會動，離島有飛機和渡輪
- **時間軸**：拖動或播放 2010 → 2026，看建設一個一個蓋起來；施工中的有鷹架和塔吊
- 點縣市名稱或國旗可以看該縣市的「國情」：建設清單和中央串連的路線
- 地圖式操作：拖曳平移、右鍵（或雙指）旋轉、滾輪縮放；也能用方向鍵／WASD 或右下角的方向按鈕移動到其他縣市
- 依分類、狀態篩選，可以搜尋建設或縣市；日／夜切換、手機版介面

## 本機執行

因為使用 ES modules，要用本機伺服器開，不能直接雙擊 `index.html`：

```bash
python3 -m http.server 8000
```

然後打開 <http://localhost:8000>。

## 部署到 GitHub Pages

1. 把這個資料夾推到 GitHub 上的一個 repo（`main` 分支）
2. 到 repo 的 **Settings → Pages**，Source 選 **Deploy from a branch**，分支選 `main`、資料夾選 `/ (root)`
3. 之後每次 push 到 `main` 都會自動更新

不需要 build，所有東西都是靜態檔案，three.js 從 jsDelivr CDN 載入。

## 新增建設

編輯 [`js/data.js`](js/data.js)，在 `PROJECTS` 加一筆：

```js
{ id: 'my-project', name: '名稱', cat: 'public', gov: 'local', county: 'TXG', type: 'ptlib',
  start: 2020, end: 2024,  // end: null 表示施工中
  desc: '一段介紹' },
```

- `cat`: `rail` / `transport` / `public` / `landmark`
- 商場用 `type: 'mall', mall: { style: 'box' | 'outlet' | 'lifestyle', color, sign }`；廠房用 `type: 'fab', fab: { sign }`；捷運可用 `cab` 指定車頭樣式（`tpe` `circular` `tymrt` `tc` `kh` `sanying`）；還沒動工的加 `planned: true`
- `gov`: `central` 中央 / `local` 縣市 / `private` 民間
- `county`: 縣市代碼（見 `COUNTIES`，例如 `TPE` `NTP` `TXG` `KHH`）
- `type`: 模型樣式，對應 [`js/models.js`](js/models.js) 裡的 `B.xxx`。也可以用通用的 `metro`（`line` 線色、`underground`）或 `lrt`
- 中央的線狀工程用 `route` 取代 `type`：`{ kind: 'hsr' | 'mrt' | 'road', counties: [...] }` 是新路線，`{ on: 'tra', from: 'PIF', to: 'TTT', style: 'electrify' }` 是路網上的一段

## 檔案結構

```
index.html        介面
style.css         樣式
js/main.js        縣市島國、中央路網、地貌、時間軸、互動
js/models.js      各個建設的 3D 模型
js/data.js        縣市、中央路網、建設資料
```

## 資料說明

年份和描述是整理用的概略資料，不是官方資料。部分施工中的項目（例如萬大線、三鶯線、台南鐵路地下化）進度會變動，請以主管機關公告為準。發現錯誤歡迎開 issue 或 PR。
