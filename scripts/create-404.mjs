// this is used in build command in pakage.json
import { copyFile } from 'node:fs/promises';
await copyFile('dist/index.html', 'dist/404.html');
