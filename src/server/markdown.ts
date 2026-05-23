import 'server-only';

import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import bash from '@shikijs/langs/bash';
import css from '@shikijs/langs/css';
import diff from '@shikijs/langs/diff';
import dockerfile from '@shikijs/langs/dockerfile';
import dotenv from '@shikijs/langs/dotenv';
import html from '@shikijs/langs/html';
import javascript from '@shikijs/langs/javascript';
import json from '@shikijs/langs/json';
import jsonc from '@shikijs/langs/jsonc';
import jsx from '@shikijs/langs/jsx';
import markdown from '@shikijs/langs/markdown';
import python from '@shikijs/langs/python';
import sql from '@shikijs/langs/sql';
import toml from '@shikijs/langs/toml';
import tsx from '@shikijs/langs/tsx';
import typescript from '@shikijs/langs/typescript';
import yaml from '@shikijs/langs/yaml';
import githubDark from '@shikijs/themes/github-dark';
import githubLight from '@shikijs/themes/github-light';
import { toString } from 'hast-util-to-string';
import { cache } from 'react';
import rehypeSanitize from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';

type HastElement = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastElement[];
};

function toClassNames(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap(toClassNames);
  }

  if (typeof value === 'string') {
    return value.split(/\s+/).filter(Boolean);
  }

  return [];
}

function rehypeCopyCodeButtons() {
  return (tree: HastElement) => {
    visit(tree, 'element', (node: HastElement, index, parent: HastElement) => {
      if (node.tagName !== 'pre') {
        return;
      }

      const code = toString(node as never);

      if (!code.trim()) {
        return;
      }

      const properties = { ...node.properties };
      const classNames = new Set([
        ...toClassNames(properties.class),
        ...toClassNames(properties.className),
        'copyable-code',
      ]);

      delete properties.class;
      node.properties = {
        ...properties,
        'data-copy-code': code,
        className: [...classNames],
      };

      if (typeof index !== 'number' || !parent?.children) {
        return SKIP;
      }

      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['copyable-code-frame'],
        },
        children: [node],
      };

      return SKIP;
    });
  };
}

const highlighterPromise = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  themes: [githubLight, githubDark],
  langs: [
    bash,
    css,
    diff,
    dockerfile,
    dotenv,
    html,
    javascript,
    json,
    jsonc,
    jsx,
    markdown,
    python,
    sql,
    toml,
    tsx,
    typescript,
    yaml,
  ],
});

export const renderMarkdown = cache(async (markdown: string) => {
  const highlighter = await highlighterPromise;
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeShikiFromHighlighter, highlighter, {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: false,
    })
    .use(rehypeCopyCodeButtons)
    .use(rehypeStringify)
    .process(markdown);

  return String(file);
});
