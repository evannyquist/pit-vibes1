import express from 'express';
import type { Engine } from './engine';

export function makeControlServer(engine: Engine) {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => res.json({ ok: true }));

  // Control
  app.post('/control', async (req, res) => {
    const { cmd, params } = req.body || {};
    try {
      if (cmd === 'FLATTEN') {
        const out = await engine.flattenAll(params);
        return res.json({ ok: true, out });
      }
      return res.status(400).json({ ok: false, error: 'unknown-cmd' });
    } catch (e: any) {
      console.error('[control] error', e);
      return res.status(500).json({ ok: false, error: e?.message || 'internal-error' });
    }
  });

  // Query
  app.get('/query/positions', (_req, res) => {
    try {
      return res.json({ ok: true, data: engine.getPositions() });
    } catch (e: any) {
      return res.status(500).json({ ok: false, error: e?.message || 'internal-error' });
    }
  });

  app.get('/query/fills', (req, res) => {
    try {
      const limit = Number(req.query.limit || 50);
      return res.json({ ok: true, data: engine.getFills(limit) });
    } catch (e: any) {
      return res.status(500).json({ ok: false, error: e?.message || 'internal-error' });
    }
  });

  app.get('/query/intents', (_req, res) => {
    try {
      return res.json({ ok: true, data: engine.getLastIntents() });
    } catch (e: any) {
      return res.status(500).json({ ok: false, error: e?.message || 'internal-error' });
    }
  });

  return app;
}
