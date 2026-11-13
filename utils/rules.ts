import type { ConversionDirection, DomainRule, HanCraftConfig } from './types';

export interface RuleEvaluation {
  shouldConvert: boolean;
  direction?: ConversionDirection;
  isBlacklisted: boolean;
  matchedRule?: DomainRule;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function matchRule(rule: DomainRule, urlString: string): boolean {
  const pattern = rule.pattern.trim();
  if (!rule.enabled || !pattern) return false;

  if (rule.isRegex) {
    try {
      return new RegExp(pattern, 'i').test(urlString);
    } catch {
      return false;
    }
  }

  let parsedUrl: URL | null = null;
  try {
    parsedUrl = new URL(urlString);
  } catch {
    return false;
  }

  const normalized = pattern.toLowerCase();

  // Wildcard matching against full URL or hostname
  if (normalized.includes('*')) {
    const regexStr = normalized.split('*').map(escapeRegExp).join('.*');
    const regex = new RegExp(`^${regexStr}$`, 'i');
    if (normalized.includes('://') || normalized.includes('/')) {
      return regex.test(urlString);
    }
    return regex.test(parsedUrl.hostname);
  }

  // URL prefix matching if protocol or path is provided
  if (normalized.includes('://') || normalized.includes('/')) {
    const target = normalized.includes('://')
      ? urlString.toLowerCase()
      : `${parsedUrl.hostname.toLowerCase()}${parsedUrl.pathname.toLowerCase()}`;
    return target.startsWith(normalized);
  }

  // Exact domain or subdomain matching (e.g. "zhihu.com" matches "www.zhihu.com")
  const host = parsedUrl.hostname.toLowerCase();
  return host === normalized || host.endsWith(`.${normalized}`);
}

export function evaluatePageRules(config: HanCraftConfig, urlString: string): RuleEvaluation {
  const enabledRules = config.rules.filter((r) => r.enabled && r.pattern.trim().length > 0);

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
