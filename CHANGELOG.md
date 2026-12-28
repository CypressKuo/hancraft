# Changelog

All notable changes to **HanCraft** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

---

## [1.0.0] - 2026-12-28

### Added
- **Safari Web Extension (macOS, iOS, iPadOS)**: Built with WXT, TypeScript, Manifest V3, and `opencc-js` (targeted exclusively at Safari on Apple platforms).
- **Conversion Modes**: Simplified → Traditional (`s2twp` / `s2t`), Traditional → Simplified (`tw2sp` / `t2s`), Smart Auto-Detection (Bidirectional), and lossless one-click restore.
- **Japanese & Korean Auto-Skip Guard (`skipNonChinese`)**: Checks `<html lang>` (`ja`/`ko`) and Kana/Hangul script ratios (stricter thresholds on `lang="zh*"` pages), enabled by default with an Options toggle and Popup status pill (`Skipped (JA)` / `Skipped (KO)`). Manual conversion still works anytime.
- **Domain & URL Rules**: Global modes (`manual`, `rules`, `all`), highest-priority blacklist rules, wildcard/prefix/RegExp support, and built-in URL rule tester.
- **Custom Dictionary & Protected Terms**: Custom replacements overriding OpenCC and same-source protected terms, plus JSON / plain-text batch import/export.
- **Schema Validation & Safety Limits (`utils/validate.ts`)**: Allowlist sanitization, ID deduplication, and caps (`500` rules, `5,000` dictionary entries, `200`-char terms, `2 MB` import cap) shared across storage and import flows.
- **ReDoS Protection & Linear Wildcard Matching**: Static regex validation (`validateRuleRegex`) blocking nested repeating quantifiers, repeating alternations, and backreferences; non-backtracking linear wildcard matching with `2,048`-char URL cap.
- **Multi-language UI & Craft Design System**: Full `en`, `zh_TW`, and `zh_CN` localization, Light/Dark mode aligned with WikiCraft (`DESIGN.md`), `public/icon/icon.svg`, dynamic `<html lang>`, `:focus-visible` outlines, tab keyboard navigation (`role="tab"` + arrow keys), `aria-live` status pill, coarse-pointer touch targets, `prefers-reduced-motion` support, `Report issue` links, and dynamic version tags.

### Changed
- **Serialized Storage Writes**: Serialized `saveConfig()` calls to prevent race conditions during rapid toggles.
- **Localized Fallback Handling**: Added `try/catch` and fallback text handling in `utils/i18n.ts`.
- **Popup Disabled Primary Button Contrast**: Used neutral muted surface styling for disabled primary buttons instead of low-opacity blue.
- **Build & Privacy Alignment**: Aligned `vite.build.rollupOptions.output` in `wxt.config.ts` and the 5-section `PRIVACY_POLICY.md` format with WikiCraft.

### Fixed
- **Active Tab Hostname Detection (`activeTab` + `hostname` fallback)**: Added `activeTab` permission in `wxt.config.ts` and returned `hostname` in `GET_STATUS` responses so the Popup reliably detects the active page.
- **MutationObserver Restore Bug**: Called `observer?.takeRecords()` before clearing `isApplying` in `applyConversionToNodes()` so HanCraft's own `nodeValue` updates do not overwrite saved original text on dynamically added nodes.
- **SVG Element Skipping**: Normalized `el.tagName.toUpperCase()` and added `svg` to `el.closest(...)` inside `shouldSkipElement()`.
- **Custom Dictionary Precedence**: Fixed `compileCustomDict()` sorting so custom replacements override `protect` entries when sharing the same `source` term.
- **Content Script Hardening & Memory Management**: Validated `sender.id` and message payloads in `onMessage`, expanded `contenteditable` skip checks to `[contenteditable]:not([contenteditable="false"])`, cached compiled custom dictionaries across `MutationObserver` callbacks, and replaced strong `Set<Text>` tracking with `WeakRef<Text>` + `WeakSet<Text>`.
- **Duplicate Auto-Import Warning**: Removed duplicate `createId` re-export from `utils/storage.ts`.
