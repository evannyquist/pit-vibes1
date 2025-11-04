import type { OrderIntent, Strategy } from '@shared/types';

export class TwapStrategy implements Strategy {
  id = 'twap';
  constructor(private config: { baseMint: string; quoteMint: string; totalSize: number; clips: number; maxSlippageBps: number; }) {}

  async onTick(): Promise<OrderIntent[]> {
    const clip = this.config.totalSize / this.config.clips;
    return [{
      side: 'buy',
      baseMint: this.config.baseMint,
      quoteMint: this.config.quoteMint,
      size: clip,
      maxSlippageBps: this.config.maxSlippageBps,
      deadlineMs: Date.now() + 15_000
    }];
  }
}