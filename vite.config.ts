import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function loadDevVars(rootDir: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (typeof v === 'string') env[k] = v;
  }
  const devVarsPath = path.join(rootDir, '.dev.vars');
  if (fs.existsSync(devVarsPath)) {
    const content = fs.readFileSync(devVarsPath, 'utf-8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      const val = line.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key) env[key] = val;
    }
  }
  return env;
}

function readNodeBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function cloudflarePagesApiPlugin(): Plugin {
  const attachMiddleware = (
    middlewares: { use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void },
    loadHandler: () => Promise<Record<string, unknown>>,
    rootDir: string,
  ) => {
    middlewares.use(async (req, res, next) => {
      if (!req.url || !req.url.startsWith('/api/analyze')) {
        next();
        return;
      }
      try {
        const mod = await loadHandler();
        const method = (req.method || 'GET').toUpperCase();
        const handler =
          method === 'OPTIONS'
            ? (mod.onRequestOptions as ((ctx: unknown) => Promise<Response>) | undefined)
            : method === 'POST'
              ? (mod.onRequestPost as ((ctx: unknown) => Promise<Response>) | undefined)
              : undefined;

        if (!handler) {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error_code: 'METHOD_NOT_ALLOWED', message: 'Use POST /api/analyze' }));
          return;
        }

        const host = req.headers.host || 'localhost:5173';
        const url = `http://${host}${req.url}`;
        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) {
          if (Array.isArray(v)) headers.set(k, v.join(', '));
          else if (typeof v === 'string') headers.set(k, v);
        }

        const bodyBuf = method === 'POST' || method === 'PUT' ? await readNodeBody(req) : undefined;
        const fetchReq = new Request(url, {
          method,
          headers,
          body: bodyBuf && bodyBuf.length > 0 ? new Uint8Array(bodyBuf) : undefined,
        });

        const env = loadDevVars(rootDir);
        const cfRes = await handler({ request: fetchReq, env });

        res.statusCode = cfRes.status;
        cfRes.headers.forEach((value, key) => {
          res.setHeader(key, value);
        });
        const arrayBuf = await cfRes.arrayBuffer();
        res.end(Buffer.from(arrayBuf));
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error_code: 'INTERNAL_ERROR',
            message: err instanceof Error ? err.message : 'Local API middleware failed',
          }),
        );
      }
    });
  };

  return {
    name: 'cloudflare-pages-functions-local',
    configureServer(server) {
      attachMiddleware(
        server.middlewares,
        () => server.ssrLoadModule('/functions/api/analyze.ts'),
        server.config.root,
      );
    },
    configurePreviewServer(server) {
      attachMiddleware(
        server.middlewares,
        () => import('./functions/api/analyze.js').catch(() => import('./functions/api/analyze.ts')),
        server.config.root,
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), cloudflarePagesApiPlugin()],
});
