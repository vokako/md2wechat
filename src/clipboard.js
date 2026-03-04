import { execSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function copyToClipboard(html, plainText) {
  // Write HTML to a temp file to avoid shell escaping issues with Chinese text
  const tmpFile = join(tmpdir(), `md2wechat-${Date.now()}.html`);
  const tmpPlain = join(tmpdir(), `md2wechat-${Date.now()}.txt`);
  try {
    writeFileSync(tmpFile, html, 'utf-8');
    writeFileSync(tmpPlain, plainText, 'utf-8');

    // Use Swift to write HTML format to NSPasteboard (reliable UTF-8 handling)
    const swift = `
import Cocoa
let htmlData = try! Data(contentsOf: URL(fileURLWithPath: "${tmpFile}"))
let plainData = try! Data(contentsOf: URL(fileURLWithPath: "${tmpPlain}"))
let pb = NSPasteboard.general
pb.clearContents()
pb.setData(htmlData, forType: .html)
pb.setData(plainData, forType: .string)
    `.trim();

    const swiftFile = join(tmpdir(), `md2wechat-${Date.now()}.swift`);
    writeFileSync(swiftFile, swift, 'utf-8');
    execSync(`swift ${swiftFile}`, { stdio: 'pipe' });
    unlinkSync(swiftFile);
  } finally {
    try { unlinkSync(tmpFile); } catch {}
    try { unlinkSync(tmpPlain); } catch {}
  }
}
