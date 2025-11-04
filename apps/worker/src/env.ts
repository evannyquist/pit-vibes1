import 'dotenv/config';

export const ENV = {
  PORT: Number(process.env.PORT || 4000),
  RPC_URL: process.env.RPC_URL || '',
  WORKER_URL: process.env.WORKER_URL || 'http://localhost:4000',
  TRADING_PRIVATE_KEY: process.env.TRADING_PRIVATE_KEY || ''
};

if (!ENV.RPC_URL) console.warn('[env] RPC_URL is empty. Set it in your .env');