import { MAX_RULE_PATTERN_LENGTH, validateRuleRegex } from './rules';
import {
  DEFAULT_CONFIG,
  type AutoMode,
  type ConversionDirection,
  type ConvertStandard,
  type CustomDictEntry,
  type CustomDictType,
  type DomainRule,
  type HanCraftConfig,
  type RuleAction,
} from './types';

export const MAX_RULES = 500;
export const MAX_DICT_ENTRIES = 5000;
export const MAX_DICT_TERM_LENGTH = 200;
export const MAX_IMPORT_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_IMPORT_TEXT_LENGTH = 2 * 1024 * 1024;
export const MAX_ID_LENGTH = 100;

const AUTO_MODES = new Set<AutoMode>(['manual', 'rules', 'all']);
const DIRECTIONS = new Set<ConversionDirection>(['s2t', 't2s', 'auto']);
const STANDARDS = new Set<ConvertStandard>(['twp', 'char']);
const RULE_ACTIONS = new Set<RuleAction>(['blacklist', 's2t', 't2s', 'auto']);
const DICT_TYPES = new Set<CustomDictType>(['s2t', 't2s', 'protect']);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeId(rawId: unknown, usedIds: Set<string>): string {
  if (typeof rawId === 'string') {
    const trimmed = rawId.trim();
    if (trimmed.length > 0 && trimmed.length <= MAX_ID_LENGTH && !usedIds.has(trimmed)) {
      usedIds.add(trimmed);
      return trimmed;
    }
  }
  let next = createId();
  while (usedIds.has(next)) {
    next = createId();
  }
  usedIds.add(next);
  return next;
}

export function sanitizeRule(
  raw: unknown,
  usedIds: Set<string> = new Set(),
): { rule: DomainRule | null; reason?: 'invalid' | 'unsafeRegex' } {
  if (!isRecord(raw)) return { rule: null, reason: 'invalid' };
  if (typeof raw.pattern !== 'string') return { rule: null, reason: 'invalid' };

  const pattern = raw.pattern.trim();
  if (!pattern || pattern.length > MAX_RULE_PATTERN_LENGTH) {
    return { rule: null, reason: 'invalid' };
  }

  const isRegex = typeof raw.isRegex === 'boolean' ? raw.isRegex : false;
  if (isRegex) {
    const check = validateRuleRegex(pattern);
    if (check === 'unsafe') return { rule: null, reason: 'unsafeRegex' };
    if (check !== 'ok') return { rule: null, reason: 'invalid' };
  }

  if (typeof raw.action !== 'string' || !RULE_ACTIONS.has(raw.action as RuleAction)) {
    return { rule: null, reason: 'invalid' };
  }

  const enabled = typeof raw.enabled === 'boolean' ? raw.enabled : true;

  return {
    rule: {
      id: normalizeId(raw.id, usedIds),
      pattern,
      isRegex,
      action: raw.action as RuleAction,
      enabled,
    },
  };
}

export function sanitizeDictEntry(
  raw: unknown,
  usedIds: Set<string> = new Set(),
): CustomDictEntry | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.source !== 'string') return null;

  const source = raw.source.trim();
  if (!source || source.length > MAX_DICT_TERM_LENGTH) return null;

  const type: CustomDictType =
    typeof raw.type === 'string' && DICT_TYPES.has(raw.type as CustomDictType)
      ? (raw.type as CustomDictType)
      : 's2t';

  let target = '';
  if (type !== 'protect') {
    if (typeof raw.target !== 'string') return null;
    target = raw.target.trim();
    if (!target || target.length > MAX_DICT_TERM_LENGTH) return null;
  }

  const enabled = typeof raw.enabled === 'boolean' ? raw.enabled : true;

  return {
    id: normalizeId(raw.id, usedIds),
    source,
    target,
    type,
    enabled,
  };
}

export interface SanitizeConfigResult {
  config: HanCraftConfig;
  skippedRules: number;
  skippedDict: number;
}

export function sanitizeConfig(
  raw: unknown,
  fallback: HanCraftConfig = DEFAULT_CONFIG,
): SanitizeConfigResult {
  const base = isRecord(raw) ? raw : {};

  const autoMode: AutoMode =
    typeof base.autoMode === 'string' && AUTO_MODES.has(base.autoMode as AutoMode)
      ? (base.autoMode as AutoMode)
      : fallback.autoMode;

  const defaultDirection: ConversionDirection =
    typeof base.defaultDirection === 'string' && DIRECTIONS.has(base.defaultDirection as ConversionDirection)
      ? (base.defaultDirection as ConversionDirection)
      : fallback.defaultDirection;

  const convertStandard: ConvertStandard =
    typeof base.convertStandard === 'string' && STANDARDS.has(base.convertStandard as ConvertStandard)
      ? (base.convertStandard as ConvertStandard)
      : fallback.convertStandard;

  const convertTitle =
    typeof base.convertTitle === 'boolean' ? base.convertTitle : fallback.convertTitle;

  const dynamicObserve =
    typeof base.dynamicObserve === 'boolean' ? base.dynamicObserve : fallback.dynamicObserve;

  const skipNonChinese =
    typeof base.skipNonChinese === 'boolean' ? base.skipNonChinese : fallback.skipNonChinese;

  let skippedRules = 0;
  let rules: DomainRule[];
  if (Array.isArray(base.rules)) {
    const usedRuleIds = new Set<string>();
    rules = [];
    for (const item of base.rules) {
      if (rules.length >= MAX_RULES) {
        skippedRules++;
        continue;
      }
      const { rule } = sanitizeRule(item, usedRuleIds);
      if (rule) {
        rules.push(rule);
      } else {
        skippedRules++;
      }
    }
  } else {
    rules = structuredClone(fallback.rules);
  }

  let skippedDict = 0;
  let customDict: CustomDictEntry[];
  if (Array.isArray(base.customDict)) {
    const usedDictIds = new Set<string>();
    customDict = [];
    for (const item of base.customDict) {
      if (customDict.length >= MAX_DICT_ENTRIES) {
        skippedDict++;
        continue;
      }
      const entry = sanitizeDictEntry(item, usedDictIds);
      if (entry) {
        customDict.push(entry);
      } else {
        skippedDict++;
      }
    }
  } else {
    customDict = structuredClone(fallback.customDict);
  }

  return {
    config: {
      autoMode,
      defaultDirection,
      convertStandard,
      convertTitle,
      dynamicObserve,
      skipNonChinese,
      rules,
      customDict,
    },
    skippedRules,
    skippedDict,
  };
}
