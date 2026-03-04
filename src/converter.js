import { marked } from 'marked';
import hljs from 'highlight.js';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { renderMermaid } from './mermaid.js';

function inlineHighlightStyles(html, hlTheme) {
  return html.replace(/<span class="([^"]+)">/g, (_, classes) => {
    const cls = classes.split(' ').find(c => hlTheme[c]);
    const style = cls ? hlTheme[cls] : '';
    return style ? `<span style="${style}">` : '<span>';
  });
}

const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

function localImgToBase64(href, baseDir) {
  if (/^https?:\/\/|^data:/.test(href)) return href;
  const abs = resolve(baseDir, href);
  if (!existsSync(abs)) return href;
  const ext = abs.match(/\.\w+$/)?.[0]?.toLowerCase();
  const mime = MIME[ext] || 'image/png';
  const b64 = readFileSync(abs).toString('base64');
  console.log(`🖼️  Embedded local image: ${href}`);
  return `data:${mime};base64,${b64}`;
}

export function convert(markdown, theme, mdFilePath, opts = {}) {
  const { styles, hlTheme } = theme;
  const baseDir = mdFilePath ? dirname(resolve(mdFilePath)) : process.cwd();
  const showRefs = !!opts.refs;
  console.log('📝 Parsing markdown...');

  const mermaidBlocks = [];
  markdown = markdown.replace(/```mermaid\n([\s\S]*?)```/g, (_, code) => {
    mermaidBlocks.push(code.trim());
    return `%%MERMAID_${mermaidBlocks.length - 1}%%`;
  });

  const mermaidResults = [];
  if (mermaidBlocks.length > 0) {
    console.log(`🎨 Found ${mermaidBlocks.length} mermaid diagram(s)`);
    for (let i = 0; i < mermaidBlocks.length; i++) {
      mermaidResults.push(renderMermaid(mermaidBlocks[i], i, mermaidBlocks.length, theme.mermaid));
    }
  }

  const links = [];
  const renderer = {
    heading(text, depth) {
      if (depth === 1) return '';
      if (depth === 2) return `<h2 style="${styles.h2}">${text}</h2>`;
      if (depth === 3) return `<h3 style="${styles.h3}">${text}</h3>`;
      return `<h4 style="${styles.h4}">${text}</h4>`;
    },
    paragraph(text) { return `<p style="${styles.p}">${text}</p>`; },
    blockquote(quote) {
      const quoteColor = styles.blockquote.match(/(?:;|^)color:([^;]+)/)?.[1] || '#57575f';
      const adjusted = quote.replace(/color:#3c3c4a/g, `color:${quoteColor}`);
      return `<blockquote style="${styles.blockquote}">${adjusted}</blockquote>`;
    },
    code(code, lang) {
      let highlighted;
      try {
        highlighted = lang ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value : hljs.highlightAuto(code).value;
      } catch { highlighted = code; }
      highlighted = inlineHighlightStyles(highlighted, hlTheme);
      // Preserve leading spaces: replace leading spaces on each line with &nbsp;
      highlighted = highlighted.split('\n').map(line => {
        const match = line.match(/^( +)/);
        return match ? '&nbsp;'.repeat(match[1].length) + line.slice(match[1].length) : line;
      }).join('\n');
      return `<pre style="${styles.pre}"><code style="${styles.preCode}">${highlighted}</code></pre>`;
    },
    codespan(text) { return `<code style="${styles.code}">${text}</code>`; },
    link(href, title, text) {
      if (showRefs) {
        let idx = links.findIndex(l => l.href === href);
        if (idx === -1) { idx = links.length; links.push({ href, text }); }
        return `${text}<sup style="${styles.sup}">[${idx + 1}]</sup>`;
      }
      return text;
    },
    image(href, title, text) {
      const src = localImgToBase64(href, baseDir);
      return `<img src="${src}" alt="${text || ''}" style="${styles.img}" />`;
    },
    table(header, body) { return `<table style="${styles.table}"><thead>${header}</thead><tbody>${body}</tbody></table>`; },
    tablerow(content) { return `<tr>${content}</tr>`; },
    tablecell(content, flags) {
      const tag = flags.header ? 'th' : 'td';
      return `<${tag} style="${flags.header ? styles.th : styles.td}">${content}</${tag}>`;
    },
    list(body, ordered) {
      const tag = ordered ? 'ol' : 'ul';
      return `<${tag} style="${ordered ? styles.ol : styles.ul}">${body}</${tag}>`;
    },
    listitem(text) { return `<li style="${styles.li}">${text}</li>`; },
    hr() { return `<hr style="${styles.hr}" />`; },
    strong(text) { return `<strong style="${styles.strong}">${text}</strong>`; },
    em(text) { return `<em style="${styles.em}">${text}</em>`; },
    del(text) { return `<del style="${styles.del}">${text}</del>`; },
  };

  marked.use({ renderer });
  console.log('⚙️  Converting to WeChat HTML...');
  let html = marked.parse(markdown);

  // Unwrap images from <p> tags to avoid double margin
  html = html.replace(/<p[^>]*>(\s*<img [^>]*\/?>)\s*<\/p>/g, '$1');

  mermaidResults.forEach((img, i) => {
    const placeholder = `%%MERMAID_${i}%%`;
    html = html.replace(new RegExp(`<p[^>]*>${placeholder}</p>`), img || '');
    html = html.replace(placeholder, img || '');
  });

  if (opts.refs && links.length > 0) {
    html += `<section style="${styles.footnoteSection}">`;
    html += '<p style="font-size:13px;font-weight:600;margin-bottom:8px;">References</p>';
    links.forEach((l, i) => { html += `<p style="${styles.footnoteItem}">[${i + 1}] ${l.text}: ${l.href}</p>`; });
    html += '</section>';
  }

  return `<section style="${styles.wrapper}">${html}</section>`;
}
