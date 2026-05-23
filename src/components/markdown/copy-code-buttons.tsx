'use client';

import { useEffect } from 'react';

const buttonClassName =
  'absolute right-3 top-3 z-10 inline-flex items-center rounded-full border border-border bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur transition-[opacity,translate,background-color,color] duration-150 ease-[var(--ease-out)] hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 active:scale-[0.98] data-[copied=true]:bg-primary data-[copied=true]:text-primary-foreground motion-reduce:transition-none';
const copyIconClassName = 'inline-flex transition-[opacity,transform] duration-150 ease-[var(--ease-out)]';
const hiddenIconClassName =
  'absolute inline-flex scale-95 opacity-0 transition-[opacity,transform] duration-150 ease-[var(--ease-out)]';
const copyIconSvg =
  '<svg aria-hidden="true" class="size-3.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>';
const checkIconSvg =
  '<svg aria-hidden="true" class="size-3.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"></path></svg>';

function setCopiedState(button: HTMLButtonElement, copied: boolean) {
  const copyIcon = button.querySelector<HTMLElement>('[data-copy-icon]');
  const checkIcon = button.querySelector<HTMLElement>('[data-check-icon]');

  if (!copyIcon || !checkIcon) {
    return;
  }

  button.dataset.copied = copied ? 'true' : 'false';
  button.ariaLabel = copied ? 'Copied' : 'Copy to clipboard';
  copyIcon.className = copied ? hiddenIconClassName : copyIconClassName;
  checkIcon.className = copied ? copyIconClassName : hiddenIconClassName;
}

export function CopyCodeButtons() {
  useEffect(() => {
    const blocks = document.querySelectorAll<HTMLPreElement>('pre[data-copy-code]');
    const buttons: HTMLButtonElement[] = [];

    for (const block of blocks) {
      const frame = block.closest<HTMLElement>('.copyable-code-frame') ?? block;

      if (frame.querySelector('[data-copy-button]')) {
        continue;
      }

      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.copyButton = 'true';
      button.className = buttonClassName;
      button.setAttribute('aria-live', 'polite');
      button.setAttribute('aria-label', 'Copy to clipboard');
      button.innerHTML = `
        <span data-copy-icon class="${copyIconClassName}">${copyIconSvg}</span>
        <span data-check-icon class="${hiddenIconClassName}">${checkIconSvg}</span>
      `;

      button.addEventListener('click', async () => {
        const code = block.getAttribute('data-copy-code') ?? '';
        await navigator.clipboard.writeText(code);
        setCopiedState(button, true);
        window.setTimeout(() => {
          setCopiedState(button, false);
        }, 1600);
      });

      frame.appendChild(button);
      buttons.push(button);
    }

    return () => {
      for (const button of buttons) {
        button.remove();
      }
    };
  }, []);

  return null;
}
