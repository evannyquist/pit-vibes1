export type Route = { venue: 'JUP' | 'PHOENIX' | 'RAYDIUM'; path: string[] };
export type OrderIntent = {
  side: 'buy' | 'sell';
  baseMint: string; quoteMint: string;
  size: number; maxSlippageBps: number; deadlineMs: number;
};
export interface Strategy {
  id: string;
  onTick(ctx: { snapshot: unknown; positions: unknown[] }): Promise<OrderIntent[]>;
  onFill?(fill: unknown): void;
}