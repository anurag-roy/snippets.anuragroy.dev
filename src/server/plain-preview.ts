/** Cheap fallback when highlighted HTML is not available yet (avoids Shiki on free-plan Workers). */
export function renderPlainPreviewHtml(markdown: string) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[#>*_[\]()~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 480);

  if (!text) {
    return '<p></p>';
  }

  const escaped = text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

  return `<p>${escaped}${markdown.length > 480 ? '…' : ''}</p>`;
}
