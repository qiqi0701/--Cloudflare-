import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const dist = join(root, 'dist');
const client = join(dist, 'client');
const server = join(dist, 'server');

await rm(dist, { recursive: true, force: true });
await mkdir(client, { recursive: true });
await mkdir(server, { recursive: true });

for (const file of ['index.html', 'styles.css', 'app.js']) {
  await cp(join(root, file), join(client, file));
}
await cp(join(root, 'assets'), join(client, 'assets'), { recursive: true });

const worker = `const INDEX_PATH = '/index.html';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const assets = env?.ASSETS;

    if (!assets?.fetch) {
      return new Response('Site assets are unavailable.', { status: 503 });
    }

    const response = await assets.fetch(request);
    if (response.status !== 404 || !request.headers.get('accept')?.includes('text/html')) {
      return response;
    }

    const indexUrl = new URL(INDEX_PATH, url.origin);
    return assets.fetch(new Request(indexUrl, request));
  }
};
`;

await writeFile(join(server, 'index.js'), worker);

const html = await readFile(join(client, 'index.html'), 'utf8');
if (!html.includes('企鹅咖啡') || !html.includes('styles.css')) {
  throw new Error('Built homepage validation failed.');
}

console.log('Built penguin coffee site.');
