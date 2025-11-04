import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { cmd } = JSON.parse((req.body as string) || '{}');
    if (cmd !== 'FLATTEN') return res.status(400).json({ ok: false, error: 'unknown-cmd' });
    const workerUrl = process.env.WORKER_URL || 'http://localhost:4000';
    const r = await fetch(workerUrl + '/control', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cmd: 'FLATTEN', params: { maxSlippageBps: 100, deadlineMs: Date.now() + 15_000 } })
    });
    const j = await r.json();
    return res.status(200).json(j);
  } catch (e: any) {
    return res.status(500).json({ ok: false, error: e?.message || 'internal-error' });
  }
}