import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { app, APP_ROOT, PORT } from './server/app.ts';

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const distHtml = path.resolve(APP_ROOT, 'dist', 'index.html');
    const rootHtml = path.resolve(APP_ROOT, 'index.html');
    const pickSingleHtml = () => {
      for (const candidate of [distHtml, rootHtml]) {
        if (fs.existsSync(candidate)) {
          const content = fs.readFileSync(candidate, 'utf8');
          if (!content.includes('/src/main.tsx')) {
            return candidate;
          }
        }
      }
      return null;
    };
    app.get(['/', '/index.html'], (_req, res, next) => {
      const target = pickSingleHtml();
      if (target) {
        res.sendFile(target);
        return;
      }
      next();
    });
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.use((_req, res) => {
      const target = pickSingleHtml();
      if (target) {
        res.sendFile(target);
        return;
      }
      res.sendFile(path.resolve(APP_ROOT, 'scripts', 'template.html'));
    });
  } else {
    const distDir = path.resolve(APP_ROOT, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`bilibili HLS Player server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
