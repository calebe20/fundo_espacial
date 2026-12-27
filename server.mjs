import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';

const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
};

const appFiles = new Set(['index.html', 'styles.css', 'app.js']);
const previews = /^background-previews\/(?:preview-[a-z0-9-]+\.html|iframe-shell\.css|composition-pieces\.js)$/;
const agentFile = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?\.html$/;
const agentDirectory = new URL('./public/fundos-agentes/', import.meta.url);
const port = Number(process.env.FUNDOS_PORT || 4173);
const host = process.env.FUNDOS_HOST || '127.0.0.1';

const server = createServer(async (request, response) => {
  const path = request.url?.split('?')[0].slice(1) || 'index.html';
  const agentList = path === 'api/fundos-agentes';
  const agentName = path.startsWith('fundos-agentes/') && path.slice('fundos-agentes/'.length);
  const isAgentFile = agentName && agentFile.test(agentName);
  if (request.method !== 'GET' || (!appFiles.has(path) && !previews.test(path) && !agentList && !isAgentFile)) {
    response.writeHead(404).end();
    return;
  }

  try {
    if (agentList) {
      const entries = await readdir(agentDirectory, { withFileTypes: true });
      const files = entries.filter((entry) => entry.isFile() && agentFile.test(entry.name));
      response.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
      }).end(JSON.stringify(files.map(({ name }) => name).sort()));
      return;
    }
    const file = await readFile(new URL(`./public/${path}`, import.meta.url));
    response.writeHead(200, {
      'Content-Type': types[path.split('.').at(-1)],
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      ...(isAgentFile && { 'Content-Security-Policy': 'sandbox allow-scripts' }),
    }).end(file);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});

server.on('error', (error) => {
  console.error(`Falha ao iniciar o laboratório: ${error.message}`);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  const displayHost = host === '0.0.0.0' ? '127.0.0.1' : host;
  console.log(`Laboratório de Fundos disponível em http://${displayHost}:${server.address().port}`);
});
