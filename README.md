# HanCraft (漢匠)

English | [繁體中文](./README.zh-TW.md)

A clean, customizable Traditional & Simplified Chinese web converter extension for **Safari** and **Chrome**, built with [WXT](https://wxt.dev/), TypeScript, and [opencc-js](https://github.com/nk2028/opencc-js).

## Features

- **Flexible Conversion Modes**:
  - **Simplified → Traditional** (`s2twp` with Taiwan regional phrases, or `s2t` characters only)
  - **Traditional → Simplified** (`tw2sp` or `t2s`)
  - **Smart Auto-Detection (Bidirectional)**: Automatically detects whether a page is predominantly Simplified or Traditional Chinese and converts accordingly.
  - **One-Click Restore**: Losslessly restores the original page text and title.
- **Customizable Domain & URL Rules**:
  - Three global auto-conversion modes: **Manual only**, **Matching rules only**, or **All websites (except blacklist)**.
  - **Blacklist priority**: Blacklist rules always override conversion rules.
  - Supports exact domains (`zhihu.com`), wildcards (`*.example.com`), URL prefixes, and **Regular Expressions**.
  - Built-in URL rule tester in the Settings page.
- **Custom Dictionary & Protected Terms**:
  - Define custom `Simplified → Traditional` and `Traditional → Simplified` replacements that take priority over OpenCC.
  - Define **Protected Terms** that remain untouched during conversion.
  - Batch import/export via JSON or plain text (`source=target`).
- **Dynamic Content Support**: Automatically converts dynamically loaded content (SPAs, infinite scroll) via `MutationObserver`, while skipping `<code>`, `<pre>`, `<input>`, and `<textarea>` elements.
- **100% Offline & Private**: Zero network requests, zero tracking.
- **Multi-language UI**: Supports English, Traditional Chinese (`zh_TW`), and Simplified Chinese (`zh_CN`) with automatic Light/Dark mode.

## Development

### Prerequisites

- Node.js 18+
- Xcode (required only for building the Safari extension)

### Setup & Build

```bash
npm install
npm run typecheck
npm run build
```

Built extension files will be output to `dist/chrome-mv3/`.

### Load in Chrome

1. Open `chrome://extensions/` and enable **Developer mode**.
2. Click **Load unpacked** and select the `dist/chrome-mv3` directory inside the project.

### Build for Safari (Xcode)

Convert the built WebExtension into a Safari Extension App project:

```bash
xcrun safari-web-extension-converter dist/chrome-mv3 --project-location . --app-name HanCraft --bundle-identifier me.cisplatin.hancraft --macos-only --no-open
```

Then open `HanCraft/HanCraft.xcodeproj` in Xcode to run or archive for the Mac App Store.

## Privacy Policy

See [PRIVACY_POLICY.md](./PRIVACY_POLICY.md).
