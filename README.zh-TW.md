# HanCraft (漢匠)

[English](./README.md) | 繁體中文

一款簡潔且可高度自訂的 **Safari** 與 **Chrome** 簡繁體中文網頁轉換擴充功能，使用 [WXT](https://wxt.dev/)、TypeScript 與 [opencc-js](https://github.com/nk2028/opencc-js) 開發。

## 功能特色

- **彈性轉換模式**：
  - **簡體 → 正體**（支援台灣正體＋慣用詞彙轉換 `s2twp`，或僅字形轉換 `s2t`）
  - **正體 → 簡體**（`tw2sp` 或 `t2s`）
  - **雙向智慧偵測**：自動偵測當前網頁偏簡體或正體，並進行對應轉換。
  - **一鍵還原原文**：完整保留原始文字與網頁標題，隨時可無損還原。
- **網域與網址規則**：
  - 三種全域自動轉換模式：**僅手動**、**僅符合規則網站**、**所有網站自動轉換（黑名單排除）**。
  - **黑名單最高優先權**：命中黑名單的網站絕不自動轉換。
  - 支援網域（如 `zhihu.com`）、萬用字元（`*.example.com`）、網址前綴及**正規表示式（RegExp）**。
  - 設定頁內建「網址比對測試工具」，可即時驗證規則命中結果。
- **自訂字詞庫與保護詞**：
  - 自訂「簡 → 正」與「正 → 簡」替換詞彙，優先套用於 OpenCC 詞庫。
  - 支援**保護詞**設定，確保專有名詞或特定術語在轉換時保持原文不被改寫。
  - 支援 JSON 與純文字（`原文=替換文`）批次匯入／匯出。
- **動態內容支援**：透過 `MutationObserver` 自動轉換 SPA 或無限捲動載入的新內容，並自動跳過 `<code>`、`<pre>`、`<input>`、`<textarea>` 等區塊。
- **完全離線與隱私安全**：所有轉換皆在瀏覽器本機完成，不傳送任何瀏覽資料。
- **多語系與深淺色介面**：內建繁體中文、簡體中文與英文介面，並自動跟隨系統深淺色模式。

## 開發指南

### 環境需求

- Node.js 18+
- Xcode（僅建置 Safari 擴充功能時需要）

### 安裝與建置

```bash
npm install
npm run typecheck
npm run build
```

建置完成後的擴充功能檔案會輸出至專案內的 `dist/chrome-mv3/` 目錄。

### 在 Chrome 中載入測試

1. 開啟 `chrome://extensions/` 並打開右上角的**開發人員模式**。
2. 點擊**載入未封裝項目**，選擇專案底下的 `dist/chrome-mv3` 目錄。

### 打包為 Safari 擴充功能 (Xcode)

使用 Xcode 內建工具將 WebExtension 轉換為 Safari Extension App 專案：

```bash
xcrun safari-web-extension-converter dist/chrome-mv3 --project-location . --app-name HanCraft --bundle-identifier me.cisplatin.hancraft --macos-only --no-open
```

轉換後即可使用 Xcode 開啟 `HanCraft/HanCraft.xcodeproj` 進行本機執行或封裝上架 Mac App Store。

## 隱私權政策

請參閱 [PRIVACY_POLICY.md](./PRIVACY_POLICY.md)。
