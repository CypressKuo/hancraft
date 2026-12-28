export function t(key: string, substitutions?: string | string[], fallback?: string): string {
  try {
    const message = browser.i18n.getMessage(key, substitutions);
    if (message) return message;
  } catch {
    // Fallback below
  }
  return fallback ?? key;
}

export function resolveRootLang(): string {
  try {
    const uiLang = browser.i18n.getUILanguage?.() || navigator.language || 'en';
    const lower = uiLang.toLowerCase();
    if (lower.startsWith('zh')) {
      return lower.includes('cn') || lower.includes('hans') ? 'zh-Hans' : 'zh-Hant';
    }
    return uiLang;
  } catch {
    return 'en';
  }
}

export function applyVersionTag(elementId = 'version-tag'): void {
  const el = document.getElementById(elementId);
  if (!el) return;
  try {
    const version = browser.runtime.getManifest?.().version;
    if (version) {
      el.textContent = `v${version}`;
    }
  } catch {
    // Keep static fallback in HTML
  }
}

export function applyI18n(root: ParentNode = document): void {
  if (root === document) {
    document.documentElement.lang = resolveRootLang();
  }

  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key) {
      el.textContent = t(key, undefined, el.textContent?.trim() || key);
    }
  });

  root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (key) {
      el.placeholder = t(key, undefined, el.placeholder || key);
    }
  });

  root.querySelectorAll<HTMLElement>('[data-i18n-title]').forEach((el) => {
    const key = el.dataset.i18nTitle;
    if (key) {
      el.title = t(key, undefined, el.title || key);
    }
  });
}
