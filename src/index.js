#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { Command } from 'commander';
import { convert } from './converter.js';
import { copyToClipboard } from './clipboard.js';
import { loadTheme, listThemes, listFonts } from './theme.js';

const program = new Command();

program
  .name('md2wechat')
  .description('Convert Markdown to WeChat-compatible rich text HTML')
  .version('1.0.0')
  .argument('[file]', 'Markdown file path')
  .option('-o, --output <path>', 'Output HTML file')
  .option('-t, --theme <name>', 'Color theme (blue/green/orange)', 'default')
  .option('-f, --font <name>', 'Font style (sans/serif)', 'sans')
  .option('--preview', 'Open preview in browser')
  .option('--refs', 'Append references section for links')
  .option('--list-themes', 'List available themes and fonts')
  .action((file, opts) => {
    if (opts.listThemes) {
      console.log(`Colors: ${listThemes().join(', ')}`);
      console.log(`Fonts:  ${listFonts().join(', ')}`);
      return;
    }
    if (!file) { program.help(); return; }

    const theme = loadTheme(opts.theme, opts.font);
    console.log(`🎨 Theme: ${opts.theme} | Font: ${opts.font}`);
    const md = readFileSync(resolve(file), 'utf-8');
    const html = convert(md, theme, file, { refs: opts.refs });

    try {
      copyToClipboard(html, md);
      console.log('✅ Rich text copied to clipboard! Cmd+V to paste into WeChat editor.');
    } catch (e) {
      console.error('⚠️  Clipboard copy failed:', e.message);
    }

    if (opts.output) {
      writeFileSync(resolve(opts.output), html, 'utf-8');
      console.log(`📄 HTML saved to ${opts.output}`);
    }

    if (opts.preview) {
      const previewHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview</title>
<style>body{max-width:680px;margin:40px auto;padding:0 20px;background:#f9f9f9;}section{background:#fff;padding:20px;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.1);}</style>
</head><body>${html}</body></html>`;
      const tmpFile = join(tmpdir(), `md2wechat-preview-${Date.now()}.html`);
      writeFileSync(tmpFile, previewHtml, 'utf-8');
      execSync(`open ${tmpFile}`);
      console.log('🌐 Preview opened in browser.');
    }
  });

program.parse();
