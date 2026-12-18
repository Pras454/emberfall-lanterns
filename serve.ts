// Tiny static server for local play: node serve.ts -> http://localhost:8080
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  const file = join(root, path === '/' ? 'index.html' : path);
  try { res.end(await readFile(file)); res.setHeader('content-type', types[extname(file)] || 'text/plain'); }
  catch { res.statusCode = 404; res.end('not found'); }
}).listen(8080, () => console.log('Emberfall Lanterns at http://localhost:8080'));
