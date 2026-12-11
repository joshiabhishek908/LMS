import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
let failures = 0;

function run(label, command, args, cwd) {
  console.log(`\n--- ${label} ---`);
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    // Windows command scripts require a shell; all arguments here are fixed.
    shell: process.platform === 'win32' && command === npm,
  });
  if (result.error || result.status !== 0) {
    console.error(`${label} failed${result.error ? `: ${result.error.message}` : ` (exit ${result.status})`}`);
    failures += 1;
  }
}

const site = join(root, 'lms-site');
const frontend = join(root, 'lms-frontend');
const oxlint = join(site, 'node_modules', 'oxlint', 'bin', 'oxlint');

for (const project of [site, frontend]) {
  if (!existsSync(join(project, 'node_modules'))) {
    console.error(`Dependencies missing in ${project}; run npm ci there.`);
    failures += 1;
  }
}

if (failures === 0) {
  run('Site lint', npm, ['run', 'lint'], site);
  // Use the same installed linter for the TypeScript frontend.
  run('Frontend lint', process.execPath, [oxlint, 'src'], frontend);
  run('API syntax', process.execPath, ['--check', 'server.js'], site);
  run('PDF server syntax', process.execPath, ['--check', 'mcp-pdf-server.js'], site);
  for (const project of [site, frontend]) {
    const name = project === site ? 'Site' : 'Frontend';
    run(`${name} production build`, npm, ['run', 'build'], project);
    const manifest = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'));
    if (manifest.scripts?.test) run(`${name} tests`, npm, ['run', 'test'], project);
    else console.warn(`${name}: no test script configured; behavioral tests were not run.`);
  }
}

if (failures) {
  console.error(`\nQuality checks failed (${failures} check(s)).`);
  process.exitCode = 1;
} else {
  console.log('\nAutomated quality checks passed. Review behavior, security, performance, and maintainability separately.');
}
