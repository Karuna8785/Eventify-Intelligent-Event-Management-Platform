import fs from 'node:fs';
import path from 'node:path';

const TARGET_DIRS = ['server', 'src', 'tests', 'scripts'];
const EXTENSIONS = new Set(['.js', '.jsx', '.css', '.html', '.json']);
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git']);

let totalFiles = 0;
let totalLines = 0;

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      const lines = content.split('\n').length;
      totalFiles += 1;
      totalLines += lines;
    }
  }
}

for (const dir of TARGET_DIRS) {
  walk(path.resolve(dir));
}

console.log(`Eventify Codebase: ${totalFiles} files, ${totalLines} lines of code`);
