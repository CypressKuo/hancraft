# HanCraft (漢匠) — 簡繁體中文網頁轉換工具

[English](./README.md) | **繁體中文**

![Safari 延伸功能](https://img.shields.io/badge/Safari%20(macOS%20%7C%20iOS%20%7C%20iPadOS)-Open%20Source-006CFF?style=for-the-badge&logo=safari&logoColor=white)

一款簡潔且可高度自訂的 **Safari（macOS、iOS、iPadOS）** 簡繁體中文網頁轉換擴充功能，基於 **WXT + TypeScript + Manifest V3 + opencc-js** 開發。

---

## ✨ 核心特色

- **彈性轉換模式**：支援**簡體 → 正體**（台灣正體＋慣用詞彙 `s2twp`，或僅字形 `s2t`）、**正體 → 簡體**（`tw2sp` 或 `t2s`）、**雙向智慧偵測**，以及隨時可**一鍵無損還原**原文與網頁標題。
- **日韓語系自動略過防護**：自動轉換時會先檢查 `<html lang>`（`ja` / `ko`）與假名／諺文佔比（明確標記 `lang="zh*"` 的頁面採更嚴格門檻），並在 Popup 顯示略過原因；手動點擊轉換仍可隨時強制執行。
- **網域規則與黑名單優先權**：提供**僅手動**、**僅符合規則網站**與**所有網站自動轉換（黑名單排除）**三種全域模式。黑名單永遠具有最高優先權，並支援網域、萬用字元（`*.example.com`）、網址前綴、**正規表示式（RegExp）**與即時網址比對測試工具。
- **自訂字詞庫與保護詞**：可自訂「簡 → 正」與「正 → 簡」替換詞彙（優先於 OpenCC 與同名保護詞），並支援**保護詞**設定確保專有名詞不被改寫；提供 JSON 與純文字（`原文=替換文`）批次匯入／匯出。
- **安全性與效能防護**：內建白名單 Schema 驗證與容量上限（`500` 條規則、`5,000` 筆詞彙、`2 MB` 匯入上限）、靜態 ReDoS 正規表示式檢查、非回溯線性萬用字元比對，以及 `WeakRef` 節點追蹤。
- **動態內容支援與安全遍歷**：透過 `MutationObserver` 自動轉換 SPA 或無限捲動載入的新內容，並自動跳過 `<svg>`、`<code>`、`<pre>`、`<input>`、`<textarea>` 與所有可編輯 `[contenteditable]` 區塊。
- **多語系與 Craft 設計語言**：內建繁體中文（`zh_TW`）、簡體中文（`zh_CN`）與英文介面，支援自動深淺色模式，視覺規範與 [WikiCraft](./DESIGN.md) 對齊。

---

## 🛠 本地開發與打包建置

```bash
# 安裝相依套件
npm install

# 執行 TypeScript 型別檢查
npm run typecheck

# 建置 WebExtension 產物（輸出至 dist/chrome-mv3，供 Xcode 打包使用）
npm run build

# 產生 Safari 擴充功能 Xcode 專案（macOS + iOS + iPadOS）
xcrun safari-web-extension-converter dist/chrome-mv3 --project-location . --app-name HanCraft --bundle-identifier me.cisplatin.hancraft --no-open
```

> **提醒**：在 Xcode 完成 Signing Team、`LSApplicationCategoryType` 或自訂資源設定後，請勿再次執行 `xcrun --force`，以免覆蓋既有的 Xcode 設定。

---

## 📚 相關文件

- [DESIGN.md](./DESIGN.md) — Craft 系列視覺 Token 與無障礙規範
- [CHANGELOG.md](./CHANGELOG.md) — 版本更新紀錄（Keep a Changelog）
- [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) — 權限說明與離線隱私承諾

---

## 🔒 隱私權承諾

HanCraft 完全於 Safari **本地端離線執行**，絕不收集、追蹤或傳輸任何使用者資料、瀏覽紀錄與網頁內容。詳細說明請參閱 [PRIVACY_POLICY.md](./PRIVACY_POLICY.md)。
