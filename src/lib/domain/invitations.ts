/** 64-bit legacy invitations remain valid; whitespace and copied private URLs normalize safely. */
export function invitationCode(input: string): string | null {
  let value = input.trim();
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      const match = url.pathname.match(/^\/together\/([a-f0-9]{16})\/?$/i);
      if (!match) return null;
      value = match[1];
    } catch {
      return null;
    }
  }
  value = value.replace(/\s/g, '').toUpperCase();
  return /^[A-F0-9]{16}$/.test(value) ? value : null;
}
