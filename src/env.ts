import { defineEnvVars } from '@sveltejs/kit/env';
export const variables = defineEnvVars({
  DEMO_MODE: { schema: (v) => v ?? 'false' },
  SUPABASE_URL: { schema: (v) => v ?? 'http://127.0.0.1:56321' },
  SUPABASE_ANON_KEY: { schema: (v) => v ?? '' },
  DEMO_PAYMENT_SECRET: { schema: (v) => v ?? '' },
  NEUTRAL_IDENTITY: { schema: (v) => v === 'true' },
});
