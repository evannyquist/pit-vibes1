import type { OrderIntent, Route } from '@shared/types';

export interface Executor {
  route(i: OrderIntent): Promise<Route>;
  simulate(i: OrderIntent, r: Route): Promise<{ ok: boolean; expectedOut?: number }>;
  submit(i: OrderIntent, r: Route): Promise<{ sig: string; confirmed: boolean }>;
}