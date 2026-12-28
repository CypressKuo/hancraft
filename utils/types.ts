export type AutoMode = 'manual' | 'rules' | 'all';

export type ConversionDirection = 's2t' | 't2s' | 'auto';

export type ResolvedDirection = 's2t' | 't2s';

export type ConvertStandard = 'twp' | 'char';

export type RuleAction = 'blacklist' | ConversionDirection;

export interface DomainRule {
  id: string;
  pattern: string;
  isRegex: boolean;
  action: RuleAction;
  enabled: boolean;
}

export type CustomDictType = 's2t' | 't2s' | 'protect';

export type NonChineseLang = 'ja' | 'ko';

export interface CustomDictEntry {
  id: string;
  source: string;
  target: string;
  type: CustomDictType;
  enabled: boolean;
}

export interface HanCraftConfig {
  autoMode: AutoMode;
  defaultDirection: ConversionDirection;
  convertStandard: ConvertStandard;
  convertTitle: boolean;
  dynamicObserve: boolean;
  skipNonChinese: boolean;
  rules: DomainRule[];
  customDict: CustomDictEntry[];
}

export const DEFAULT_CONFIG: HanCraftConfig = {
  autoMode: 'rules',
  defaultDirection: 's2t',
  convertStandard: 'twp',
  convertTitle: true,
  dynamicObserve: true,
  skipNonChinese: true,
  rules: [],
  customDict: [],
};

export interface PageStatus {
  state: 'original' | 's2t' | 't2s';
  isBlacklisted: boolean;
  matchedRulePattern?: string;
  hostname?: string | null;
  skippedLang?: NonChineseLang;
}

export type ContentMessage =
  | { type: 'GET_STATUS' }
  | { type: 'CONVERT'; direction: ConversionDirection }
  | { type: 'RESTORE' };
