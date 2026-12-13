# 智慧名片系統 UI/UX 與 PWA (漸進式網頁應用) 部署驗證報告

> **2026-10-24 資料 bug 修正（sw bizcard-pwa-v75；工作區修改，未 commit、未 push）**：編輯名片不再弄丟表單外欄位（googleContactId、lineId…）；完整備份與客戶分頁備份帶 `cards_snapshot`，還原後「名片已刪但有紀錄」的客戶照樣出現；匯入沒有可用資料時照實說明。驗證 `_tools/data_test.mjs` 73/73。詳見更新記錄。

> **2026-10-21 QA 修正（sw bizcard-pwa-v71；已 commit、未 push）**：洞察頁「使用標籤數」改成名片實際用到的不重複標籤數，與標籤雲一致。詳見更新記錄。

> **2026-10-20 首頁視覺改版「青瓷名片匣」（sw bizcard-pwa-v69→v70；已 commit、未 push＝未上線）**
> - 為什麼：UI/UX 評比扣分＝首屏個人名片卡、三格 0、掃碼虛線框份量接近、主鈕偏小；桌機把手機版拉寬、大片空框。照 `05_品牌資源\01_品牌規範\05_App套用範本\App版面美化做法.md` 做三樣看得見的東西。
> - 主題：交換名片的場合——青瓷綠名片匣＋象牙卡紙＋黃銅細線（深色預設、淺色都有）。「我的」頁最上面＝主視覺大卡「收到名片，拍一下就存好」＋唯一主要行動「拍照掃名片」（Fluent 按鈕）＋次要框線鈕「手動輸入」。桌機「我的」頁兩欄（左個人名片＋統計＋聯絡資訊｜右掃碼交流）。CRM（crm.html，iframe）同步換色、標題字型、線條圖示。
> - 套件（全部 vendor 自帶）：Fluent UI Web Components 3.1.3（MIT，只打包 `<fluent-button>`，`vendor/fluent-ui/` 83KB，`_tools/build_fluent_vendor.mjs`）；Noto Serif TC 2.002 宋體子集（OFL-1.1，改名 BC Serif，`vendor/serif-ui/bc-serif.woff2` 239KB，收 index.html＋crm.html 用字，`_tools/build_serif_font.py`；**改介面文字後要重跑**）；Fluent Emoji 3D（MIT，6 張 128px，`_tools/build_fluent3d.py`）；線條圖示沿用既有 Tabler 子集（新增 ti-alarm，已重跑 `_tools/subset_tabler.py`）。
> - 只改呈現：新增名片、AI 金鑰流程與提示、隱私說明、CRM 資料都沒動；使用者自選的虛擬名片配色（vc-theme-*）不動。
> - 測試（本 App 第一支自動測試）：`node _tools/ui_test.mjs <網址>`——第 1 節主要流程（手動輸入新增名片→列表→搜尋有／無結果→開 CRM 看到該客戶→拍照掃名片沒金鑰提示）改前 11/11、改後 11/11；全套 37/37。品牌檢核 0 FAIL／0 WARN。
> - 部署：GitHub Pages，`git push origin main` 即上線（本次未 push）。

本報告新增了針對 **PWA (Progressive Web App)** 的部署與安裝驗證說明，以利您順利將系統當成手機 App 進行安裝與離線使用。

---

## 🛠 優化與 PWA 支援亮點

### 1. PWA (漸進式網頁應用) 支援 (App 化)
為了實現您的需求，並以最輕量的方式轉化為手機 App 運作，我們已建立完整的 PWA 規格：
- **`manifest.json`**：設定了 App 的名稱（智慧名片管理系統）、圖示、啟動背景色與全螢幕獨立運行模式。
- **`sw.js` (Service Worker) 離線核心**：
  - 新建了 [sw.js](file:///C:/Users/c0787/Desktop/名片管理/sw.js) 服務線程檔案。
  - 實作了 **Network-First (網路優先)** 快取防線策略：當有網路時優先下載最新版面並更新快取；當手機在斷網或收訊不佳的地方時，會自動調出本機快取的 `index.html` 與相關字型、圖示資源，**確保 App 隨時隨地可開啟用**。
- **Service Worker 註冊機制**：
  - 在 `index.html` 啟動進入點加入了註冊語句，確保瀏覽器成功偵測到 PWA 規範。

---

## 📱 手機 App 安裝與部署指南

要把本專案變成手機 App 執行，請照著以下步驟操作：

### 第一步：上傳網頁 (二選一，推薦免費部署)
PWA 規定網頁必須在具有 `https://` 的加密安全網域下才能觸發安裝。
1. **方式 A (Vercel，最推薦新手)**：
   - 到 [Vercel 官網](https://vercel.com/) 免費註冊一個帳號。
   - 安裝 Vercel CLI 或將桌面上的「名片管理」資料夾拖曳上傳至 Vercel，即可獲得一個免費的 `https://xxxx.vercel.app` 專屬網址。
2. **方式 B (GitHub Pages)**：
   - 建立一個 GitHub 儲存庫 (Repository)，將專案上傳，並在設定中開啟 GitHub Pages，即可取得 `https://username.github.io/repository-name` 免費 HTTPS 網址。

### 第二步：在手機上「安裝」為 App
* **iPhone (iOS) 系統**：
  1. 使用手機 **Safari 瀏覽器** 開啟您部署的網址。
  2. 點擊瀏覽器底部的 **「分享」** 按鈕（向上箭頭的方塊）。
  3. 滑動並選擇 **「加入主畫面」** (Add to Home Screen)。
  4. 點擊「新增」。您的手機桌面就會多出名片系統的 App 圖示！
* **Android (安卓) 系統**：
  1. 使用手機 **Chrome 瀏覽器** 開啟您的網址。
  2. 點擊右上角「三個點」選單，或直接在底部彈出的提示中點擊 **「安裝應用程式」** (Install App) 或 **「新增至主畫面」**。
  3. 確認安裝後，App 就會以原生樣式出現在您的手機應用程式列表與桌面上！

---

## 🏪 Google Play 上架進度（更新：2026-06-13）

> **目前狀態：尚未上架。Google Play 開發者帳號「還沒有申請過」。**

採 **TWA（Trusted Web Activity）** 路線——Android App 是個指向線上版網站（`fullmodel-star.github.io`）的薄殼，內容即時從網站載入，故網站更新後 **App 不需重新打包**（除非更動 App 名稱／套件 id／圖示／啟動網址）。

| 步驟 | 狀態 |
|---|---|
| ① 前置（manifest、icons 192/512/maskable、`privacy.html`、`sw.js` 離線）| ✅ 完成 |
| ② PWABuilder 產生套件（`名片管理.aab`、`.apk`、`signing.keystore`、`signing-key-info.txt`；套件名 `io.github.fullmodel_star.twa`）| ✅ 完成（桌面「名片(G)」夾）|
| `assetlinks.json` 部署到網站 `.well-known/` 並驗證（App 無網址列）| ✅ 完成 |
| ③ **註冊 Google Play 開發者帳號（一次性 US$25）** | ⬜ **尚未申請** |
| ④ Play Console 上傳 `.aab` ＋ 商店素材（截圖、功能圖 1024×500、512 圖示、隱私頁網址、說明、內容分級、資料安全表單）| ⬜ 待辦 |

**上架前須確認**：
- **資料安全表單（Data Safety）**：本 App 會用 Google 登入、把名片照片送 Google Gemini 做 OCR、可同步至 Google 通訊錄；需如實申報，並在隱私頁補述「名片照片會傳送至 Google Gemini 進行文字辨識」。
- **權限**：相機（掃名片）、NFC、讀取通訊錄（從手機匯入）需對應說明。
- **⚠ 圖示（2026-12-13）**：桌面「名片(G)」夾裡的 `.aab`／`.apk` 是舊圖示打包的；網頁版 12-13 已換 GPT 插畫新圖示。真正上架前要用 PWABuilder 從線上版重新產生套件，商店 512 圖示也用 `05_品牌資源\03_App圖示_正式檔\02_安裝icon_其他家族\` 的新版。
- **Target API level**：Google 每年（約 8 月後）調高新上架門檻；`.aab` 若擱置過久才上，可能需用 PWABuilder 重新產生以符合當時的 targetSdk。
- **keystore 備份**：`signing.keystore` 與密碼／alias 務必另存（弄丟＝永遠無法更新 App）。
- **金鑰乾淨**：Gemini 金鑰為使用者自填、存於本機，無硬編碼密鑰（對審查為加分項）。
- 上架前建議用**真手機實機跑一次「雲端匯入＋辨識」**，確認計數在真實 Gemini 回應下也正確。

---

## 🔧 Bug 修正記錄


### 2026-10-03: 首訪不自己重整＋三個函式庫改自帶（離線）（sw bizcard-pwa-v59）
- **首訪自己重整**：sw activate 會 clients.claim()，首訪「沒有控制者→有控制者」也觸發 controllerchange，原本直接 reload。加 hadController，只有真的換版才重新載入。全新瀏覽器實測導覽次數 2→1。
- **CDN 改自帶**：Tabler Icons webfont 3.19.0、html2canvas 1.4.1、pdf-lib 1.17.1 原本從 jsDelivr 載入。這三個 <script>/<link> 沒有 crossorigin，瀏覽器取得的是 opaque 回應，而 sw.js 只快取 basic／cors 回應——實測 Cache Storage 裡根本沒有這三個檔，離線完全靠瀏覽器 HTTP 快取（被清掉就壞：名片截圖、PDF 簽名、所有圖示）。改放 vendor/（npm 官方包，與 jsDelivr 逐位元相同；各附 LICENSE.txt，皆 MIT），加進 sw 預先快取。改後 Cache Storage 有 4 個 vendor 檔。
- Tabler 字型只帶 woff2（865KB；CSS 原封不動，現代瀏覽器第一個就用 woff2，woff／ttf 共 3.7MB 不帶）。vendor 合計約 1.8MB，超過品牌規範「300KB 要寫理由」：理由＝原本每次首訪就從 CDN 下載同樣這些檔，改自帶只是換來源、讓離線可用。
- Google 登入（GSI）與 Google Fonts 維持外部：登入本來就要連網；字型離線會退回系統字。
### 2026-06-13: 多角色 UX 體檢後的全面修正（資料安全／離線／無障礙／效率）
依「6 種使用者角色 × 對抗式驗證」找出的問題，進行一輪全面修正：

* **資料安全（最高優先）**
  * **「完整備份」名實相符**：`exportFullJsonBackup` / `importFullJsonBackup` 改為含版本號的物件格式，一併打包並還原**個人名片、自訂群組、自訂標籤**（過去只備了 IndexedDB 名片，換機還原後這三類會靜默消失）。相容舊版陣列格式。
  * **重複偵測新增「合併保留一張」**：自動補齊缺漏欄位、聯集標籤、保留照片後刪除多餘者，避免「只能擇一刪」造成資料遺失。
* **離線與隱私**
  * QR Code 改為**內嵌 `qrcode-generator` (MIT) 於本機產生**，取代原本將姓名／電話／Email 送往第三方 `api.qrserver.com` 的做法 → **離線可用、聯絡資料不外傳**，並修正圓角裁切定位點安靜區的問題。`sw.js` 快取版本升至 `v15`。
* **新手上手**
  * 預設落點由空白「個人名片」改為「**總覽**」；頁首品牌與標語常駐、新增**深／淺色切換鈕**（原 `toggleTheme` 為無入口的死碼）。
  * 新增**首次使用歡迎卡**；AI 金鑰提示統一且可一鍵跳設定；批次辨識**開跑前先檢查金鑰**；拖放區文案改為手機導向「點此拍照或從相簿選取」。
* **效率（重度使用者）**
  * 名片清單**顯示公司**、新增**群組篩選**、支援**多選＋批次匯出/改群組/刪除**（吃目前勾選）；減少每張都貼「已處理」綠標的視覺雜訊。
* **無障礙／長輩**
  * 詳情刪除鈕補上文字與 `aria-label`；新增鍵盤焦點框、放大觸控目標（按鈕最小高度、社群小鈕、配色點）、底部分頁字級微調。
* **聚焦**：工具箱將 PDF 簽名／笑話／匯率／計時器等非核心功能收進「更多小工具」折疊區。
* **雲端匯入計數修正（第一輪）**：辨識進度區分「照片」與「名片」（一張照片可拆多張名片，故兩數本就不同），移除「處理中 N／完成 N」同數字的矛盾顯示；修正匯入 toast 與對話框因 `alert()` 凍結重繪造成的差一張（9 vs 10）；續抓提示標明「每批最多 100 張」。
* **雲端匯入計數修正（第二輪，3 身分模擬找出的結構性根因）**：
  * 空白照片（AI 讀不到名片）原本被靜默計為「成功」→ 改為獨立 `空白 N` 狀態、搬到雲端「辨識失敗」夾供回查。
  * 失敗(error) 照片原本永不離開佇列、跨批跨重開一直累加 → 改為辨識失敗即移出佇列，清單筆數恆等於本批 wait 數。
  * 補上**「停止辨識」按鈕**（原本 `isScanning` 無處設回 false，三個停止判斷形同虛設，掃到一半停不下來）。
  * 佇列新增**「共 N 張（待辨識／完成／失敗）」標題**；開 App 主動提示「已還原上次未辨識的 N 張」；匯入對話框標明「含先前殘留 N 張」——解決「只匯入 N 張卻顯示 /更多」的困惑。
  * 雲端項目改存正式 `fileName` 欄位（`blob.name` 在 IndexedDB 重整後會遺失，原本全顯示「雲端硬碟圖片」）。
  * 多批匯入新增**整場累計**與最後一批總結（原本只報本批、最後一批靜默結束）。完成訊息可端到端對帳：成功＋空白＋失敗＝進佇列數，再＋下載失敗＝原始張數。

### 2026-05-23: 修正 Google Drive 同步出現 textContent of null 的錯誤
* **問題原因**：
  在點擊「智慧同步導入」時，系統會調用 `showToast()` 彈出提示訊息（例如：*「正在讀取雲端未辨識照片清單...」*）。但由於 HTML 中遺漏了 `<div id="toast">` 容器，導致 `document.getElementById('toast')` 回傳 `null`，進而引發 `Cannot set properties of null (setting 'textContent')` 錯誤，造成同步流程中斷。
* **修正方案**：
  已在 [index.html](file:///C:/Users/c0787/Desktop/名片管理/index.html) 中加入 `<div id="toast" class="toast"></div>` 提示容器。現在提示與同步功能皆可正常運作。

### 2026-05-23: 優化手機版分頁欄 (Tabs) 擠壓排版
* **問題原因**：
  原先的 `.tabs` 設計沒有設定溢出滾動與防換行，在寬度較窄的手機螢幕上，五個分頁標題會被強制擠壓，導致文字直向折行（如「名、片、庫」垂直排列），視覺效果不佳且不易點擊。
* **修正方案**：
  - 將 `.tabs` 加上 `overflow-x: auto;` 與 `-webkit-overflow-scrolling: touch;`，使其在小螢幕上可以像原生 App 一樣以橫向滑動方式呈現。
  - 加上 `scrollbar-width: none;` 與 `display: none;` 隱藏瀏覽器滾動條，保持介面極簡美觀。
  - 將 `.tab` 設定 `min-width: max-content;` 與 `white-space: nowrap;`，確保文字絕不折行，保持完美的水平排版。
  - 加寬按鈕內距至 `padding: 9px 16px;`，更符合人體工學、方便手機觸控點擊。

### 2026-05-23: 「我的個人名片」支援 AI 拍照辨識自動帶入與 vCard QR Code 生成
* **新增功能**：
  - **AI 拍照/上傳辨識**：在「我的個人名片」編輯畫面中，新增了「拍照/上傳個人名片由 AI 自動填寫」功能。使用者可以直接拍照自己實體名片或上傳檔案，系統會經由 Gemini AI 進行 OCR 辨識，自動把姓名、職稱、公司、部門、電話、手機、電子信箱、地址等欄位自動填入，免去手動輸入的麻煩。
  - **vCard QR Code 動態生成**：當您的個人資料設定完成後，主畫面會自動呈現動態生成的 QR Code。當別人用手機相機掃描您的 QR Code 時，可以一鍵直接將您的聯絡資訊匯入他們手機的通訊錄中（支援 iOS 聯絡人與 Android 聯絡人）。

## 2026-09-30 icon v5 換版

- 依稜線 icon v5 定案重出安裝 icon：bizcard＝CARD（5 檔）。
- 規則：≥128px 為「主圖＋功能字＋底部 RIDGELINE」；48／64 去字；16／32 去字去跳色；apple-touch 180 滿版不透明；maskable 無字滿版。
- 來源＝品牌正式檔 `05_品牌資源/03_App圖示_正式檔/`（byte 一致）；原檔備份在 `03_App圖示_正式檔/_backup_v5前_20260930_App端/`。
- 同日最終確認：底部 `RIDGELINE` 署名字級最終為畫布 5%，有字尺寸（≥128、180、icon.svg）已重出；小尺寸與 maskable 未動。
- 同日：手機 icon（maskable）改為有字版（B 版：大圖卡縮 0.72 倍＋RIDGELINE 6.5%），已升 sw 並部署（未上線的 App 只 commit）。
- 狀態：已於 2026-09-30 升 sw、commit、部署並以公開網址驗證（部署紀錄見 05_品牌資源/05_對外網站/docs/icon-proposals-2026-09-30/OUTPUT-2026-09-30-v5正式輸出.md）。

## 2026-10-01 修復：桌面寬度客戶分頁右側露出半截詳情面板（sw v57→v58；工作區修改，未 commit／未部署）

- **症狀**：1280 寬「客戶」分頁（iframe crm.html）沒選客戶時，右側仍露出詳情面板一截，「‹ 返回」「✎ 記一筆／⏰ 設提醒」被右邊界切掉（上線前稽核 E.json）。
- **根因**：`.detail` 是 `position:fixed; inset:0; max-width:480px; margin:0 auto`（置中 480 寬），關閉時只 `translateX(100%)`＝位移自身 480px。視窗寬於 480 時面板左緣從 (W-480)/2 只移到 (W+480)/2，1280 寬時停在 880～1360，左邊 400px 留在畫面內。手機寬（≤480）面板等於全寬，位移 100% 剛好出畫面，所以手機看不出來。
- **修法**：crm.html 第 62–64 行：關閉時改 `translateX(calc(50vw + 50%))`（任何寬度都剛好推出視窗右緣）並 `visibility:hidden`（隱藏時不可被點、不可被 Tab 到），visibility 延遲 .22s 讓滑出動畫照常播；`.open` 時立即 visible。
- **驗證**：本機 1280／390 × 深／淺（假客戶「測試客戶甲」只寫在測試用暫時瀏覽器設定檔）：0 例外；關閉時面板 left＝視窗寬、hidden；開啟時 1280 在 400～880、390 在 0～390，按鈕全在畫面內；開了再關也正確回到 hidden。
