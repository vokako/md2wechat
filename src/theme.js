import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const THEMES_DIR = join(__dirname, '..', 'themes');
const FONTS_DIR = join(__dirname, '..', 'fonts');

export function listThemes() {
  return readdirSync(THEMES_DIR).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
}

export function listFonts() {
  return readdirSync(FONTS_DIR).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
}

function loadJson(dir, name) {
  let file = join(dir, `${name}.json`);
  if (!existsSync(file)) file = resolve(name);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf-8')) : null;
}

export function loadTheme(colorName = 'default', fontName = 'sans') {
  const theme = loadJson(THEMES_DIR, colorName);
  if (!theme) {
    console.error(`❌ Theme not found: ${colorName}`);
    console.log(`   Available: ${listThemes().join(', ')}`);
    process.exit(1);
  }

  const font = loadJson(FONTS_DIR, fontName);
  if (!font) {
    console.error(`❌ Font not found: ${fontName}`);
    console.log(`   Available: ${listFonts().join(', ')}`);
    process.exit(1);
  }

  // Inject font-family into wrapper and mermaid config
  theme.styles.wrapper = `font-family:${font.fontFamily};${theme.styles.wrapper}`;
  if (theme.mermaid?.themeVariables) {
    theme.mermaid.themeVariables.fontFamily = font.fontFamily;
  }
  return theme;
}
