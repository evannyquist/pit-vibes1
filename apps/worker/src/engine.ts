import type { OrderIntent } from '@pit/shared';
import { TwapStrategy } from '@pit/core';

export type FlattenParams = { maxSlippageBps: number; deadlineMs: number };

export type Fill = {
  ts: number;
  side: 'buy' | 'sell';
  baseMint: string;
  quoteMint: string;
  size: number;
  price?: number;    // unknown for now; we’re just logging
  notes?: string;
};

export type Position = {
  baseMint: string;
  net: number;       // + long, - short (units of base)
};

export class Engine {
  private running = false;
  private timer?: NodeJS.Timeout;

  // super-minimal in-memory “state”
  private fills: Fill[] = [];
  private positions = new Map<string, number>();  // key = baseMint, value = net
  private lastIntents: OrderIntent[] = [];

  // --- Strategy config for Day 1 ---
  private twap = new TwapStrategy({
    baseMint: 'So11111111111111111111111111111111111111112', // SOL (placeholder)
    quoteMint: 'USDC111111111111111111111111111111111111111', // pretend USDC (placeholder)
    totalSize: 10,     // buy 10 SOL total
    clips: 10,         // 10 clips
    maxSlippageBps: 100
  });

  start() {
    if (this.running) return;
    this.running = true;
    console.log('[engine] started (Day 1: TWAP intents only)');

    // Tick every 5 seconds: ask strategy for one clip and “log” it
    this.timer = setInterval(async () => {
      if (!this.running) return;
      try {
        const intents = await this.twap.onTick();
        this.lastIntents = intents;

        // For Day 1 we don't route/submit; we just log and synthesize a “fill”
        for (const i of intents) {
          // pretend we filled at “price unknown”; record a synthetic fill and update position
          const fill: Fill = {
            ts: Date.now(),
            side: i.side,
            baseMint: i.baseMint,
            quoteMint: i.quoteMint,
            size: i.size,
            notes: 'synthetic fill (Day 1)'
          };
          this.fills.unshift(fill);
          if (this.fills.length > 200) this.fills.length = 200;

          const sign = i.side === 'buy' ? 1 : -1;
          this.positions.set(i.baseMint, (this.positions.get(i.baseMint) || 0) + sign * i.size);

          console.log('[engine] TWAP intent (synthetic fill):', i);
        }
      } catch (e) {
        console.error('[engine] tick error', e);
      }
    }, 5000);
  }

  stop() {
    this.running = false;
    if (this.timer) clearInterval(this.timer);
    console.log('[engine] stopped');
  }

  // Called by the Flatten button — Day 1: just logs and resets positions
  async flattenAll(params: FlattenParams) {
    console.log('[engine] flattenAll', params);
    // Synthesize a “flatten” by zeroing positions and recording opposite fills
    for (const [baseMint, net] of [...this.positions.entries()]) {
      if (net === 0) continue;
      const side = net > 0 ? 'sell' : 'buy';
      const fill: Fill = {
        ts: Date.now(),
        side,
        baseMint,
        quoteMint: 'USDC111111111111111111111111111111111111111',
        size: Math.abs(net),
        notes: 'synthetic FLATTEN (Day 1)'
      };
      this.fills.unshift(fill);
      this.positions.set(baseMint, 0);
    }
    return { ok: true };
  }

  // ----- Query API for the UI -----
  getPositions(): Position[] {
    return [...this.positions.entries()].map(([baseMint, net]) => ({ baseMint, net }));
  }

  getFills(limit = 50): Fill[] {
    return this.fills.slice(0, limit);
  }

  getLastIntents(): OrderIntent[] {
    return this.lastIntents;
  }
}
