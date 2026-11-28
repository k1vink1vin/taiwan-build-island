# 🏝️ 台灣建設島 Taiwan Build Island

用 [three.js](https://threejs.org/) 做的 3D 低多邊形「建設島」。島是台灣的形狀，上面放了 **2010 年以後已完成或施工中**的台灣建設：

| 分類 | 例子 |
|---|---|
| 🚇 軌道建設 | 桃園機場捷運、環狀線、淡海輕軌、高雄環狀輕軌、台中捷運綠線、南迴電氣化、鐵路地下化／高架化 |
| 🛣️ 交通建設 | 蘇花改、五股楊梅高架、淡江大橋、金門大橋、桃園機場第三航廈、高雄港第七貨櫃中心 |
| 🏛️ 公共建築 | 臺中國家歌劇院、衛武營、北藝中心、高流、北流、故宮南院、臺北大巨蛋、綠美圖 |
| 📍 地標 | 陶朱隱園、南山廣場、高雄港埠旅運中心、河樂廣場、高跟鞋教堂 |

## 功能

- 每個建設都放在它真實位置附近的島上，並有專屬的 3D 模型（列車、輕軌、汽車、飛機、貨櫃起重機都會動）
- **時間軸**：拖動或播放 2010 → 2026，看建設一個一個蓋起來；施工中的會有鷹架和起重機
- 依分類、完成狀態篩選，可以搜尋建設或城市
- 點建築或清單會飛過去，顯示介紹卡
- 高鐵從南港開到左營，中央山脈、城市、海浪、船
- 日／夜切換、自動旋轉、手機版介面

## 本機執行

因為使用 ES modules，要用本機伺服器開，不能直接雙擊 `index.html`：

```bash
python3 -m http.server 8000
```

然後打開 <http://localhost:8000>。

## 部署到 GitHub Pages

1. 把這個資料夾推到 GitHub 上的一個 repo（`main` 分支）
2. 到 repo 的 **Settings → Pages**，把 **Source** 設為 **GitHub Actions**
3. 之後每次 push 到 `main`，`.github/workflows/pages.yml` 都會自動部署

不需要 build，所有東西都是靜態檔案，three.js 從 jsDelivr CDN 載入。

## 新增建設

編輯 [`js/data.js`](js/data.js)，在 `PROJECTS` 加一筆：

```js
{ id: 'my-project', name: '名稱', cat: 'public', type: 'museum',
  city: '城市', lon: 121.5, lat: 25.0, start: 2020, end: 2024,  // end: null 表示施工中
  desc: '一段介紹' },
```

- `cat`: `rail` / `transport` / `public` / `landmark`
- `type`: 模型樣式，可用的有 `metro` `lrt` `railline` `station` `tunnel` `highway` `bridge` `airport` `port` `opera` `wave` `cubeball` `hall` `hexes` `palace` `museum` `pentagon` `arena` `exhibit` `library` `wedge` `twist` `skyscraper` `cruise` `plaza` `heel`（在 [`js/models.js`](js/models.js) 裡）

## 檔案結構

```
index.html        介面
style.css         樣式
js/main.js        場景、島、配置、時間軸、互動
js/models.js      各種建築的 3D 模型
js/data.js        建設資料
```

## 資料說明

年份和描述是整理用的概略資料，不是官方資料。部分施工中的項目（例如萬大線、三鶯線、台南鐵路地下化）進度會變動，請以主管機關公告為準。發現錯誤歡迎開 issue 或 PR。
