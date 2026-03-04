import { execSync } from 'node:child_process';
import { writeFileSync, readFileSync, unlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SCALE = 4;
const MIN_WIDTH = 500;

function padNodeLabels(code) {
  const isSequence = code.trim().toLowerCase().startsWith('sequencediagram');
  return code.split('\n').map(line => {
    if (isSequence) {
      return line
        .replace(/<br\s*\/?>/gi, '&nbsp;<br/>&nbsp;')
        .replace(/\["([^"]+)"\]/g, '["&nbsp;$1&nbsp;"]')
        .replace(/\[([^\]"]+)\]/g, '[&nbsp;$1&nbsp;]');
    }
    return line
      .replace(/<br\s*\/?>/gi, '&nbsp;<br/>&nbsp;')
      .replace(/\["([^"]+)"\]/g, '["&nbsp;$1&nbsp;"]')
      .replace(/\("([^"]+)"\)/g, '("&nbsp;$1&nbsp;")')
      .replace(/\[([^\]"]+)\]/g, '[&nbsp;$1&nbsp;]')
      .replace(/\(([^\)"]+)\)/g, '(&nbsp;$1&nbsp;)');
  }).join('\n');
}

function ensureMinWidth(pngFile, minPixelWidth) {
  const sipsResult = execSync(`sips -g pixelWidth "${pngFile}"`, { encoding: 'utf-8', stdio: 'pipe' });
  const match = sipsResult.match(/pixelWidth:\s*(\d+)/);
  if (!match) return;
  const currentWidth = parseInt(match[1], 10);
  const targetWidth = minPixelWidth * SCALE;
  if (currentWidth >= targetWidth) return;

  const totalPad = targetWidth - currentWidth;
  const leftPad = Math.floor(totalPad / 2);
  const rightPad = totalPad - leftPad;
  const tmpFile = pngFile + '.tmp.png';
  try {
    execSync(
      `npx sharp-cli -i "${pngFile}" -o "${tmpFile}" extend 0 0 ${leftPad} ${rightPad} --background "rgba(0,0,0,0)"`,
      { stdio: 'pipe' }
    );
    if (existsSync(tmpFile)) {
      execSync(`mv "${tmpFile}" "${pngFile}"`, { stdio: 'pipe' });
      console.log(`    📐 Padded to ${targetWidth}px (left:${leftPad} right:${rightPad})`);
    }
  } catch {
    try { unlinkSync(tmpFile); } catch {}
  }
}

export function renderMermaid(code, index, total, mermaidConfig) {
  console.log(`🔄 Rendering mermaid diagram ${index + 1}/${total}...`);
  const id = `mermaid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inFile = join(tmpdir(), `${id}.mmd`);
  const outFile = join(tmpdir(), `${id}.png`);
  try {
    // Pad node labels + write config file for theme
    let fullCode = padNodeLabels(code);
    writeFileSync(inFile, fullCode, 'utf-8');

    let cfgArg = '';
    if (mermaidConfig) {
      const cfgFile = join(tmpdir(), `${id}.json`);
      writeFileSync(cfgFile, JSON.stringify(mermaidConfig), 'utf-8');
      cfgArg = ` -c "${cfgFile}"`;
    }

    execSync(
      `mmdc -i "${inFile}" -o "${outFile}" -b transparent -s ${SCALE}${cfgArg}`,
      { stdio: 'pipe', env: { ...process.env, PUPPETEER_EXECUTABLE_PATH: CHROME } }
    );

    ensureMinWidth(outFile, MIN_WIDTH);

    const b64 = readFileSync(outFile).toString('base64');
    return `<img src="data:image/png;base64,${b64}" alt="mermaid diagram" style="max-width:100%;display:block;margin:20px auto;" />`;
  } catch (e) {
    console.error('⚠️  Mermaid render failed:', e.message);
    return null;
  } finally {
    for (const f of [inFile, outFile, join(tmpdir(), `${id}.json`)]) { try { unlinkSync(f); } catch {} }
  }
}
