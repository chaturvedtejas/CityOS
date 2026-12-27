import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import { gemini } from './server/ai';
import { createApp } from './server/app';

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '127.0.0.1';
const key = process.env.GEMINI_API_KEY;
const app = createApp({ ask: key ? gemini(key) : null, dataFile: process.env.DATA_FILE || 'data/city.json' });

if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve('dist');
  app.use(express.static(dist));
  app.get('/{*page}', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
} else {
  const { createServer } = await import('vite');
  app.use((await createServer({ server: { middlewareMode: true }, appType: 'spa' })).middlewares);
}

app.listen(port, host, () => console.log(`CityOS is running: http://${host}:${port}${key ? '' : '  (no Gemini key: simple rules are used)'}`));
