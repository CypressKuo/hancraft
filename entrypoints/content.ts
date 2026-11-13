import {
  compileCustomDict,
  convertText,
  resolveDirection,
  type CompiledCustomDict,
} from '../utils/converter';
import { evaluatePageRules } from '../utils/rules';
import { getConfig, watchConfig } from '../utils/storage';
import type {
  ContentMessage,
  ConversionDirection,
  HanCraftConfig,
  PageStatus,
  ResolvedDirection,
} from '../utils/types';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEXTAREA',
  'INPUT',
  'SELECT',
  'OPTION',
  'CODE',
  'PRE',
  'KBD',
  'SAMP',
  'SVG',
]);

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  main() {
    const originalTexts = new WeakMap<Text, string>();
    const trackedNodes = new Set<Text>();
    let originalTitle: string | null = null;
    let currentState: 'original' | ResolvedDirection = 'original';
    let currentConfig: HanCraftConfig | null = null;
    let isBlacklisted = false;
    let matchedRulePattern: string | undefined;
    let observer: MutationObserver | null = null;
    let isApplying = false;

    function shouldSkipElement(el: Element | null): boolean {
      if (!el) return true;
      if (SKIP_TAGS.has(el.tagName)) return true;
      if ((el as HTMLElement).isContentEditable) return true;
      if (el.closest('code, pre, textarea, [contenteditable="true"]')) return true;
      return false;
    }

    function collectTextNodes(root: Node): Text[] {
      const nodes: Text[] = [];
      if (root.nodeType === Node.TEXT_NODE) {
        const textNode = root as Text;
        if (textNode.nodeValue && textNode.nodeValue.trim().length > 0) {
          if (!shouldSkipElement(textNode.parentElement)) {
            nodes.push(textNode);
          }
        }
        return nodes;
      }

      if (root.nodeType === Node.ELEMENT_NODE && shouldSkipElement(root as Element)) {
        return nodes;
      }

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || node.nodeValue.trim().length === 0) {
            return NodeFilter.FILTER_REJECT;
          }
          if (shouldSkipElement(node.parentElement)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      });

      let current: Node | null;
      while ((current = walker.nextNode()) !== null) {
        nodes.push(current as Text);
      }
      return nodes;
    }

    function applyConversionToNodes(
      nodes: Text[],
      direction: ResolvedDirection,
      config: HanCraftConfig,
      compiledDict: CompiledCustomDict,
    ): void {
      isApplying = true;
      try {
        for (const node of nodes) {
          let source = originalTexts.get(node);
          if (source === undefined) {
            source = node.nodeValue ?? '';
            originalTexts.set(node, source);
            trackedNodes.add(node);
          }
          const converted = convertText(
            source,
            direction,
            config.convertStandard,
            compiledDict,
          );
          if (node.nodeValue !== converted) {
            node.nodeValue = converted;
          }
        }
      } finally {
        isApplying = false;
      }
    }

    function applyTitle(direction: ResolvedDirection, config: HanCraftConfig, compiledDict: CompiledCustomDict): void {
      if (!config.convertTitle) return;
      if (originalTitle === null) {
        originalTitle = document.title;
      }
      const convertedTitle = convertText(
        originalTitle,
        direction,
        config.convertStandard,
        compiledDict,
      );
      if (document.title !== convertedTitle) {
        document.title = convertedTitle;
      }
    }

    function stopObserver(): void {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    }

    function startObserver(config: HanCraftConfig): void {
      stopObserver();
      if (!config.dynamicObserve || !document.body) return;

      observer = new MutationObserver((mutations) => {
        if (isApplying || currentState === 'original' || !currentConfig) return;

        const targetDirection = currentState;
        const compiledDict = compileCustomDict(currentConfig.customDict, targetDirection);
        const addedTextNodes: Text[] = [];

        for (const mutation of mutations) {
          if (mutation.type === 'childList') {
            mutation.addedNodes.forEach((added) => {
              addedTextNodes.push(...collectTextNodes(added));
            });
          } else if (mutation.type === 'characterData' && mutation.target.nodeType === Node.TEXT_NODE) {
            const textNode = mutation.target as Text;
            if (!shouldSkipElement(textNode.parentElement)) {
              // Update stored original if page script intentionally mutated the node
              originalTexts.set(textNode, textNode.nodeValue ?? '');
              trackedNodes.add(textNode);
              addedTextNodes.push(textNode);
            }
          }
        }

        if (addedTextNodes.length > 0) {
          applyConversionToNodes(addedTextNodes, targetDirection, currentConfig, compiledDict);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    function convertPage(direction: ConversionDirection, config: HanCraftConfig): void {
      if (!document.body) return;

      const sampleText =
        originalTitle ??
        document.title + ' ' + (document.body.innerText || document.body.textContent || '').slice(0, 4000);
      const resolved = resolveDirection(direction, sampleText);
      const compiledDict = compileCustomDict(config.customDict, resolved);

      const nodes = collectTextNodes(document.body);
      applyConversionToNodes(nodes, resolved, config, compiledDict);
      applyTitle(resolved, config, compiledDict);

      currentState = resolved;
      startObserver(config);
    }

    function restorePage(): void {
      stopObserver();
      isApplying = true;
      try {
        for (const node of trackedNodes) {
          if (!node.isConnected) {
            trackedNodes.delete(node);
            continue;
          }
          const orig = originalTexts.get(node);
          if (orig !== undefined && node.nodeValue !== orig) {
            node.nodeValue = orig;
          }
        }
        if (originalTitle !== null && document.title !== originalTitle) {
          document.title = originalTitle;
        }
      } finally {
        isApplying = false;
      }
      currentState = 'original';
    }

    async function init(): Promise<void> {
      currentConfig = await getConfig();
      const evaluation = evaluatePageRules(currentConfig, window.location.href);
      isBlacklisted = evaluation.isBlacklisted;
      matchedRulePattern = evaluation.matchedRule?.pattern;

      if (evaluation.shouldConvert && evaluation.direction) {
        convertPage(evaluation.direction, currentConfig);
      }
    }

    watchConfig((nextConfig) => {
      currentConfig = nextConfig;
      const evaluation = evaluatePageRules(nextConfig, window.location.href);
      isBlacklisted = evaluation.isBlacklisted;
      matchedRulePattern = evaluation.matchedRule?.pattern;

      if (isBlacklisted && currentState !== 'original') {
        restorePage();
        return;
      }

      if (currentState !== 'original') {
        convertPage(currentState, nextConfig);
      } else if (evaluation.shouldConvert && evaluation.direction) {
        convertPage(evaluation.direction, nextConfig);
      }
    });

    browser.runtime.onMessage.addListener((message: ContentMessage, _sender, sendResponse) => {
      if (message.type === 'GET_STATUS') {
        const status: PageStatus = {
          state: currentState,
          isBlacklisted,
          matchedRulePattern,
        };
        sendResponse(status);
        return false;
      }

      if (message.type === 'CONVERT') {
        getConfig().then((config) => {
          currentConfig = config;
          convertPage(message.direction, config);
          const status: PageStatus = {
            state: currentState,
            isBlacklisted,
            matchedRulePattern,
          };
          sendResponse(status);
        });
        return true;
      }

      if (message.type === 'RESTORE') {
        restorePage();
        const status: PageStatus = {
          state: currentState,
          isBlacklisted,
          matchedRulePattern,
        };
        sendResponse(status);
        return false;
      }

      return false;
    });

    void init();
  },
});
