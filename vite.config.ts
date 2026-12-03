import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function localReceptionJsonWriter(): Plugin {
  return {
    name: 'local-reception-json-writer',
    configureServer(server) {
      server.middlewares.use('/__local/save-reception-json', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            const targetPath = path.resolve(process.cwd(), 'public', 'reception-data.json');
            fs.writeFileSync(targetPath, JSON.stringify(parsed, null, 2), 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, path: targetPath }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: false,
                error: err instanceof Error ? err.message : 'Invalid JSON payload',
              }),
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localReceptionJsonWriter()],
});
