import { applyI18n, applyVersionTag, t } from '../../utils/i18n';
import {
  MAX_RULE_PATTERN_LENGTH,
  evaluatePageRules,
  validateRuleRegex,
} from '../../utils/rules';
import { getConfig, saveConfig } from '../../utils/storage';
import {
  MAX_DICT_ENTRIES,
  MAX_DICT_TERM_LENGTH,
  MAX_IMPORT_FILE_BYTES,
  MAX_IMPORT_TEXT_LENGTH,
  MAX_RULES,
  createId,
  isRecord,
  sanitizeConfig,
  sanitizeDictEntry,
} from '../../utils/validate';
import type {
  AutoMode,
  ConversionDirection,
  ConvertStandard,
  CustomDictEntry,
  CustomDictType,
  DomainRule,
  HanCraftConfig,
  RuleAction,
} from '../../utils/types';

applyI18n();
applyVersionTag();

let config: HanCraftConfig;

const toastEl = document.getElementById('toast')!;
let toastTimer: number | undefined;

function showToast(message: string): void {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2200);
}

// Tabs (with roving tabindex & arrow-key navigation)
const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab'));

function activateTab(tab: HTMLButtonElement, focus = false): void {
  const target = tab.dataset.tab;
  for (const el of tabButtons) {
    const isActive = el === tab;
    el.classList.toggle('active', isActive);
    el.setAttribute('aria-selected', String(isActive));
    el.tabIndex = isActive ? 0 : -1;
  }
  document.querySelectorAll<HTMLElement>('.panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `panel-${target}`);
  });
  if (focus) tab.focus();
}

tabButtons.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const next = tabButtons[(index + delta + tabButtons.length) % tabButtons.length];
      activateTab(next, true);
    }
  });
});

// General controls
const autoModeEl = document.getElementById('autoMode') as HTMLSelectElement;
const defaultDirectionEl = document.getElementById('defaultDirection') as HTMLSelectElement;
const convertStandardEl = document.getElementById('convertStandard') as HTMLSelectElement;
const convertTitleEl = document.getElementById('convertTitle') as HTMLInputElement;
const dynamicObserveEl = document.getElementById('dynamicObserve') as HTMLInputElement;
const skipNonChineseEl = document.getElementById('skipNonChinese') as HTMLInputElement;

function renderGeneral(): void {
  autoModeEl.value = config.autoMode;
  defaultDirectionEl.value = config.defaultDirection;
  convertStandardEl.value = config.convertStandard;
  convertTitleEl.checked = config.convertTitle;
  dynamicObserveEl.checked = config.dynamicObserve;
  skipNonChineseEl.checked = config.skipNonChinese;
}

async function persistAndNotify(): Promise<void> {
  await saveConfig(config);
  showToast(t('toastSaved'));
}

autoModeEl.addEventListener('change', () => {
  config.autoMode = autoModeEl.value as AutoMode;
  void persistAndNotify();
});

defaultDirectionEl.addEventListener('change', () => {
  config.defaultDirection = defaultDirectionEl.value as ConversionDirection;
  void persistAndNotify();
});

convertStandardEl.addEventListener('change', () => {
  config.convertStandard = convertStandardEl.value as ConvertStandard;
  void persistAndNotify();
});

convertTitleEl.addEventListener('change', () => {
  config.convertTitle = convertTitleEl.checked;
  void persistAndNotify();
});

dynamicObserveEl.addEventListener('change', () => {
  config.dynamicObserve = dynamicObserveEl.checked;
  void persistAndNotify();
});

skipNonChineseEl.addEventListener('change', () => {
  config.skipNonChinese = skipNonChineseEl.checked;
  void persistAndNotify();
});

// Rules
const ruleForm = document.getElementById('ruleForm') as HTMLFormElement;
const rulePatternEl = document.getElementById('rulePattern') as HTMLInputElement;
const ruleActionEl = document.getElementById('ruleAction') as HTMLSelectElement;
const ruleIsRegexEl = document.getElementById('ruleIsRegex') as HTMLInputElement;
const rulesListEl = document.getElementById('rulesList')!;
const testUrlInput = document.getElementById('testUrlInput') as HTMLInputElement;
const btnTestUrl = document.getElementById('btnTestUrl') as HTMLButtonElement;
const testUrlResult = document.getElementById('testUrlResult')!;

function formatActionLabel(action: RuleAction): string {
  switch (action) {
    case 'blacklist':
      return t('actionBlacklist');
    case 's2t':
      return t('dirS2T');
    case 't2s':
      return t('dirT2S');
    case 'auto':
      return t('dirAuto');
  }
}

function renderRules(): void {
  rulesListEl.innerHTML = '';
  if (config.rules.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = t('emptyRules');
    rulesListEl.appendChild(empty);
    return;
  }

  for (const rule of config.rules) {
    const row = document.createElement('div');
    row.className = 'list-row';

    const main = document.createElement('div');
    main.className = 'list-row-main';

    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = rule.enabled;
    toggle.addEventListener('change', () => {
      rule.enabled = toggle.checked;
      void persistAndNotify();
    });

    const patternSpan = document.createElement('span');
    patternSpan.className = 'list-row-text';
    patternSpan.textContent = rule.pattern;

    const actionBadge = document.createElement('span');
    actionBadge.className = `badge ${rule.action === 'blacklist' ? 'blacklist' : ''}`;
    actionBadge.textContent = formatActionLabel(rule.action);

    main.append(toggle, patternSpan, actionBadge);

    if (rule.isRegex) {
      const regexBadge = document.createElement('span');
      regexBadge.className = 'badge';
      regexBadge.textContent = 'RegExp';
      main.appendChild(regexBadge);
    }

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-sm btn-danger';
    delBtn.textContent = t('btnDelete');
    delBtn.addEventListener('click', () => {
      config.rules = config.rules.filter((r) => r.id !== rule.id);
      renderRules();
      void persistAndNotify();
    });

    row.append(main, delBtn);
    rulesListEl.appendChild(row);
  }
}

ruleForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const pattern = rulePatternEl.value.trim();
  if (!pattern) return;

  if (config.rules.length >= MAX_RULES) {
    showToast(t('toastImportLimit', [String(MAX_RULES)]));
    return;
  }

  if (pattern.length > MAX_RULE_PATTERN_LENGTH) {
    showToast(t('toastUnsafeRegex'));
    return;
  }

  if (ruleIsRegexEl.checked) {
    const check = validateRuleRegex(pattern);
    if (check === 'unsafe') {
      showToast(t('toastUnsafeRegex'));
      return;
    }
    if (check !== 'ok') {
      showToast(t('toastInvalidRegex'));
      return;
    }
  }

  const rule: DomainRule = {
    id: createId(),
    pattern,
    isRegex: ruleIsRegexEl.checked,
    action: ruleActionEl.value as RuleAction,
    enabled: true,
  };
  config.rules.unshift(rule);
  rulePatternEl.value = '';
  ruleIsRegexEl.checked = false;
  renderRules();
  void persistAndNotify();
});

btnTestUrl.addEventListener('click', () => {
  const url = testUrlInput.value.trim();
  if (!url) return;
  const result = evaluatePageRules(config, url);
  if (result.isBlacklisted) {
    testUrlResult.textContent = `${t('testResultBlacklisted')} (${result.matchedRule?.pattern ?? ''})`;
  } else if (result.shouldConvert && result.direction) {
    const via = result.matchedRule ? result.matchedRule.pattern : t('testResultGlobal');
    testUrlResult.textContent = `${t('testResultConvert')}: ${formatActionLabel(result.direction)} [${via}]`;
  } else {
    testUrlResult.textContent = t('testResultNoAction');
  }
});

// Custom Dictionary
const dictForm = document.getElementById('dictForm') as HTMLFormElement;
const dictTypeEl = document.getElementById('dictType') as HTMLSelectElement;
const dictSourceEl = document.getElementById('dictSource') as HTMLInputElement;
const dictTargetEl = document.getElementById('dictTarget') as HTMLInputElement;
const dictFilterEl = document.getElementById('dictFilter') as HTMLSelectElement;
const dictListEl = document.getElementById('dictList')!;
const btnImportDict = document.getElementById('btnImportDict') as HTMLButtonElement;
const btnExportDict = document.getElementById('btnExportDict') as HTMLButtonElement;
const importDialog = document.getElementById('importDialog') as HTMLDialogElement;
const importTextTypeEl = document.getElementById('importTextType') as HTMLSelectElement;
const importTextareaEl = document.getElementById('importTextarea') as HTMLTextAreaElement;
const btnCancelImport = document.getElementById('btnCancelImport') as HTMLButtonElement;
const btnConfirmImport = document.getElementById('btnConfirmImport') as HTMLButtonElement;

function syncDictTargetState(): void {
  const isProtect = dictTypeEl.value === 'protect';
  dictTargetEl.disabled = isProtect;
  dictTargetEl.required = !isProtect;
  if (isProtect) {
    dictTargetEl.value = '';
  }
}

dictTypeEl.addEventListener('change', syncDictTargetState);

function formatDictType(type: CustomDictType): string {
  switch (type) {
    case 's2t':
      return t('dictTypeS2T');
    case 't2s':
      return t('dictTypeT2S');
    case 'protect':
      return t('dictTypeProtect');
  }
}

function renderDict(): void {
  dictListEl.innerHTML = '';
  const filter = dictFilterEl.value;
  const items = config.customDict.filter((e) => filter === 'all' || e.type === filter);

  if (items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = t('emptyDict');
    dictListEl.appendChild(empty);
    return;
  }

  for (const entry of items) {
    const row = document.createElement('div');
    row.className = 'list-row';

    const main = document.createElement('div');
    main.className = 'list-row-main';

    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = entry.enabled;
    toggle.addEventListener('change', () => {
      entry.enabled = toggle.checked;
      void persistAndNotify();
    });

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = formatDictType(entry.type);

    const text = document.createElement('span');
    text.className = 'list-row-text';
    text.textContent = entry.type === 'protect' ? entry.source : `${entry.source} → ${entry.target}`;

    main.append(toggle, badge, text);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-sm btn-danger';
    delBtn.textContent = t('btnDelete');
    delBtn.addEventListener('click', () => {
      config.customDict = config.customDict.filter((e) => e.id !== entry.id);
      renderDict();
      void persistAndNotify();
    });

    row.append(main, delBtn);
    dictListEl.appendChild(row);
  }
}

dictFilterEl.addEventListener('change', renderDict);

dictForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (config.customDict.length >= MAX_DICT_ENTRIES) {
    showToast(t('toastImportLimit', [String(MAX_DICT_ENTRIES)]));
    return;
  }
  const type = dictTypeEl.value as CustomDictType;
  const source = dictSourceEl.value.trim();
  const target = dictTargetEl.value.trim();
  if (!source || source.length > MAX_DICT_TERM_LENGTH) return;
  if (type !== 'protect' && (!target || target.length > MAX_DICT_TERM_LENGTH)) return;

  const entry: CustomDictEntry = {
    id: createId(),
    source,
    target: type === 'protect' ? '' : target,
    type,
    enabled: true,
  };
  config.customDict.unshift(entry);
  dictSourceEl.value = '';
  dictTargetEl.value = '';
  renderDict();
  void persistAndNotify();
});

function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

btnExportDict.addEventListener('click', () => {
  downloadJson('hancraft-dictionary.json', config.customDict);
});

btnImportDict.addEventListener('click', () => {
  importTextareaEl.value = '';
  importDialog.showModal();
});

btnCancelImport.addEventListener('click', () => {
  importDialog.close();
});

btnConfirmImport.addEventListener('click', () => {
  const raw = importTextareaEl.value.trim();
  if (!raw) {
    importDialog.close();
    return;
  }

  if (raw.length > MAX_IMPORT_TEXT_LENGTH) {
    showToast(t('toastImportTooLarge'));
    return;
  }

  const usedIds = new Set(config.customDict.map((e) => e.id));
  const imported: CustomDictEntry[] = [];
  let skipped = 0;

  if (raw.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        showToast(t('toastInvalidJson'));
        return;
      }
      for (const item of parsed) {
        if (config.customDict.length + imported.length >= MAX_DICT_ENTRIES) {
          skipped++;
          continue;
        }
        const entry = sanitizeDictEntry(item, usedIds);
        if (entry) {
          imported.push(entry);
        } else {
          skipped++;
        }
      }
    } catch {
      showToast(t('toastInvalidJson'));
      return;
    }
  } else {
    const defaultType = importTextTypeEl.value as CustomDictType;
    const lines = raw.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      if (config.customDict.length + imported.length >= MAX_DICT_ENTRIES) {
        skipped++;
        continue;
      }
      if (defaultType === 'protect') {
        const entry = sanitizeDictEntry({ source: trimmed, target: '', type: 'protect', enabled: true }, usedIds);
        if (entry) {
          imported.push(entry);
        } else {
          skipped++;
        }
      } else {
        const sepIdx = trimmed.indexOf('=');
        if (sepIdx <= 0) {
          skipped++;
          continue;
        }
        const source = trimmed.slice(0, sepIdx).trim();
        const target = trimmed.slice(sepIdx + 1).trim();
        const entry = sanitizeDictEntry({ source, target, type: defaultType, enabled: true }, usedIds);
        if (entry) {
          imported.push(entry);
        } else {
          skipped++;
        }
      }
    }
  }

  importDialog.close();
  if (imported.length > 0) {
    config.customDict.unshift(...imported);
    renderDict();
    void saveConfig(config).then(() => {
      showToast(
        skipped > 0
          ? t('toastImportSummary', [String(imported.length), String(skipped)])
          : t('toastSaved'),
      );
    });
  } else if (skipped > 0) {
    showToast(t('toastImportSummary', ['0', String(skipped)]));
  }
});

// Full Config Export / Import
const btnExportConfig = document.getElementById('btnExportConfig') as HTMLButtonElement;
const btnImportConfig = document.getElementById('btnImportConfig') as HTMLButtonElement;
const importConfigFile = document.getElementById('importConfigFile') as HTMLInputElement;

btnExportConfig.addEventListener('click', () => {
  downloadJson('hancraft-config.json', config);
});

btnImportConfig.addEventListener('click', () => {
  importConfigFile.click();
});

importConfigFile.addEventListener('change', async () => {
  const file = importConfigFile.files?.[0];
  if (!file) return;
  try {
    if (file.size > MAX_IMPORT_FILE_BYTES) {
      showToast(t('toastImportTooLarge'));
      return;
    }
    const text = await file.text();
    const parsed: unknown = JSON.parse(text);
    if (!isRecord(parsed)) {
      showToast(t('toastInvalidConfig'));
      return;
    }
    const result = sanitizeConfig(parsed, config);
    config = result.config;
    renderGeneral();
    renderRules();
    renderDict();
    await saveConfig(config);
    const totalSkipped = result.skippedRules + result.skippedDict;
    if (totalSkipped > 0) {
      showToast(
        t('toastImportSummary', [
          String(config.rules.length + config.customDict.length),
          String(totalSkipped),
        ]),
      );
    } else {
      showToast(t('toastSaved'));
    }
  } catch {
    showToast(t('toastInvalidJson'));
  } finally {
    importConfigFile.value = '';
  }
});

async function init(): Promise<void> {
  config = await getConfig();
  syncDictTargetState();
  renderGeneral();
  renderRules();
  renderDict();
}

void init();
