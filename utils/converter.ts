import * as OpenCC from 'opencc-js';
import type {
  ConversionDirection,
  ConvertStandard,
  CustomDictEntry,
  ResolvedDirection,
} from './types';

type BaseConverter = (text: string) => string;

const converterCache = new Map<string, BaseConverter>();

function getBaseConverter(
  direction: ResolvedDirection,
  standard: ConvertStandard,
): BaseConverter {
  const key = `${direction}:${standard}`;
  const cached = converterCache.get(key);
  if (cached) return cached;

  let converter: BaseConverter;
  if (direction === 's2t') {
    converter = OpenCC.Converter({
      from: 'cn',
      to: standard === 'twp' ? 'twp' : 't',
    });
  } else {
    converter = OpenCC.Converter({
      from: standard === 'twp' ? 'twp' : 't',
      to: 'cn',
    });
  }

  converterCache.set(key, converter);
  return converter;
}

function countDiffChars(a: string, b: string): number {
  const len = Math.min(a.length, b.length);
  let diff = Math.abs(a.length - b.length);
  for (let i = 0; i < len; i++) {
    if (a.charCodeAt(i) !== b.charCodeAt(i)) {
      diff++;
    }
  }
  return diff;
}

export function detectDirection(sampleText: string): ResolvedDirection {
  const trimmed = sampleText.trim().slice(0, 4000);
  if (!trimmed) return 's2t';

  const toTrad = getBaseConverter('s2t', 'char');
  const toSimp = getBaseConverter('t2s', 'char');

  const simpCharCount = countDiffChars(trimmed, toTrad(trimmed));
  const tradCharCount = countDiffChars(trimmed, toSimp(trimmed));

  if (tradCharCount > simpCharCount) {
    return 't2s';
  }
  return 's2t';
}

export function resolveDirection(
  direction: ConversionDirection,
  sampleText: string,
): ResolvedDirection {
  if (direction === 'auto') {
    return detectDirection(sampleText);
  }
  return direction;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface CompiledCustomDict {
  regex: RegExp | null;
  replacements: Map<string, string>;
}

export function compileCustomDict(
  entries: CustomDictEntry[],
  direction: ResolvedDirection,
): CompiledCustomDict {
  const replacements = new Map<string, string>();
  const activeSources: string[] = [];

  // Prioritize custom replacement entries over protect entries if same source exists,
  // and sort longest-first so compound terms match before substrings.
  const relevant = entries
    .filter((e) => e.enabled && e.source.length > 0 && (e.type === 'protect' || e.type === direction))
    .sort((a, b) => {
      if (b.source.length !== a.source.length) {
        return b.source.length - a.source.length;
      }
      if (a.type !== b.type) {
        return a.type === 'protect' ? 1 : -1;
      }
      return 0;
    });

  for (const entry of relevant) {
    if (!replacements.has(entry.source)) {
      const value = entry.type === 'protect' ? entry.source : entry.target;
      replacements.set(entry.source, value);
      activeSources.push(entry.source);
    }
  }

  if (activeSources.length === 0) {
    return { regex: null, replacements };
  }

  const regex = new RegExp(activeSources.map(escapeRegExp).join('|'), 'g');
  return { regex, replacements };
}

export function convertText(
  text: string,
  direction: ResolvedDirection,
  standard: ConvertStandard,
  compiledDict: CompiledCustomDict,
): string {
  if (!text) return text;
  const baseConvert = getBaseConverter(direction, standard);

  if (!compiledDict.regex) {
    return baseConvert(text);
  }

  compiledDict.regex.lastIndex = 0;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = compiledDict.regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      result += baseConvert(text.slice(lastIndex, match.index));
    }
    const matchedStr = match[0];
    result += compiledDict.replacements.get(matchedStr) ?? matchedStr;
    lastIndex = compiledDict.regex.lastIndex;
  }

  if (lastIndex < text.length) {
    result += baseConvert(text.slice(lastIndex));
  }

  return result;
}
