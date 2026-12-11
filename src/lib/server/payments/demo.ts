import { createHmac } from 'node:crypto';
import { DEMO_PAYMENT_SECRET } from '$app/env/private';
export function signDemoPayment(actor: string, order: string, outcome: string, tender = 'demo') {
  if (!DEMO_PAYMENT_SECRET || DEMO_PAYMENT_SECRET.length < 64)
    throw Error('Demo payment signing key is not configured. Run local setup.');
  return createHmac('sha256', DEMO_PAYMENT_SECRET)
    .update(`campus-demo-v1:${actor}:${order}:${outcome}:${tender}`)
    .digest('hex');
}
