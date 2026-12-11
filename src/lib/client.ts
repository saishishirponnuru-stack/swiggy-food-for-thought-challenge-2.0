export class ActionError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function act(action: string, payload: Record<string, unknown>) {
  const r = await fetch('/api/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
  });
  const value = await r.json();
  if (!r.ok) throw new ActionError(value.message ?? 'Request failed.', r.status);
  return value;
}
