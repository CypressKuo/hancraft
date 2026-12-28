# Changelog

All notable changes to **HanCraft** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- **Schema Validation & Safety Limits (`utils/validate.ts`)**: Added allowlist-based sanitization, ID deduplication, and limits (`500` rules, `5,000` dictionary entries, `200`-char terms, `2 MB` import cap) shared across storage and import flows.
- **ReDoS Protection & Linear Wildcard Matching**: Added static regex validation (`validateRuleRegex`) blocking nested repeating quantifiers, repeating alternations, and backreferences; replaced wildcard regex conversion with a non-backtracking linear matcher and `2,048`-char URL cap.
- **Design System & Vector Source**: Added `DESIGN.md` and `public/icon/icon.svg` aligned with the WikiCraft visual system.
- **Accessibility & Footer Parity**: Added dynamic `<html lang>` detection, `:focus-visible` outlines, `role="status" aria-live="polite"` status pill, coarse-pointer touch targets, `prefers-reduced-motion` support, `Report issue` links, and dynamic version tags.
- **Japanese & Korean Auto-Skip Guard (`skipNonChinese`)**: Added `detectNonChinesePage()` checking `<html lang>` (`ja`/`ko`) and Kana/Hangul script ratios (with stricter thresholds on `lang="zh*"` pages), enabled by default with an Options toggle and Popup status pill (`Skipped (JA)` / `Skipped (KO)`). Manual conversion still works anytime.

### Changed
- **Craft Visual Alignment**: Aligned Popup and Options color tokens, radii, icon borders, and typography directly with WikiCraft's Notion & Craft palette (Warm Paper Light / Charcoal Dark, WCAG AA contrast).
- **Build Config Alignment**: Aligned `vite.build.rollupOptions.output` in `wxt.config.ts` with WikiCraft.
- **Serialized Storage Writes**: Serialized `saveConfig()` calls to prevent race conditions during rapid toggles.
- **Localized Fallback Handling**: Added `try/catch` and fallback text handling in `utils/i18n.ts`.
- **Privacy Policy Format**: Aligned `PRIVACY_POLICY.md` to the 5-section WikiCraft format documenting `hancraft_config` and offline OpenCC execution.

### Fixed
- **Chrome MV3 Popup Compatibility (`activeTab` + `hostname` fallback)**: Added `activeTab` permission in `wxt.config.ts` and returned `hostname` in `GET_STATUS` responses so the Popup reliably detects the active page on Chrome (previously `tab.url` was `undefined` without `activeTab`/`tabs`).
- **MutationObserver Restore Bug**: Called `observer?.takeRecords()` before clearing `isApplying` in `applyConversionToNodes()` so HanCraft's own `nodeValue` updates do not trigger microtask `characterData` callbacks that overwrite saved original text (fixing lossless restore of dynamically added nodes).
- **SVG Element Skipping**: Normalized `el.tagName.toUpperCase()` and added `svg` to `el.closest(...)` inside `shouldSkipElement()` so `<svg><text>` nodes are properly skipped in HTML documents.
- **Custom Dictionary Precedence**: Fixed `compileCustomDict()` sorting so custom replacements override `protect` entries when both share the same `source` term.
- **Content Script Hardening & Memory Management**: Validated `sender.id` and message payloads in `onMessage`, expanded `contenteditable` skip checks to `[contenteditable]:not([contenteditable="false"])`, cached compiled custom dictionaries across `MutationObserver` callbacks, and replaced strong `Set<Text>` tracking with `WeakRef<Text>` + `WeakSet<Text>`.
- **Duplicate Auto-Import Warning**: Removed duplicate `createId` re-export from `utils/storage.ts`.

---

## [1.0.0] - 2026-11-13

### Added
- **Initial Release**: Cross-browser **Safari** and **Chrome** extension built with WXT, TypeScript, Manifest V3, and `opencc-js`.
- **Conversion Modes**: Simplified → Traditional (`s2twp` / `s2t`), Traditional → Simplified (`tw2sp` / `t2s`), Smart Auto-Detection (Bidirectional), and lossless one-click restore.
- **Domain & URL Rules**: Global modes (`manual`, `rules`, `all`), highest-priority blacklist rules, wildcard/prefix/RegExp support, and built-in URL rule tester.
- **Custom Dictionary & Protected Terms**: Custom replacements overriding OpenCC, protected terms, and JSON / plain-text batch import/export.
- **Multi-language UI**: Full `en`, `zh_TW`, and `zh_CN` localization with Light/Dark mode support.
- **Unified Branding**: WikiCraft-style dark squircle & bookmark icon (`简 ⇄ 繁`) used consistently across toolbar, Popup, and Options UI.
