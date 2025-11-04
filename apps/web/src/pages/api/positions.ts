import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(_req: NextApiRequest, res: NextApiResponse) {
  try {
    const workerUrl = process.env.WORKER_URL || 'http://localhost:4000';
    const r = await fetch(workerUrl + '/query/positions');
    const j = await r.json();
    return res.status(200).json(j);
  } catch (e: any) {
    return res.status(500).json({ ok: false, error: e?.message || 'internal-error' });
  }
}
