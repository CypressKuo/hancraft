---
name: HanCraft
description: A clean, customizable Traditional & Simplified Chinese web converter for Safari (macOS, iOS, iPadOS), aligned with the WikiCraft design system.
colors:
  accent-blue: "#1d70c4"
  accent-blue-hover: "#1a6ec4"
  dark-accent-blue: "#529cca"
  dark-accent-blue-hover: "#58a6ff"
  brand-bookmark-blue: "#2383e2"
  status-green-text: "#146c2e"
  dark-status-green-text: "#56d364"
  danger-coral: "#d44c47"
  dark-danger-coral: "#e57368"
  paper-white: "#ffffff"
  warm-paper: "#f7f7f5"
  warm-paper-elevated: "#f1f1ef"
  warm-paper-hover: "#eaeae8"
  graphite-ink: "#1f2328"
  graphite-secondary: "#6b6f76"
  graphite-muted: "#6e7175"
  hairline-warm: "#e9e9e7"
  hairline-strong: "#dcdcd9"
  charcoal-night: "#191919"
  charcoal-card: "#222222"
  charcoal-surface: "#232323"
  charcoal-elevated: "#2a2a2a"
  charcoal-hover: "#333333"
  charcoal-text: "#f0f0ee"
  charcoal-secondary: "#9b9b99"
  charcoal-muted: "#91918e"
  charcoal-border: "#2e2e2e"
  charcoal-border-strong: "#3d3d3d"
---

# HanCraft Design System

HanCraft shares the **Craft Series** visual language established by **WikiCraft** so both extensions feel like part of a single cohesive product family on Safari and Chrome.

## Brand & Iconography
- **Outer Card**: `#191919` squircle with subtle `#333333` inner rim stroke.
- **Inner Paper**: `#F7F7F5` elevated rounded sheet.
- **Signature Bookmark**: Top-right `#2383E2` ribbon shared across Craft extensions.
- **HanCraft Mark**: Diagonal Songti `简` (`#5F5F66`) and `繁` (`#191919`) connected by bidirectional `#2383E2` conversion arcs.
- **UI Logo Frame**: `36×36` in Popup (`40×40` in Options), `8px` radius, `1px solid` hairline border.

## Color Usage & Contrast
- **Light Mode**: Warm paper surfaces (`#ffffff` / `#f7f7f5` / `#f1f1ef`) paired with graphite text (`#1f2328` / `#6b6f76` / `#6e7175`) and `#1d70c4` primary actions.
- **Dark Mode**: Soft charcoal surfaces (`#191919` / `#222222` / `#2a2a2a`) paired with `#f0f0ee` text and `#529cca` primary actions.
- **Semantic Status Pills**: Active conversions use the shared WikiCraft success green tint; blacklist states use coral tint (`#b42318` light / `#f2a29c` dark).

## Typography, Spacing & Controls
- **Font Stack**: `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'PingFang TC', 'Noto Sans TC', sans-serif`.
- **Spacing Rhythm**: 4px base grid (`8px` control gaps, `12px–16px` section spacing, `16px` popup padding, `20px` options cards).
- **Radii**: `6px` tabs/small controls, `8px` buttons/inputs/list rows, `10px` notices, `12px` cards/dialogs, `999px` status pills/badges.
- **Labels**: Natural casing without uppercase transforms or wide tracking (keeps CJK headings crisp).
- **Numbers**: `font-variant-numeric: tabular-nums` on version tags.

## Accessibility & Motion
- Visible `2px` accent `:focus-visible` outlines on every interactive element.
- `role="status" aria-live="polite"` on the Popup page status pill.
- Dynamic `<html lang>` matching browser UI locale (`zh-Hant`, `zh-Hans`, `en`).
- Minimum `40px` control heights on coarse-pointer (touch) devices.
- Transitions reduced to `0.01ms` under `prefers-reduced-motion: reduce`.
