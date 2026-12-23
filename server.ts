import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { app, APP_ROOT, PORT } from './server/app.ts';

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const singleHtml = path.resolve(APP_ROOT, 'index.html');
    app.get(['/', '/index.html'], (_req, res) => {
      res.sendFile(singleHtml);
    });
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.use((_req, res) => {
      res.sendFile(singleHtml);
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
