# mx-infonavit-pts 專案知識庫

> 最後壓縮日期：2026-12-28
> 本檔為 `mx-infonavit-pts` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；壓縮後維持精簡）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在墨西哥工作的受僱者與購屋家庭不需連網或登入，即可秒懂「5% 雇主 Subcuenta de Vivienda 累積、Infonavit（依 2026 UMA 階梯利率）vs 銀行房貸月付與總利息差異、以及 30% DTI 安全購屋上限」。

### 🏛️ 不可動憲法原則
- **100% 本機離線零上傳**：薪資、存款與負債完全留在本機 `localStorage`，不帶參數分享、不要求 NSS/CURP。
- **整數分（Centavos）精算與法規可追蹤**：所有金額以整數 centavos 運算並確保攤還本金守恆（零尾差）；`calc.js` 固定導出 `LAW_META`（`MX / 2025-2026 / reviewDue: 2027-02-01`），過期顯示低調黃條但保持開放試算。
- **雙導流與極簡主頁**：`#language` 與 `#share`（純個人試算，R053）收折於「？」彈窗頂端，`#moreApps` 放「？」底部（R110）；桌機一屏雙欄、手機 3 語意分頁、A4 一鍵乾淨列印。

### 🗣️ 真人關鍵原話摘錄
- 2026-12-27：「真人比評審團更貴。減少真人的介入」——出廠前須在 AI 內部完成硬防線全綠 ⇄ 獨立唯讀評審團 2.1 實看雙端截圖達 ≥ 90 分且零 P0/P1 閉環。

## 💡 第二層：給人看的技術真相與決策依據

- **2026-12-28｜Infonavit 階梯利率與 2026 INEGI UMA 基準**：2026-02-01 起 UMA 月額為 `$3,566.22 MXN`（日額 `$117.31 × 30.4`）；Infonavit Crédito Tradicional 依「月薪 ÷ 月 UMA」配對 `3.69%`（≤ 2.6 UMA）至 `10.45%`（≥ 6.6 UMA）固定利率，表格以 41 階整數 basis points 內建於 `calc.js`，並於進階區提供自訂利率開關供 Cofinavit／特殊方案覆寫。
- **2026-12-28｜Precalificación（T100 與 1,080 點）只能顯示參考帶**：實際 Infonavit 積分受雇主按時繳納紀錄與個人年齡／合約類型影響，僅能以連續 IMSS bimestres 與薪資估算參考落點（T100 低薪快速通道或傳統 1,080 點門檻），畫面與免責皆明示須至 *Mi Cuenta Infonavit* 查核。
- **2026-12-28｜Beta 期雙語 `[es, en]` 取捨**：依 `(A)` 類硬法規規範，Beta 期先完備墨西哥當地語言 `es` 與備援 `en`，其餘瀏覽器首選語系自動回退 `en`；`tools/directory-names.json` 與 `docs/HANDOFF.md` 已先備齊全部 18 語公開名稱與簡介，摘 `Beta` 轉正前再擴充完整 18 語 UI。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- **2026-12-28｜桌機右欄雙視圖切換 + 手機 3 分頁共用同一組 `role="tab"`**：將 `.tabs` 置於 `.workspace` 內，手機 `<920px` 顯示 3 頁（`Simulator / Compare & DTI / 5% & Schedule`），桌機 `>=920px` 隱藏 `#tabInputs`、把 `.tabs` 放右欄頂端切換比較表與年度攤還表，使桌機 `1280×800` `shRatio=1.00` 零捲軸一屏收盡。

### 踩坑與解法
- **2026-12-28｜`@media (min-width: 920px)` 寫在 `.breakdown-grid` 之前遭覆蓋**：首輪把桌機 4 欄規則寫在檔案前段，結果被後方的 `.breakdown-grid { repeat(2, ...) }` 蓋掉導致桌機右欄多出 52px 與雙捲軸。解法：將 `@media (min-width: 920px)` 移到一般樣式之後（`@media print` 之前），並限縮 `.right-col` `max-height: calc(100dvh - 104px)`，使 `scrollH = 800`、`rightScrollH = 663 / 663`。
- **2026-12-28｜手機 5 欄年度表寬度截斷**：`390px` 視口下 `.cmp-table .num { white-space: nowrap }` 搭配長表頭會把第 5 欄裁出畫面。解法：手機 `@media (max-width: 600px)` 縮小表格字級與欄距（`0.7rem`、`padding: 5px 2px`）、允許 `th` 換行並精簡欄名，實測 `tableScrollW === wrapClientW`（344px）零截斷。
- **2026-12-28｜R105 `@media screen` 下的 `[hidden]` 元件列印防護**：R105 限縮為 `@media screen { [hidden] { display: none !important; } }` 後，具顯式 `display: flex` 的 `#lawReviewBanner` 在列印時會露出空框；解法：於 `@media print` 補上 `[hidden]:not(.panel) { display: none !important; }`。

### 🚫 故意不做／已否決方案
- **不要求輸入 NSS / CURP 或聯網查詢**：守住 R053 與零上傳隱私底線，僅作離線金額與規則試算。
- **不以複雜 Cofinavit / Fovissste 雙貸混算塞滿首屏**：80/20 聚焦「5% Subcuenta + Infonavit vs 銀行 + 30% DTI」，僅在折疊進階選項保留自訂利率覆寫。

## 📥 第四層：近期討論收件區（待壓縮）

- 2026-12-28：完成 v001 · Beta 開發、20/20 單元測試、`stability-lint --strict` 0 error/0 warn、`stability-smoke` 8/8、評審團 2.1 Round 2 實得 93/100（零 P0/P1）並補齊 3 項 P2 微瑕；待 GH 發布員單線建倉與 Pages 發布。
