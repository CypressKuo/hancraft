import { DEFAULT_CONFIG, type HanCraftConfig } from './types';
import { sanitizeConfig } from './validate';

const STORAGE_KEY = 'hancraft_config';

let saveQueue: Promise<void> = Promise.resolve();

export async function getConfig(): Promise<HanCraftConfig> {
  const result = await browser.storage.local.get(STORAGE_KEY);
  const stored = result[STORAGE_KEY];
  if (!stored) {
    return structuredClone(DEFAULT_CONFIG);
  }
  return sanitizeConfig(stored, DEFAULT_CONFIG).config;
}

export function saveConfig(config: HanCraftConfig): Promise<void> {
  const sanitized = sanitizeConfig(config, DEFAULT_CONFIG).config;
  const run = saveQueue.then(async () => {
    await browser.storage.local.set({ [STORAGE_KEY]: sanitized });
  });
  saveQueue = run.catch(() => {});
  return run;
}

export function watchConfig(callback: (config: HanCraftConfig) => void): () => void {
  const listener = (
    changes: Record<string, { newValue?: unknown }>,
    areaName: string,
  ) => {
    if (areaName !== 'local' || !(STORAGE_KEY in changes)) return;
    const next = changes[STORAGE_KEY].newValue;
    callback(sanitizeConfig(next, DEFAULT_CONFIG).config);
  };
  browser.storage.onChanged.addListener(listener);
  return () => browser.storage.onChanged.removeListener(listener);
}
