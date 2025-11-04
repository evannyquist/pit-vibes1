import type { OrderIntent } from '@shared/types';

export type MarketSnapshot = { liquidityUsd?: number; ownerPct?: number };
export type GuardDecision = { ok: boolean; reason?: string };

export function basicGuard(i: OrderIntent, m: MarketSnapshot): GuardDecision {
  if (i.maxSlippageBps > 300) return { ok: false, reason: 'slippage-too-high' };
  if ((m.ownerPct ?? 0) > 0.5) return { ok: false, reason: 'concentrated-ownership' };
  if ((m.liquidityUsd ?? 0) < 50_000) return { ok: false, reason: 'thin-liquidity' };
  return { ok: true };
}