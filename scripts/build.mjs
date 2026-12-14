import { cpSync, rmSync } from 'node:fs';

// Copy the startup scripts explicitly so a missing bundle fails the build.
const files = [
    'index.html',
    'js/boot.js',
    'js/loading.js',
    'js/runner.js',
    'js/dependencies.bundle.js',
    'js/index.js',
    'js/workers',
    'assets',
    'bundles',
];

rmSync('dist', { recursive: true, force: true });
for (const file of files) {
    cpSync(file, `dist/${file}`, { recursive: true });
}
