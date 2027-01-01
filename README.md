# HanCraft — Traditional & Simplified Chinese Web Converter

**English** | [繁體中文](./README.zh-TW.md)

[![App Store (iOS · iPadOS)](https://img.shields.io/badge/Safari%20(iOS%20%C2%B7%20iPadOS)-App%20Store-006CFF?style=for-the-badge&logo=safari&logoColor=white)](https://apps.apple.com/app/id6853497230)
![macOS In Review](https://img.shields.io/badge/macOS-In%20Review-8E8E93?style=for-the-badge&logo=apple&logoColor=white)

A clean, customizable **Traditional & Simplified Chinese web converter** for **Safari (macOS, iOS, iPadOS)**, built with **WXT + TypeScript + Manifest V3 + opencc-js**.

![HanCraft Before and After Comparison](./assets/hancraft-before-after-zhTW-1280x800.png)

![HanCraft Light and Dark Mode Settings](./assets/hancraft-light-dark-zhTW-1280x800.png)

---

## ✨ Key Features

- **Flexible Conversion Modes**: Supports **Simplified → Traditional** (`s2twp` with Taiwan regional phrases or `s2t` characters only), **Traditional → Simplified** (`tw2sp` or `t2s`), **Smart Auto-Detection (Bidirectional)**, and lossless **One-Click Restore**.
- **Japanese & Korean Auto-Skip Guard**: Automatically skips Japanese and Korean pages during auto-conversion (via `<html lang>` and Kana/Hangul script ratios with stricter thresholds on `lang="zh*"` pages), shows a clear skip status pill in the Popup, and still allows manual conversion anytime.
- **Domain Rules & Blacklist Priority**: Choose between **Manual only**, **Matching rules only**, or **All websites (except blacklist)**. Blacklist rules always take highest priority, with support for exact domains, wildcards (`*.example.com`), URL prefixes, **Regular Expressions**, and a built-in URL tester.
- **Custom Dictionary & Protected Terms**: Define custom `Simplified → Traditional` and `Traditional → Simplified` replacements (taking priority over both OpenCC and protected terms), plus **Protected Terms** that stay untouched. Supports JSON and plain-text (`source=target`) batch import/export.
- **Hardened & Local-First**: Allowlist schema validation, rule/dictionary size caps (`500` rules / `5,000` terms / `2 MB` import), static ReDoS regex checks, non-backtracking wildcard matching, and `WeakRef`-based DOM node tracking.
- **Dynamic Content & Safe DOM Traversal**: Automatically converts dynamically loaded content (SPAs, infinite scroll) via `MutationObserver` while skipping `<svg>`, `<code>`, `<pre>`, `<input>`, `<textarea>`, and editable `[contenteditable]` elements.
- **Multi-Language UI & Craft Design**: Supports English, Traditional Chinese (`zh_TW`), and Simplified Chinese (`zh_CN`) with automatic Light/Dark mode aligned with WikiCraft (see [DESIGN.md](./DESIGN.md)).

---

## 🛠 Development & Build

```bash
# Install dependencies
npm install

# Run TypeScript type check
npm run typecheck

# Build WebExtension bundle (dist/chrome-mv3) for Xcode conversion
npm run build

# Generate Safari Extension Xcode project (macOS + iOS + iPadOS)
xcrun safari-web-extension-converter dist/chrome-mv3 --project-location . --app-name HanCraft --bundle-identifier com.cypresskuo.hancraft --no-open
```

> **Note**: Once you configure your Signing Team, `LSApplicationCategoryType`, or custom assets inside `HanCraft/HanCraft.xcodeproj`, avoid re-running `xcrun --force` so your Xcode settings are not overwritten.

---

## 📚 Documentation

- [DESIGN.md](./DESIGN.md) — Craft Series visual tokens and accessibility standards
- [CHANGELOG.md](./CHANGELOG.md) — Release history (Keep a Changelog)
- [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) — Permissions and offline privacy guarantees

---

## 🔒 Privacy First

HanCraft runs **100% locally** inside Safari using bundled OpenCC dictionaries. It does not collect, track, or transmit any user data, browsing history, or page content. See [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) for details.

---

## ☕ Support

HanCraft is free and open source. If you find it useful, you can support ongoing development:

[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20on%20Ko--fi-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/cypresskuo)
[![Support via O'Pay (Taiwan)](https://img.shields.io/badge/O'Pay-Taiwan%20(TWD)-00A651?style=for-the-badge)](https://payment.opay.tw/Broadcaster/Donate/DD53BD0D7CAEF85B9FA1E7F52004C359)
