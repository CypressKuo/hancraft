# HanCraft (漢匠) — 簡繁體中文網頁轉換工具

[English](./README.md) | **繁體中文**

![Safari 延伸功能](https://img.shields.io/badge/Safari%20(macOS)-Open%20Source-006CFF?style=for-the-badge&logo=safari&logoColor=white)
![Chrome 擴充功能](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)

一款簡潔且可高度自訂的 **Safari** 與 **Chrome** 簡繁體中文網頁轉換擴充功能，基於 **WXT + TypeScript + Manifest V3 + opencc-js** 開發。

---

## ✨ 核心特色

- **彈性轉換模式**：支援**簡體 → 正體**（台灣正體＋慣用詞彙 `s2twp`，或僅字形 `s2t`）、**正體 → 簡體**（`tw2sp` 或 `t2s`）、**雙向智慧偵測**，以及隨時可**一鍵無損還原**原文與網頁標題。
- **網域規則與黑名單優先權**：提供**僅手動**、**僅符合規則網站**與**所有網站自動轉換（黑名單排除）**三種全域模式。黑名單永遠具有最高優先權，並支援網域、萬用字元（`*.example.com`）、網址前綴、**正規表示式（RegExp）**與即時網址比對測試工具。
- **自訂字詞庫與保護詞**：可自訂「簡 → 正」與「正 → 簡」替換詞彙（優先於 OpenCC 詞庫），並支援**保護詞**設定確保專有名詞不被改寫；提供 JSON 與純文字（`原文=替換文`）批次匯入／匯出。
- **動態內容支援與安全遍歷**：透過 `MutationObserver` 自動轉換 SPA 或無限捲動載入的新內容，同時自動跳過 `<code>`、`<pre>`、`<input>`、`<textarea>` 與 `[contenteditable="true"]` 區塊。
- **多語系與深淺色介面**：內建繁體中文（`zh_TW`）、簡體中文（`zh_CN`）與英文介面，並自動跟隨系統深淺色外觀。

---

## 🛠 本地開發與打包建置

```bash
# 安裝相依套件
npm install

# 啟動本地開發模式（支援 HMR 熱重載）
npm run dev

# 執行 TypeScript 型別檢查
npm run typecheck

# 建置未封裝擴充功能（輸出至 dist/chrome-mv3）
npm run build

# 打包 Chrome Web Store 上架用壓縮檔（輸出至 dist/hancraft-1.0.0-chrome.zip）
npm run zip

# 產生 Safari 擴充功能 Xcode 專案
xcrun safari-web-extension-converter dist/chrome-mv3 --project-location . --app-name HanCraft --bundle-identifier me.cisplatin.hancraft --macos-only --no-open
```

---

## 📦 在 Chrome 中載入未封裝項目進行測試

1. 執行 `npm run build`。
2. 在 Chrome 瀏覽器網址列輸入 `chrome://extensions/`。
3. 開啟右上角的 **「開發人員模式（Developer mode）」**。
4. 點擊左上角 **「載入未封裝項目（Load unpacked）」**，選擇專案中的 `dist/chrome-mv3` 資料夾。
5. 前往任意中文網頁並點擊工具列上的 HanCraft 圖示，即可進行轉換或管理網域規則。

---

## 🔒 隱私權承諾

HanCraft 完全於瀏覽器**本地端離線執行**，絕不收集、追蹤或傳輸任何使用者資料、瀏覽紀錄與網頁內容。詳細說明請參閱 [PRIVACY_POLICY.md](./PRIVACY_POLICY.md)。
