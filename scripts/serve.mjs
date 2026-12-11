// Local-only production preview. No interface or firewall exposure is enabled.
process.env.HOST = '127.0.0.1';
process.env.PORT = process.env.PORT ?? '5173';
if (!/^\d+$/.test(process.env.PORT)) throw Error('Invalid local port.');
process.env.ORIGIN = `http://127.0.0.1:${process.env.PORT}`;
await import('../build/index.js');
