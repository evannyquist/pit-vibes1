'use client';
import { useEffect, useState } from 'react';

type Position = { baseMint: string; net: number };
type Fill = { ts: number; side: 'buy'|'sell'; baseMint: string; quoteMint: string; size: number; price?: number; notes?: string };

export default function Home() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [positions, setPositions] = useState<Position[]>([]);
  const [fills, setFills] = useState<Fill[]>([]);

  const flatten = async () => {
    setBusy(true); setMsg('');
    const res = await fetch('/api/control', { method: 'POST', body: JSON.stringify({ cmd: 'FLATTEN' }) });
    const j = await res.json();
    setBusy(false);
    setMsg(j.ok ? 'Flatten command sent.' : 'Failed to send flatten.');
    // Refresh immediately
    void refresh();
  };

  const refresh = async () => {
    const [p, f] = await Promise.all([
      fetch('/api/positions').then(r => r.json()),
      fetch('/api/fills?limit=20').then(r => r.json())
    ]);
    if (p?.ok) setPositions(p.data); else setPositions([]);
    if (f?.ok) setFills(f.data); else setFills([]);
  };

  // Poll every 3s
  useEffect(() => {
    void refresh();
    const id = setInterval(refresh, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <main style={{ display:'grid', gap:16, padding:24 }}>
      <header style={{ display:'flex', alignItems:'center', gap:12 }}>
        <h1 style={{ fontSize:24, margin:0 }}>Pit Vibes</h1>
        <button onClick={flatten} disabled={busy} style={{ padding:'8px 12px', borderRadius:10 }}>
          {busy ? 'Flattening…' : 'Flatten'}
        </button>
        {msg && <div>{msg}</div>}
      </header>

      <section style={{ display:'grid', gap:8 }}>
        <h2 style={{ margin:0 }}>Positions</h2>
        <div style={{ border:'1px solid #e5e7eb', borderRadius:10, overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#f9fafb' }}>
                <th style={{ textAlign:'left', padding:8 }}>Base Mint</th>
                <th style={{ textAlign:'right', padding:8 }}>Net</th>
              </tr>
            </thead>
            <tbody>
              {positions.length === 0 && (
                <tr><td colSpan={2} style={{ padding:8, color:'#6b7280' }}>No positions</td></tr>
              )}
              {positions.map((p) => (
                <tr key={p.baseMint}>
                  <td style={{ padding:8, fontFamily:'ui-monospace, SFMono-Regular' }}>{p.baseMint}</td>
                  <td style={{ padding:8, textAlign:'right' }}>{p.net}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ display:'grid', gap:8 }}>
        <h2 style={{ margin:0 }}>Recent Fills</h2>
        <div style={{ border:'1px solid #e5e7eb', borderRadius:10, overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#f9fafb' }}>
                <th style={{ textAlign:'left', padding:8 }}>Time</th>
                <th style={{ textAlign:'left', padding:8 }}>Side</th>
                <th style={{ textAlign:'left', padding:8 }}>Base</th>
                <th style={{ textAlign:'right', padding:8 }}>Size</th>
                <th style={{ textAlign:'left', padding:8 }}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {fills.length === 0 && (
                <tr><td colSpan={5} style={{ padding:8, color:'#6b7280' }}>No fills yet</td></tr>
              )}
              {fills.map((f, i) => (
                <tr key={i}>
                  <td style={{ padding:8 }}>{new Date(f.ts).toLocaleTimeString()}</td>
                  <td style={{ padding:8, textTransform:'capitalize' }}>{f.side}</td>
                  <td style={{ padding:8, fontFamily:'ui-monospace, SFMono-Regular' }}>{f.baseMint}</td>
                  <td style={{ padding:8, textAlign:'right' }}>{f.size}</td>
                  <td style={{ padding:8 }}>{f.notes || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
