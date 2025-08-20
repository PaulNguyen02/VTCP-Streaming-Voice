import * as fs from 'fs';
import * as path from 'path';

export async function cleanOldLogs(logDir: string, maxAgeDays = 7) {
  try {
    if (!fs.existsSync(logDir)) return;

    const files = await fs.promises.readdir(logDir);
    const now = Date.now();
    const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;

    for (const file of files) {
      const filePath = path.join(logDir, file);
      const stat = await fs.promises.stat(filePath);

      if (stat.isFile() && path.extname(file) === '.log') {
        const age = now - stat.mtime.getTime();
        if (age > maxAgeMs) {
          await fs.promises.unlink(filePath);
          console.log(`[CleanLog] Xoá file cũ: ${file}`);
        }
      }
    }
  } catch (err) {
    console.error('[CleanLog] Lỗi khi xoá file log:', err);
  }
}
