// src/lib/domain/invitations.ts
/** 64-bit legacy invitations remain valid; whitespace and copied private URLs normalize safely. */
function invitationCode(input) {
	let value = input.trim();
	if (/^https?:\/\//i.test(value)) try {
		const match = new URL(value).pathname.match(/^\/together\/([a-f0-9]{16})\/?$/i);
		if (!match) return null;
		value = match[1];
	} catch {
		return null;
	}
	value = value.replace(/\s/g, "").toUpperCase();
	return /^[A-F0-9]{16}$/.test(value) ? value : null;
}
export { invitationCode as t };

//# sourceMappingURL=invitations.js.map