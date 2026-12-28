import type { ConversionDirection, DomainRule, HanCraftConfig } from './types';

export const MAX_RULE_PATTERN_LENGTH = 500;
export const MAX_URL_MATCH_LENGTH = 2048;

export type RegexValidationResult = 'ok' | 'invalid' | 'unsafe';

/**
 * Checks whether a quantifier starting at `index` (immediately after a group
 * closing paren or token) can repeat more than once (`+`, `*`, `{m,}`, or `{m,n}` with n > 1).
 */
function readQuantifierRepeat(pattern: string, index: number): { end: number; repeating: boolean } | null {
  const ch = pattern[index];
  if (!ch) return null;

  if (ch === '+' || ch === '*') {
    const end = pattern[index + 1] === '?' ? index + 2 : index + 1;
    return { end, repeating: true };
  }

  if (ch === '?') {
    const end = pattern[index + 1] === '?' ? index + 2 : index + 1;
    return { end, repeating: false };
  }

  if (ch === '{') {
    const match = /^\{(\d+)(,(\d*))?\}/.exec(pattern.slice(index));
    if (!match) return null;
    const min = Number(match[1]);
    const hasComma = match[2] !== undefined;
    const maxStr = match[3];
    const repeating = hasComma ? maxStr === '' || Number(maxStr) > 1 : min > 1;
    const end = index + match[0].length + (pattern[index + match[0].length] === '?' ? 1 : 0);
    return { end, repeating };
  }

  return null;
}

/**
 * Conservative static safety check to reject regex patterns prone to
 * catastrophic backtracking (ReDoS), while allowing common URL patterns.
 */
export function validateRuleRegex(pattern: string): RegexValidationResult {
  if (typeof pattern !== 'string') return 'invalid';
  const trimmed = pattern.trim();
  if (!trimmed || trimmed.length > MAX_RULE_PATTERN_LENGTH) {
    return trimmed.length > MAX_RULE_PATTERN_LENGTH ? 'unsafe' : 'invalid';
  }

  try {
    new RegExp(trimmed, 'i');
  } catch {
    return 'invalid';
  }

  // Track group stack to detect nested repeating quantifiers and quantified alternations
  const stack: Array<{ hasRepeatingQuantifier: boolean; hasAlternation: boolean }> = [];
  let inCharClass = false;
  let i = 0;

  while (i < trimmed.length) {
    const ch = trimmed[i];

    if (ch === '\\') {
      const next = trimmed[i + 1];
      // Reject backreferences (\1-\9, \k<name>) as they can cause exponential backtracking
      if (!inCharClass && next && ((next >= '1' && next <= '9') || next === 'k')) {
        return 'unsafe';
      }
      i += 2;
      if (!inCharClass) {
        const quant = readQuantifierRepeat(trimmed, i);
        if (quant) {
          if (quant.repeating && stack.length > 0) {
            stack[stack.length - 1].hasRepeatingQuantifier = true;
          }
          i = quant.end;
        }
      }
      continue;
    }

    if (inCharClass) {
      if (ch === ']') {
        inCharClass = false;
        i++;
        const quant = readQuantifierRepeat(trimmed, i);
        if (quant) {
          if (quant.repeating && stack.length > 0) {
            stack[stack.length - 1].hasRepeatingQuantifier = true;
          }
          i = quant.end;
        }
        continue;
      }
      i++;
      continue;
    }

    if (ch === '[') {
      inCharClass = true;
      i++;
      continue;
    }

    if (ch === '(') {
      // Skip group modifier prefix like (?:, (?=, (?!, (?<=, (?<!
      if (trimmed[i + 1] === '?') {
        const mod = trimmed[i + 2];
        if (mod === ':') {
          i += 3;
        } else if (mod === '=' || mod === '!') {
          i += 3;
        } else if (mod === '<' && (trimmed[i + 3] === '=' || trimmed[i + 3] === '!')) {
          i += 4;
        } else if (mod === '<') {
          const closeIdx = trimmed.indexOf('>', i + 3);
          i = closeIdx !== -1 ? closeIdx + 1 : i + 1;
        } else {
          i += 1;
        }
      } else {
        i += 1;
      }
      stack.push({ hasRepeatingQuantifier: false, hasAlternation: false });
      continue;
    }

    if (ch === ')') {
      const group = stack.pop();
      i++;
      const quant = readQuantifierRepeat(trimmed, i);
      if (quant) {
        if (quant.repeating && group) {
          // Reject nested repeating quantifiers (e.g. (a+)+, (\w+){2,})
          // and repeating alternation groups (e.g. (a|aa)+, (a|a?)+)
          if (group.hasRepeatingQuantifier || group.hasAlternation) {
            return 'unsafe';
          }
        }
        if (quant.repeating && stack.length > 0) {
          stack[stack.length - 1].hasRepeatingQuantifier = true;
        }
        i = quant.end;
      } else if (group && stack.length > 0 && group.hasRepeatingQuantifier) {
        stack[stack.length - 1].hasRepeatingQuantifier = true;
      }
      continue;
    }

    if (ch === '|') {
      if (stack.length > 0) {
        stack[stack.length - 1].hasAlternation = true;
      }
      i++;
      continue;
    }

    i++;
    const quant = readQuantifierRepeat(trimmed, i);
    if (quant) {
      if (quant.repeating && stack.length > 0) {
        stack[stack.length - 1].hasRepeatingQuantifier = true;
      }
      i = quant.end;
    }
  }

  return 'ok';
}

/**
 * Linear-time wildcard matcher supporting `*` without regex backtracking.
 */
function matchWildcard(pattern: string, text: string): boolean {
  let p = 0;
  let t = 0;
  let starIdx = -1;
  let matchIdx = 0;

  while (t < text.length) {
    if (p < pattern.length && pattern[p] === text[t]) {
      p++;
      t++;
    } else if (p < pattern.length && pattern[p] === '*') {
      starIdx = p;
      matchIdx = t;
      p++;
    } else if (starIdx !== -1) {
      p = starIdx + 1;
      matchIdx++;
      t = matchIdx;
    } else {
      return false;
    }
  }

  while (p < pattern.length && pattern[p] === '*') {
    p++;
  }

  return p === pattern.length;
}

export interface RuleEvaluation {
  shouldConvert: boolean;
  direction?: ConversionDirection;
  isBlacklisted: boolean;
  matchedRule?: DomainRule;
}

export function matchRule(rule: DomainRule, urlString: string): boolean {
  if (!rule || !rule.enabled || typeof rule.pattern !== 'string') return false;
  const pattern = rule.pattern.trim();
  if (!pattern || pattern.length > MAX_RULE_PATTERN_LENGTH) return false;

  const targetUrl =
    urlString.length > MAX_URL_MATCH_LENGTH
      ? urlString.slice(0, MAX_URL_MATCH_LENGTH)
      : urlString;

  if (rule.isRegex) {
    if (validateRuleRegex(pattern) !== 'ok') {
      return false;
    }
    try {
      return new RegExp(pattern, 'i').test(targetUrl);
    } catch {
      return false;
    }
  }

  let parsedUrl: URL | null = null;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    return false;
  }

  const normalized = pattern.toLowerCase();

  // Wildcard matching against full URL or hostname (non-backtracking)
  if (normalized.includes('*')) {
    if (normalized.includes('://') || normalized.includes('/')) {
      return matchWildcard(normalized, targetUrl.toLowerCase());
    }
    return matchWildcard(normalized, parsedUrl.hostname.toLowerCase());
  }

  // URL prefix matching if protocol or path is provided
  if (normalized.includes('://') || normalized.includes('/')) {
    const target = normalized.includes('://')
      ? targetUrl.toLowerCase()
      : `${parsedUrl.hostname.toLowerCase()}${parsedUrl.pathname.toLowerCase()}`;
    return target.startsWith(normalized);
  }

  // Exact domain or subdomain matching (e.g. "zhihu.com" matches "www.zhihu.com")
  const host = parsedUrl.hostname.toLowerCase();
  return host === normalized || host.endsWith(`.${normalized}`);
}

export function evaluatePageRules(config: HanCraftConfig, urlString: string): RuleEvaluation {
  const enabledRules = config.rules.filter(
    (r) => r && r.enabled && typeof r.pattern === 'string' && r.pattern.trim().length > 0,
  );

  // Blacklist always takes highest priority
  const blacklisted = enabledRules.find(
    (r) => r.action === 'blacklist' && matchRule(r, urlString),
  );
  if (blacklisted) {
    return {
      shouldConvert: false,
      isBlacklisted: true,
      matchedRule: blacklisted,
    };
  }

  if (config.autoMode === 'manual') {
    return {
      shouldConvert: false,
      isBlacklisted: false,
    };
  }

  const matchedConvertRule = enabledRules.find(
    (r) => r.action !== 'blacklist' && matchRule(r, urlString),
  );

  if (matchedConvertRule && matchedConvertRule.action !== 'blacklist') {
    return {
      shouldConvert: true,
      direction: matchedConvertRule.action,
      isBlacklisted: false,
      matchedRule: matchedConvertRule,
    };
  }

  if (config.autoMode === 'all') {
    return {
      shouldConvert: true,
      direction: config.defaultDirection,
      isBlacklisted: false,
    };
  }

  return {
    shouldConvert: false,
    isBlacklisted: false,
  };
}

export function extractHostname(urlString: string): string | null {
  try {
    const url = new URL(urlString);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }
    return url.hostname;
  } catch {
    return null;
  }
}
