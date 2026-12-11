// src/routes/api/health/+server.ts
async function GET({ locals }) {
	const { error } = await locals.supabase.from("campuses").select("id").limit(1);
	return Response.json({
		status: error ? "degraded" : "ok",
		database: !error,
		mode: "private-demo"
	}, { status: error ? 503 : 200 });
}
export { GET };

//# sourceMappingURL=_server.ts.js.map