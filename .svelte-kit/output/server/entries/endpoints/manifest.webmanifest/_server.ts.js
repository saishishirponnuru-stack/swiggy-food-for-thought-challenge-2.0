import { r as NEUTRAL_IDENTITY } from "../../../chunks/private.js";
// src/routes/manifest.webmanifest/+server.ts
function GET() {
	return Response.json({
		name: NEUTRAL_IDENTITY ? "Campus Canteen · Private Concept" : "Swiggy Campus · Private Concept",
		short_name: "Campus",
		start_url: "/",
		display: "standalone",
		background_color: "#ffffff",
		theme_color: "#c83f00",
		icons: [{
			src: "/icon-192.png",
			sizes: "192x192",
			type: "image/png",
			purpose: "any"
		}, {
			src: "/icon-512.png",
			sizes: "512x512",
			type: "image/png",
			purpose: "any"
		}]
	}, { headers: { "Content-Type": "application/manifest+json" } });
}
export { GET };

//# sourceMappingURL=_server.ts.js.map