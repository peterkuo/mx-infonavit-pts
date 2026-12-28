# mx-infonavit-pts 接手紀錄

## 專案定位與目前狀態（2026-12-28）

- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="MX"`（Mexico）
- **語系政策（Beta 期）**：雙語 `es` + `en`（其餘首選語系依 `languages.md` 回退 `en`）；`#language` 與 `#share` 均收折於「？」彈窗頂端（R127 / R053），`#moreApps` 置於「？」彈窗底部（R110）。轉正式版摘 `Beta` 前須補齊全 18 語系 UI。
- **發布狀態**：已完成本機建置、硬防線全綠、獨立評審團 2.1 驗收與本機 `main` 提交，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（R181 / GH 單線解耦）。

## 法規常數與維護週期（R130）

- `calc.js` 導出 `LAW_META`：
  - `region`: `'MX'`
  - `taxYear`: `'2025-2026'`
  - `effectiveFrom`: `'2026-02-01'`（2026 INEGI UMA 日額 `$117.31`、月額 `$3,566.22`）
  - `reviewDue`: `'2027-02-01'`（超過此日於頁頂顯示低調黃條 `#lawReviewBanner` 提醒以官方最新公告為準，並維持開放試算）
  - `authority`: `'Infonavit & INEGI (UMA 2026)'`
  - `officialUrl`: `'https://portalmx.infonavit.org.mx/'`
- 結果區緊鄰處（`#disclaimerShort`）與「？」彈窗均齊備免責三要素。

## 驗收與評審團 2.1 實測結果

- **單元與架構測試（`node --test tools/verify.mjs`）**：**20/20 通過**（含 `LAW_META`、`isLawReviewDue`、2026 UMA 與 Infonavit 3.69%–10.45% 階梯利率、5% Subcuenta 雙月複利、整數 centavos 零尾差守恆、30% DTI 判定、`Date.UTC` 還清月份、18 語 `directory-names.json`、`offline.html` 白名單與 SW 快取一致性）。
- **靜態規範檢查（`stability-lint.mjs . --strict`）**：**0 error(s), 0 warn(s)**。
- **無頭煙霧測試（`stability-smoke.mjs mx-infonavit-pts`）**：**8/8 gates PASS**。
- **獨立唯讀評審團 2.1 實機雙端截圖複核**：
  - Round 1：**84 / 100**（指出手機 Schedule 第 5 欄截斷、桌機 `1280×800` 雙捲軸折疊 CTA、列印空黃條隱憂）。
  - Round 2（修繕後重測）：**93 / 100，PASS（零 P0 / 零 P1）**，桌機 `1280×800` `headerH=44px, shRatio=1.00, rightScrollH=663/663`、手機 `390×844` `headerH=50px, inputs shRatio=1.35, compare shRatio=1.40, schedule tableScrollW=344/344`；並已順手補齊 Round 2 所列 3 項 P2 微瑕（行動端折疊鈕與 Undo 44px、購屋後 Subcuenta 年表顯示 `—`、`verdictSave` 利息節省措辭明確化）後再次全綠覆驗。

## 公開清單 18 語系一句話簡介草稿（R040）

已備妥對應 `tools/directory-names.json` 18 語系之自然一句話介紹（皆含適用墨西哥地區標示）：

- **en**: Estimate Mexico Infonavit 5% Subcuenta de Vivienda growth, compare Infonavit vs. bank mortgages (UMA 2026), and check 30% DTI affordability offline.
- **zh-TW**: 專為墨西哥設計的房貸試算：推算雇主 5% Subcuenta de Vivienda 累積額、對比 Infonavit 與銀行月付，並檢核 30% DTI 負擔能力。
- **zh-CN**: 专为墨西哥设计的房贷测算：推算雇主 5% Subcuenta de Vivienda 累计额、对比 Infonavit 与银行月供，并校验 30% DTI 负担能力。
- **ja**: メキシコ向け住宅ローン試算。雇用主5%積立（Subcuenta）の推移、Infonavitと銀行ローンの月額比較、30% DTI基準をオフラインで確認できます。
- **ko**: 멕시코 전용 주택기금·모기지 계산기: 고용주 5% Subcuenta 적립금 예측, Infonavit 대 은행 월 상환액 비교, 30% DTI 여력을 확인하세요.
- **es**: Simula tu Subcuenta de Vivienda (5% patronal), compara Infonavit vs. banco con UMA 2026 y verifica la regla del 30% DTI en México sin conexión.
- **pt**: Simule sua Subcuenta de Vivienda (5% patronal) no México, compare financiamento Infonavit vs. banco e verifique a margem de 30% DTI offline.
- **fr**: Simulez au Mexique la Subcuenta de Vivienda (5 %), comparez prêt Infonavit vs banque (UMA 2026) et vérifiez le seuil de 30 % DTI hors ligne.
- **de**: Mexiko-Hypothekenrechner: 5-%-Subcuenta-Ansparung prognostizieren, Infonavit vs. Bankkredit (UMA 2026) vergleichen und 30-%-DTI-Grenze offline prüfen.
- **it**: Calcolatore per il Messico: stima il fondo Subcuenta (5%), confronta mutuo Infonavit e banca (UMA 2026) e verifica la soglia del 30% DTI offline.
- **ru**: Калькулятор для Мексики: прогноз накоплений Subcuenta (5%), сравнение ипотеки Infonavit и банка (UMA 2026) и проверка порога 30% DTI офлайн.
- **tr**: Meksika için %5 Subcuenta birikimini hesaplayın, Infonavit ile banka konut kredisini (UMA 2026) karşılaştırın ve %30 DTI sınırını çevrimdışı kontrol edin.
- **ar**: حاسبة عقارية للمكسيك لتقدير مدخرات Subcuenta بنسبة 5% ومقارنة تمويل إنفونافيت والبنوك (UMA 2026) والتحقق من حد 30% DTI دون اتصال.
- **hi**: मेक्सिको के लिए 5% Subcuenta बचत का अनुमान लगाएँ, Infonavit बनाम बैंक होम लोन (UMA 2026) की तुलना करें और 30% DTI सीमा ऑफ़लाइन जाँचें।
- **bn**: মেক্সিকোর জন্য ৫% Subcuenta সঞ্চয় হিসাব করুন, Infonavit বনাম ব্যাংক গৃহঋণ (UMA 2026) তুলনা করুন এবং ৩০% DTI সীমা অফলাইনে যাচাই করুন।
- **id**: Kalkulator properti Meksiko untuk proyeksi Subcuenta 5%, perbandingan cicilan Infonavit vs bank (UMA 2026), dan cek batas 30% DTI secara luring.
- **vi**: Công cụ tính cho Mexico: dự phóng quỹ nhà ở Subcuenta 5%, so sánh vay Infonavit với ngân hàng (UMA 2026) và kiểm tra ngưỡng 30% DTI ngoại tuyến.
- **th**: เครื่องคำนวณสินเชื่อบ้านเม็กซิโก: คาดการณ์เงินสะสม Subcuenta 5% เทียบค่างวด Infonavit กับธนาคาร (UMA 2026) และตรวจเกณฑ์ 30% DTI แบบออฟไลน์

## 待辦（交由 GH 發布員執行）

1. 由「GH 發布員」依 `R181` 單線建立 `mx-infonavit-pts` 遠端倉、推送 `main`、啟用 GitHub Pages、驗證線上可達性並投遞 `directory-queue`。
2. 未來摘除 `Beta` 轉正式版前，依 `languages.md` 補齊 `locales.js` 全 18 語系 UI 與 `PERSONA-QA.md` 實測。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-28T01:16:55.501Z
- **GitHub 儲存庫**：https://github.com/peterkuo/mx-infonavit-pts（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/mx-infonavit-pts/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs mx-infonavit-pts --sync --queue` 投遞至 `webApps` 待合批收錄。
