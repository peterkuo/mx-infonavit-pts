# mx-infonavit-pts 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 與 `../webapp-kit/NEW-APP-PLAYBOOK.md`。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案特有規範與地區標記（MX / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`MX`**，`index.html` 已標註 `data-region="MX"`，公開清單 `webApps` 投遞標記為 `data-region="MX"`。
- **語系政策（Beta 期）**：開發與 Beta 期依 `languages.md` 與 R127 暫提供西班牙文（`es`）與英文（`en`），其餘首選語系自動回退至 `en`；`#language` 收折於「？」彈窗頂端，不置於 `<header>`。公開清單 `tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用墨西哥（MX）。摘 `Beta` 轉正式版前依 `languages.md` 補齊全 18 語系 UI。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。
- **法規與免責底線（R130）**：`calc.js` 導出標準 `LAW_META`（`region: 'MX'`、`taxYear: '2025-2026'`、`effectiveFrom: '2026-02-01'`、`reviewDue: '2027-02-01'`、`authority: 'Infonavit & INEGI (UMA 2026)'`、`officialUrl`），過 `reviewDue` 顯示低調黃色警示條且維持開放試算；結果區與「？」內均齊備免責三要素。
- **雙導流按鈕（R110 / R053）**：`#moreApps` 固定放「？」彈窗底部（`#feedback` 旁），不放主頁；`#share` 放「？」彈窗頂端（R053 純個人財務試算分流）。
