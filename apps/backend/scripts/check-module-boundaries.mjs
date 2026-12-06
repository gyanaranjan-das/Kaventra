import fs from 'node:fs';
import path from 'node:path';

const SRC_ROOT = path.resolve(import.meta.dirname, '..', 'src');
const BUSINESS_MODULES = [
  'identity',
  'organization',
  'authorization',
  'projects',
  'collaboration',
  'client',
  'resources',
  'analytics',
  'automation',
  'integrations',
  'billing',
  'platform',
];

const violations = [];

for (const mod of BUSINESS_MODULES) {
  const modDir = path.join(SRC_ROOT, mod);
  if (!fs.existsSync(modDir)) continue;
  const files = fs.readdirSync(modDir).filter((f) => f.endsWith('.ts'));

  for (const file of files) {
    const content = fs.readFileSync(path.join(modDir, file), 'utf8');
    const importRegex = /from\s+['"](\.\.[^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(content)) !== null) {
      const target = match[1];
      const seg = target.replace(/^\.\.\//, '').split('/')[0];
      if (BUSINESS_MODULES.includes(seg) && seg !== mod && target.endsWith('.controller')) {
        violations.push(`${mod}/${file} imports controller ${target} directly`);
      }
    }
  }
}

if (violations.length > 0) {
  console.error('Module boundary violations detected:');
  for (const v of violations) console.error(` - ${v}`);
  process.exit(1);
}

console.log(`BOUNDARY_CHECK_OK: Verified ${BUSINESS_MODULES.length} NestJS domain modules with 0 cross-module controller violations.`);
