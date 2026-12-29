import { applyI18n, applyVersionTag, t } from '../../utils/i18n';
import { extractHostname } from '../../utils/rules';
import { getConfig, saveConfig } from '../../utils/storage';
import { createId } from '../../utils/validate';
import type { ContentMessage, PageStatus } from '../../utils/types';

applyI18n();
applyVersionTag();

const domainLabel = document.getElementById('domainLabel')!;
const statusPill = document.getElementById('statusPill')!;
const btnS2T = document.getElementById('btnS2T') as HTMLButtonElement;
const btnT2S = document.getElementById('btnT2S') as HTMLButtonElement;
const btnAuto = document.getElementById('btnAuto') as HTMLButtonElement;
const btnRestore = document.getElementById('btnRestore') as HTMLButtonElement;
const btnToggleBlacklist = document.getElementById('btnToggleBlacklist') as HTMLButtonElement;
const btnAutoSite = document.getElementById('btnAutoSite') as HTMLButtonElement;
const btnOptions = document.getElementById('btnOptions') as HTMLButtonElement;
const siteRuleSection = document.getElementById('siteRuleSection')!;
const unavailableNotice = document.getElementById('unavailableNotice')!;

let activeTabId: number | null = null;
let currentHost: string | null = null;

function renderStatus(status: PageStatus): void {
  statusPill.classList.remove('active', 'blacklisted', 'skipped');

  if (status.isBlacklisted) {
    statusPill.textContent = t('statusBlacklisted');
    statusPill.classList.add('blacklisted');
  } else if (status.state === 's2t') {
    statusPill.textContent = t('statusTraditional');
    statusPill.classList.add('active');
  } else if (status.state === 't2s') {
    statusPill.textContent = t('statusSimplified');
    statusPill.classList.add('active');
  } else if (status.skippedLang === 'ja') {
    statusPill.textContent = t('statusSkippedJa');
    statusPill.classList.add('skipped');
  } else if (status.skippedLang === 'ko') {
    statusPill.textContent = t('statusSkippedKo');
    statusPill.classList.add('skipped');
  } else {
    statusPill.textContent = t('statusOriginal');
  }

  btnRestore.disabled = status.state === 'original';
}

function setPageAvailable(available: boolean): void {
  btnS2T.disabled = !available;
  btnT2S.disabled = !available;
  btnAuto.disabled = !available;
  btnRestore.disabled = !available;
  siteRuleSection.classList.toggle('hidden', !available);
  unavailableNotice.classList.toggle('hidden', available);
}

async function sendToActiveTab(message: ContentMessage): Promise<PageStatus | null> {
  if (activeTabId === null) return null;
  try {
    const response = await Promise.race([
      browser.tabs.sendMessage(activeTabId, message) as Promise<PageStatus | undefined>,
      new Promise<undefined>((resolve) => window.setTimeout(() => resolve(undefined), 4000)),
    ]);
    return response ?? null;
  } catch {
    return null;
  }
}

async function refreshSiteRuleButtons(): Promise<void> {
  if (!currentHost) return;
  const config = await getConfig();
  const hasBlacklist = config.rules.some(
    (r) => r.enabled && !r.isRegex && r.action === 'blacklist' && r.pattern.toLowerCase() === currentHost!.toLowerCase(),
  );
  const hasAuto = config.rules.some(
    (r) => r.enabled && !r.isRegex && r.action !== 'blacklist' && r.pattern.toLowerCase() === currentHost!.toLowerCase(),
  );

  btnToggleBlacklist.textContent = hasBlacklist ? t('btnRemoveBlacklist') : t('btnAddBlacklist');
  btnToggleBlacklist.classList.toggle('btn-danger-active', hasBlacklist);
  btnAutoSite.textContent = hasAuto ? t('btnRemoveAutoSite') : t('btnAutoThisSite');
}

async function init(): Promise<void> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    setPageAvailable(false);
    return;
  }

  activeTabId = tab.id;
  currentHost = tab.url ? extractHostname(tab.url) : null;

  const status = await sendToActiveTab({ type: 'GET_STATUS' });
  if (!status) {
    domainLabel.textContent = currentHost ?? '—';
    setPageAvailable(false);
    return;
  }

  if (!currentHost && status.hostname) {
    currentHost = status.hostname;
  }
  domainLabel.textContent = currentHost ?? '—';

  setPageAvailable(true);
  renderStatus(status);
  await refreshSiteRuleButtons();
}

let isBusy = false;

async function runAction(message: ContentMessage): Promise<void> {
  if (isBusy || activeTabId === null) return;
  isBusy = true;
  try {
    let status = await sendToActiveTab(message);
    if (!status) {
      status = await sendToActiveTab({ type: 'GET_STATUS' });
    }
    if (status) {
      renderStatus(status);
    }
  } finally {
    isBusy = false;
  }
}

btnS2T.addEventListener('click', () => {
  void runAction({ type: 'CONVERT', direction: 's2t' });
});

btnT2S.addEventListener('click', () => {
  void runAction({ type: 'CONVERT', direction: 't2s' });
});

btnAuto.addEventListener('click', () => {
  void runAction({ type: 'CONVERT', direction: 'auto' });
});

btnRestore.addEventListener('click', () => {
  void runAction({ type: 'RESTORE' });
});

btnToggleBlacklist.addEventListener('click', async () => {
  if (!currentHost) return;
  const config = await getConfig();
  const hostLower = currentHost.toLowerCase();
  const idx = config.rules.findIndex(
    (r) => !r.isRegex && r.action === 'blacklist' && r.pattern.toLowerCase() === hostLower,
  );

  if (idx >= 0) {
    config.rules.splice(idx, 1);
  } else {
    config.rules.unshift({
      id: createId(),
      pattern: currentHost,
      isRegex: false,
      action: 'blacklist',
      enabled: true,
    });
  }
  await saveConfig(config);
  await refreshSiteRuleButtons();
  const status = await sendToActiveTab({ type: 'GET_STATUS' });
  if (status) renderStatus(status);
});

btnAutoSite.addEventListener('click', async () => {
  if (!currentHost) return;
  const config = await getConfig();
  const hostLower = currentHost.toLowerCase();
  const idx = config.rules.findIndex(
    (r) => !r.isRegex && r.action !== 'blacklist' && r.pattern.toLowerCase() === hostLower,
  );

  if (idx >= 0) {
    config.rules.splice(idx, 1);
  } else {
    config.rules.push({
      id: createId(),
      pattern: currentHost,
      isRegex: false,
      action: config.defaultDirection,
      enabled: true,
    });
    if (config.autoMode === 'manual') {
      config.autoMode = 'rules';
    }
  }
  await saveConfig(config);
  await refreshSiteRuleButtons();
  const status = await sendToActiveTab({ type: 'GET_STATUS' });
  if (status) renderStatus(status);
});

btnOptions.addEventListener('click', () => {
  void browser.runtime.openOptionsPage();
});

void init();
