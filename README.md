# 宇宙中的灰辰｜v7.3

v7.3（12/5 凌晨）：籤紙外側改成 Y2K 夢幻銀河珍珠金屬色（籤片、字和圖案不變）；開獎海報上集滿的賞別會貼直向紅色「終了」貼紙；修正盒子裡的籤點不到的問題。只要重新上傳網站檔案，試算表和 GAS 不用動。

v7.2 是 12/5 第二輪回饋的修改：一番賞盒子裡的籤改成 Fig.1 樣式、每張不同，盒口更朝向畫面，蓋子內側可以放照片；拍貼機要按 START 才倒數，同一畫面可以退幣返回；C-1 角色卡、C-2 明信片、C-3／D-3 相框重新設計；故事館加上連線測試、補充調查、AI 提示三、直接看答案、章節報告、管理局廣播、16 張原創迷因卡、結案報告和下班模式聊天；三顆鵪鶉星各對應一個名字；設定頁可以下載、匯入、清除資料，進度會備份到試算表的 Players 分頁（照片不上傳）。規格書在 Claude Docs 的「v7.2 定案規格書」分頁。

| 資料夾／檔案 | 用途 |
|---|---|
| `site/` | 前端網站。把資料夾**裡面的東西**上傳到 GitHub repo 的最外層 |
| `gas/Code.gs` | GAS 後端，貼到試算表的 Apps Script（整份取代舊的程式） |
| `sheets/灰辰內容試算表範本.xlsx` | v7.2 的完整試算表範本 |
| `preview/` | 網站截圖，方便先看長相 |
| `originals/面紙包去背.png` | 面紙包去背原圖 |

> `sheets/`、`gas/`、`preview/` 都**不要**上傳到 GitHub：試算表範本裡有最後的信和後門密碼。API 金鑰只放在 GAS 的指令碼屬性。

## 從 v7.1 升級到 v7.2

### 1. 試算表

這次動到的分頁比較多，最省事的是重新匯入範本（「檔案 → 匯入 → 上傳 → 取代試算表」），之前在試算表改過的字或照片網址再貼回去。想手動補的話：

- `Config` 新增：`box_lid_image`、`story_warmup_q`、`story_warmup_keywords`、`story_warmup_near`、`story_warmup_reply`、`story_reveal_after`、`story_followup`、`story_free_chat`、`story_leak_ignore`、`quail_stars`、`quail_note`、`cloud_save`（值照範本）。
- `Story` 在 `correct_reply` 後面插入 `followup` 欄（12 題補充調查）。
- `Chapters` 最右邊新增 `interlude` 欄（管理局廣播）。
- `Memes` 整個分頁換成範本的版本（多了 `art`、`when`，16 張）。
- `Roasts` 整個分頁換成範本的版本（多了 30 幾個情境）。
- `Prompts` 整個分頁換成範本的版本。**舊的 `persona_404`、`rules_common`、`story_task` 如果還留著舊內容，會蓋掉新的預設值**，所以一定要換，或把 value 欄清空。
- `Prizes` 的 C-1 `lines` 最後加一行：`能力｜企劃力 100、守規則 95、哇靠力 92、結報力 88、分點心 90、應援力 99`。
- `Players` 分頁不用建，GAS 第一次備份時會自動建立。

### 2. GAS（一定要換）

`gas/Code.gs` 整份貼上 → 存檔 →「部署 → 管理部署作業 → 編輯 → 新版本 → 部署」，網址不變。依序執行 `testContent`、`testStory`、`testChat`、`testOracle`、`testPlayers`，執行記錄都要有結果（`testPlayers` 會建立再刪除一列 `TEST-0001`）。

### 3. 網站（GitHub）

1. 「Add file → Upload files」，把 `site` 裡的 `assets`、`css`、`data`、`js`、`index.html` 一起拖進去，同名檔案會直接覆蓋（這次多了 `js/memeart.js`、`js/prizeart.js`、`js/cloud.js`）。
2. 上傳後在 GitHub 打開 `js/config.js` → 鉛筆圖示編輯，把 `/exec` 網址貼進 `GAS_API_URL: ''` 的引號裡，Commit。**每次覆蓋 config.js 都要再貼一次。**
3. 等 1～2 分鐘，用手機打開網址。

> v7.2 沒有換存檔名稱，v7.1 測試時的進度會保留；正式給宇辰玩之前，在設定按「清除所有資料」。

## 第一次安裝（還沒建過）

1. Google 雲端硬碟新增空白試算表 →「檔案 → 匯入 → 上傳」選 `灰辰內容試算表範本.xlsx` →「取代試算表」。
2. 試算表「擴充功能 → Apps Script」，把 `gas/Code.gs` 整份貼上，存檔。左側「專案設定 → 指令碼屬性」新增 `GEMINI_API_KEY`（Google AI Studio 申請），`GEMINI_MODEL` 選填（預設 `gemini-3.5-flash-lite`）。
3. 依序執行 `testContent`、`testStory`、`testChat`、`testOracle`、`testPlayers` 看執行記錄；第一次會要求授權，按「允許」。
4. 「部署 → 新增部署作業 → 網頁應用程式」，執行身分「我」、存取「所有人」，複製 `/exec` 網址。
5. 照上面「3. 網站」上傳，貼上網址。

## 可以在試算表調的東西

| 想改的 | 位置 |
|---|---|
| 盒子蓋子內側的照片 | Config `box_lid_image`（留空用 `final_prize_image_url`，都空就用插畫） |
| 籤紙左下角的 QR | Config `ticket_qr_image`、`ticket_qr_link`；Prizes `qr_image`／`qr_link` 可個別覆蓋 |
| 撕籤撕多少放手會自動開獎 | Config `tear_threshold`（預設 0.6） |
| 拍貼每張倒數幾秒（一次固定 3 張） | Config `booth_countdown`（預設 4） |
| 拍貼模板改名、換系列、隱藏、排序 | `BoothFrames` |
| C-1 角色卡的六項能力 | Prizes C-1 的 `lines`「能力｜…」那一行 |
| 故事館的暖身題 | Config `story_warmup_q`（留空就跳過）、`story_warmup_keywords`、`story_warmup_near`、`story_warmup_reply` |
| 答錯幾次出現「直接看答案」 | Config `story_reveal_after`（預設 6） |
| 答對後的補充調查問題 | `Story` 的 `followup`（留空就不問；全部關掉用 Config `story_followup`） |
| 每章修完的管理局廣播 | `Chapters` 的 `interlude` |
| 迷因卡的台詞、插畫、出現時機、自己的照片 | `Memes` 的 `caption`、`art`、`when`、`image_url` |
| 404 離線時的各種台詞 | `Roasts` |
| 404 的人設、規則、各種 AI 模式 | `Prompts`（留空就用 Code.gs 的預設值） |
| 結案後能不能繼續聊天 | Config `story_free_chat` |
| 三顆鵪鶉星的名字和說明 | Config `quail_stars`（用｜分隔）、`quail_note` |
| 進度備份到試算表 | Config `cloud_save`（FALSE 就不備份）；備份在 `Players` 分頁 |
| 關掉 AI | Config `story_ai`、`oracle_ai` 改成 FALSE |
| AI 每天最多幾次 | Config `ai_daily_limit`（預設 300；一個人玩完故事館約 50～90 次） |

照片和 QR 圖片都可以放在圖床，複製「圖片本身」的網址（結尾通常是 .png 或 .jpg）。迷因卡的 `image_url` 只放自己拍的照片。

## 測試清單

- iPhone Safari：盒子裡的籤每張不一樣；撕超過 60% 放手會自動開獎；開獎後點籤片、點大張都會打開獎品；C-1 角色卡翻面看到雷達圖；兩張明信片都能翻面。
- 拍貼機：投幣 → 簾子拉開 → 看到自己 → 按 START 才倒數（或按「退幣返回」拿回兌換幣）→ 拍 3 張 → 選模板 → 出口吐出成品 →「存到手機」選「儲存影像」。
- 故事館：連線測試 → 答錯會有迷因卡 → 說「提示」會給提示（第三段是 AI 寫的）→ 答錯 6 次出現「直接看答案」→ 答對後回答補充調查 → 第一章修完看到章節報告和管理局廣播。
- 卜卦：搖籤時籤都在筒子裡，擲筊正常；iPhone 會微微晃一下。
- 大廳：三顆星星各點一次，最後會連成鵪鶉座。
- 設定 → 我的資料：「立即備份」後試算表 Players 分頁多一列；用備份碼在另一台裝置還原；「下載我的資料」會下載 .json。
- Android：同上，另外撕籤過門檻、搖籤、擲筊時會震動。
- iPad、筆電：開獎海報兩欄、筆電故事館左右兩欄。
- 設定（⚙）最下面的 `Build v7.3-pearl` → 密碼（Config 的 `admin_password`）→「一鍵解鎖全部內容」看過所有獎品、籤、結案報告和信，最後按「清除所有資料」。

## 本機預覽

在 `site/` 資料夾執行 `python3 -m http.server`，打開 `http://localhost:8000`。不能直接雙擊 `index.html`，瀏覽器會擋。另外附的單檔預覽 `灰辰網站預覽.html` 可以直接雙擊打開（預覽沒有連 GAS，AI 用本機台詞、不會雲端備份）。
