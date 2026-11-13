import { DEFAULT_CONFIG, type HanCraftConfig } from './types';

const STORAGE_KEY = 'hancraft_config';

export async function getConfig(): Promise<HanCraftConfig> {
  const result = await browser.storage.local.get(STORAGE_KEY);
  const stored = result[STORAGE_KEY] as Partial<HanCraftConfig> | undefined;
  if (!stored) {
    return structuredClone(DEFAULT_CONFIG);
  }
  return {
    ...DEFAULT_CONFIG,
    ...stored,
    rules: Array.isArray(stored.rules) ? stored.rules : [],
    customDict: Array.isArray(stored.customDict) ? stored.customDict : [],
  };
}

export async function saveConfig(config: HanCraftConfig): Promise<void> {
  await browser.storage.local.set({ [STORAGE_KEY]: config });
}

export function watchConfig(callback: (config: HanCraftConfig) => void): () => void {
  const listener = (
    changes: Record<string, { newValue?: unknown }>,
    areaName: string,
  ) => {
    if (areaName !== 'local' || !(STORAGE_KEY in changes)) return;
    const next = changes[STORAGE_KEY].newValue as Partial<HanCraftConfig> | undefined;
    callback({
      ...DEFAULT_CONFIG,
      ...next,
      rules: Array.isArray(next?.rules) ? next.rules : [],
      customDict: Array.isArray(next?.customDict) ? next.customDict : [],
    });
  };
  browser.storage.onChanged.addListener(listener);
  return () => browser.storage.onChanged.removeListener(listener);
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
