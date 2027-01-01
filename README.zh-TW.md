# HanCraft (漢匠) — 簡繁體中文網頁轉換工具

[English](./README.md) | **繁體中文**

[![App Store（iOS · iPadOS）](https://img.shields.io/badge/Safari%20(iOS%20%C2%B7%20iPadOS)-App%20Store-006CFF?style=for-the-badge&logo=safari&logoColor=white)](https://apps.apple.com/app/id6853497230)
![macOS 審核中](https://img.shields.io/badge/macOS-%E5%AF%A9%E6%A0%B8%E4%B8%AD-8E8E93?style=for-the-badge&logo=apple&logoColor=white)

支援 macOS、iOS 與 iPadOS 的 Safari 簡繁體中文網頁轉換擴充功能，可自訂規則與字詞庫，使用 WXT、TypeScript、Manifest V3 與 opencc-js 開發。

![HanCraft 簡繁轉換前後對照預覽](./assets/hancraft-before-after-zhTW-1280x800.png)

![HanCraft 淺色與深色雙模式設定頁](./assets/hancraft-light-dark-zhTW-1280x800.png)

---

## ✨ 核心特色

- **彈性轉換模式**：支援簡體 → 正體（台灣正體＋慣用詞 `s2twp`，或僅字形 `s2t`）、正體 → 簡體（`tw2sp` 或 `t2s`）、雙向智慧偵測，並可一鍵無損還原原文與網頁標題。
- **日韓語系自動略過防護**：自動轉換時會先檢查 `<html lang>`（`ja` / `ko`）與假名／諺文佔比（明確標記 `lang="zh*"` 的頁面採更嚴格門檻），並在 Popup 顯示略過原因；手動點擊轉換仍可強制執行。
- **網域規則與黑名單優先權**：提供「僅手動」、「僅符合規則網站」與「所有網站自動轉換（黑名單排除）」三種全域模式。黑名單優先權最高，支援網域、萬用字元（`*.example.com`）、網址前綴、正規表示式（RegExp）與即時網址比對測試工具。
- **自訂字詞庫與保護詞**：可自訂「簡 → 正」與「正 → 簡」替換詞彙（優先於 OpenCC 與同名保護詞），也可設定保護詞避免專有名詞被改寫；支援 JSON 與純文字（`原文=替換文`）批次匯入／匯出。
- **安全性與效能防護**：內建白名單 Schema 驗證與容量上限（`500` 條規則、`5,000` 筆詞彙、`2 MB` 匯入上限）、靜態 ReDoS 正規表示式檢查、非回溯線性萬用字元比對，以及 `WeakRef` 節點追蹤。
- **動態內容支援與安全遍歷**：透過 `MutationObserver` 自動轉換 SPA 或無限捲動載入的新內容，並跳過 `<svg>`、`<code>`、`<pre>`、`<input>`、`<textarea>` 與所有可編輯 `[contenteditable]` 區塊。
- **多語系與 Craft 設計語言**：內建繁體中文（`zh_TW`）、簡體中文（`zh_CN`）與英文介面，跟隨系統深淺色模式，視覺規範與 WikiCraft 對齊（見 [DESIGN.md](./DESIGN.md)）。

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
xcrun safari-web-extension-converter dist/chrome-mv3 --project-location . --app-name HanCraft --bundle-identifier com.cypresskuo.hancraft --no-open
```

> **提醒**：在 Xcode 完成 Signing Team、`LSApplicationCategoryType` 或自訂資源設定後，請勿再次執行 `xcrun --force`，以免覆蓋既有的 Xcode 設定。

---

## 📚 相關文件

- [DESIGN.md](./DESIGN.md) — Craft 系列視覺 Token 與無障礙規範
- [CHANGELOG.md](./CHANGELOG.md) — 版本更新紀錄（Keep a Changelog）
- [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) — 權限說明與離線隱私承諾

---

## 🔒 隱私權承諾

HanCraft 完全在 Safari 本地端離線執行，不收集、追蹤或傳輸使用者資料、瀏覽紀錄與網頁內容。詳細說明請見 [PRIVACY_POLICY.md](./PRIVACY_POLICY.md)。

---

## ☕ 贊助支持

HanCraft 免費且開源。如果這個工具對你有幫助，歡迎贊助支持後續維護與更新（海外可用 Ko-fi，台灣可用歐付寶）：

[![在 Ko-fi 上贊助](https://img.shields.io/badge/Ko--fi-%E8%B4%8A%E5%8A%A9%E6%94%AF%E6%8C%81-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/cypresskuo)
[![透過歐付寶贊助](https://img.shields.io/badge/%E6%AD%90%E4%BB%98%E5%AF%B6-%E5%8F%B0%E7%81%A3%E8%B4%8A%E5%8A%A9%20(TWD)-00A651?style=for-the-badge)](https://payment.opay.tw/Broadcaster/Donate/DD53BD0D7CAEF85B9FA1E7F52004C359)
