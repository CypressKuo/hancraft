# HanCraft — Traditional & Simplified Chinese Web Converter

**English** | [繁體中文](./README.zh-TW.md)

![Safari Extension](https://img.shields.io/badge/Safari%20(macOS)-Open%20Source-006CFF?style=for-the-badge&logo=safari&logoColor=white)
![Chrome Extension](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)

A clean, customizable **Traditional & Simplified Chinese web converter** for Safari and Chrome, built with **WXT + TypeScript + Manifest V3 + opencc-js**.

---

## ✨ Key Features

- **Flexible Conversion Modes**: Supports **Simplified → Traditional** (`s2twp` with Taiwan regional phrases or `s2t` characters only), **Traditional → Simplified** (`tw2sp` or `t2s`), **Smart Auto-Detection (Bidirectional)**, and lossless **One-Click Restore**.
- **Domain Rules & Blacklist Priority**: Choose between **Manual only**, **Matching rules only**, or **All websites (except blacklist)**. Blacklist rules always take highest priority, with support for exact domains, wildcards (`*.example.com`), URL prefixes, **Regular Expressions**, and a built-in URL tester.
- **Custom Dictionary & Protected Terms**: Define custom `Simplified → Traditional` and `Traditional → Simplified` replacements that override OpenCC, plus **Protected Terms** that stay untouched during conversion. Supports JSON and plain-text (`source=target`) batch import/export.
- **Dynamic Content & Safe DOM Traversal**: Automatically converts dynamically loaded content (SPAs, infinite scroll) via `MutationObserver`, while skipping `<code>`, `<pre>`, `<input>`, `<textarea>`, and `[contenteditable="true"]` elements.
- **Multi-Language UI & Dark Mode**: Supports English, Traditional Chinese (`zh_TW`), and Simplified Chinese (`zh_CN`) with automatic Light/Dark mode.

---

## 🛠 Development & Build

```bash
# Install dependencies
npm install

# Start development mode (with HMR)
npm run dev

# Run TypeScript type check
npm run typecheck

# Build unpacked extension for production (dist/chrome-mv3)
npm run build

# Package zip for Chrome Web Store upload (dist/hancraft-1.0.0-chrome.zip)
npm run zip

# Generate Safari Extension Xcode project
xcrun safari-web-extension-converter dist/chrome-mv3 --project-location . --app-name HanCraft --bundle-identifier me.cisplatin.hancraft --macos-only --no-open
```

---

## 📦 Loading Unpacked Extension in Chrome

1. Run `npm run build`.
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `dist/chrome-mv3` folder inside this project directory.
5. Open any Chinese web page and click the HanCraft toolbar icon to convert or configure rules.

---

## 🔒 Privacy First

HanCraft runs **100% locally** inside your browser. It does not collect, track, or transmit any user data, browsing history, or page content. See [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) for details.
