import { create_server } from './index.js';
const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	app_dir: "_app",
	app_path: "_app",
	assets: new Set(["brand/mark.svg","brand/wordmark.svg","fonts/manrope-latin-400-normal.woff2","fonts/manrope-latin-700-normal.woff2","fonts/manrope-latin-800-normal.woff2","fonts/manrope.css","fonts/OFL.txt","food/chai.svg","food/dosa.svg","food/hero.svg","food/idli.svg","food/lime.svg","food/meals.svg","food/pesarattu.svg","food/photos/aloo-bonda-card.webp","food/photos/aloo-bonda.webp","food/photos/andhra-veg-meals-card.webp","food/photos/andhra-veg-meals.webp","food/photos/bread-omelette-card.webp","food/photos/bread-omelette.webp","food/photos/buttermilk-card.webp","food/photos/buttermilk.webp","food/photos/chapati-curry-card.webp","food/photos/chapati-curry.webp","food/photos/chicken-fried-rice-card.webp","food/photos/chicken-fried-rice.webp","food/photos/chicken-roll-card.webp","food/photos/chicken-roll.webp","food/photos/chocolate-milkshake-card.webp","food/photos/chocolate-milkshake.webp","food/photos/cold-coffee-card.webp","food/photos/cold-coffee.webp","food/photos/curd-rice-card.webp","food/photos/curd-rice.webp","food/photos/egg-fried-rice-card.webp","food/photos/egg-fried-rice.webp","food/photos/egg-noodles-card.webp","food/photos/egg-noodles.webp","food/photos/egg-puff-card.webp","food/photos/egg-puff.webp","food/photos/filter-coffee-card.webp","food/photos/filter-coffee.webp","food/photos/fresh-lime-soda-card.webp","food/photos/fresh-lime-soda.webp","food/photos/fruit-bowl-card.webp","food/photos/fruit-bowl.webp","food/photos/ghee-dosa-card.webp","food/photos/ghee-dosa.webp","food/photos/ginger-chai-card.webp","food/photos/ginger-chai.webp","food/photos/grilled-veg-sandwich-card.webp","food/photos/grilled-veg-sandwich.webp","food/photos/gulab-jamun-card.webp","food/photos/gulab-jamun.webp","food/photos/idli-sambar-card.webp","food/photos/idli-sambar.webp","food/photos/lemon-rice-card.webp","food/photos/lemon-rice.webp","food/photos/mango-lassi-card.webp","food/photos/mango-lassi.webp","food/photos/masala-dosa-card.webp","food/photos/masala-dosa.webp","food/photos/medu-vada-card.webp","food/photos/medu-vada.webp","food/photos/mirchi-bajji-card.webp","food/photos/mirchi-bajji.webp","food/photos/onion-pesarattu-card.webp","food/photos/onion-pesarattu.webp","food/photos/onion-uttapam-card.webp","food/photos/onion-uttapam.webp","food/photos/orange-juice-card.webp","food/photos/orange-juice.webp","food/photos/paneer-roll-card.webp","food/photos/paneer-roll.webp","food/photos/plain-dosa-card.webp","food/photos/plain-dosa.webp","food/photos/poori-curry-card.webp","food/photos/poori-curry.webp","food/photos/punugulu-card.webp","food/photos/punugulu.webp","food/photos/rava-dosa-card.webp","food/photos/rava-dosa.webp","food/photos/rava-kesari-card.webp","food/photos/rava-kesari.webp","food/photos/rose-milk-card.webp","food/photos/rose-milk.webp","food/photos/sambar-rice-card.webp","food/photos/sambar-rice.webp","food/photos/samosa-pair-card.webp","food/photos/samosa-pair.webp","food/photos/tomato-rice-card.webp","food/photos/tomato-rice.webp","food/photos/upma-card.webp","food/photos/upma.webp","food/photos/veg-biryani-card.webp","food/photos/veg-biryani.webp","food/photos/veg-cutlet-card.webp","food/photos/veg-cutlet.webp","food/photos/veg-fried-rice-card.webp","food/photos/veg-fried-rice.webp","food/photos/veg-noodles-card.webp","food/photos/veg-noodles.webp","food/photos/veg-puff-card.webp","food/photos/veg-puff.webp","food/photos/veg-pulao-card.webp","food/photos/veg-pulao.webp","food/photos/ven-pongal-card.webp","food/photos/ven-pongal.webp","food/photos/watermelon-juice-card.webp","food/photos/watermelon-juice.webp","food/rice.svg","food/samosa.svg","icon-192.png","icon-512.png","icon.svg","templates/menu-import.csv","service-worker.js"]),
	mime_types: {".svg":"image/svg+xml",".woff2":"font/woff2",".css":"text/css",".txt":"text/plain",".webp":"image/webp",".png":"image/png",".csv":"text/csv"},
	client: {start:"_app/immutable/entry/start.92iRJad1.js",app:"_app/immutable/entry/app.CL7Kch4p.js",imports:["_app/immutable/entry/start.92iRJad1.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/CtzKREi-.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/entry/app.CL7Kch4p.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
	
	nodes: [
		__memo(() => import('./nodes/0.js')),
		__memo(() => import('./nodes/1.js')),
		__memo(() => import('./nodes/2.js')),
		__memo(() => import('./nodes/3.js')),
		__memo(() => import('./nodes/4.js')),
		__memo(() => import('./nodes/5.js')),
		__memo(() => import('./nodes/6.js')),
		__memo(() => import('./nodes/7.js')),
		__memo(() => import('./nodes/8.js')),
		__memo(() => import('./nodes/9.js')),
		__memo(() => import('./nodes/10.js')),
		__memo(() => import('./nodes/11.js')),
		__memo(() => import('./nodes/12.js')),
		__memo(() => import('./nodes/13.js')),
		__memo(() => import('./nodes/14.js')),
		__memo(() => import('./nodes/15.js')),
		__memo(() => import('./nodes/16.js')),
		__memo(() => import('./nodes/17.js')),
		__memo(() => import('./nodes/18.js')),
		__memo(() => import('./nodes/19.js')),
		__memo(() => import('./nodes/20.js')),
		__memo(() => import('./nodes/21.js')),
		__memo(() => import('./nodes/22.js')),
		__memo(() => import('./nodes/23.js')),
		__memo(() => import('./nodes/24.js')),
		__memo(() => import('./nodes/25.js')),
		__memo(() => import('./nodes/26.js')),
		__memo(() => import('./nodes/27.js')),
		__memo(() => import('./nodes/28.js')),
		__memo(() => import('./nodes/29.js'))
	],
	remotes: {
		
	},
	routes: [
		{
			id: "/",
			pattern: /^\/$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 2 },
			endpoint: null
		},
		{
			id: "/api/action",
			pattern: /^\/api\/action\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/action/_server.ts.js'))
		},
		{
			id: "/api/cart",
			pattern: /^\/api\/cart\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/cart/_server.ts.js'))
		},
		{
			id: "/api/clock",
			pattern: /^\/api\/clock\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/clock/_server.ts.js'))
		},
		{
			id: "/api/health",
			pattern: /^\/api\/health\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/health/_server.ts.js'))
		},
		{
			id: "/api/mcp-fixture",
			pattern: /^\/api\/mcp-fixture\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/mcp-fixture/_server.ts.js'))
		},
		{
			id: "/api/realtime",
			pattern: /^\/api\/realtime\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/realtime/_server.ts.js'))
		},
		{
			id: "/beyond-campus",
			pattern: /^\/beyond-campus\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 3 },
			endpoint: null
		},
		{
			id: "/campus",
			pattern: /^\/campus\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 4 },
			endpoint: null
		},
		{
			id: "/campus/map",
			pattern: /^\/campus\/map\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 5 },
			endpoint: null
		},
		{
			id: "/cart",
			pattern: /^\/cart\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 6 },
			endpoint: null
		},
		{
			id: "/checkout",
			pattern: /^\/checkout\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 7 },
			endpoint: null
		},
		{
			id: "/control",
			pattern: /^\/control\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 8 },
			endpoint: null
		},
		{
			id: "/control/economics",
			pattern: /^\/control\/economics\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 9 },
			endpoint: null
		},
		{
			id: "/demo",
			pattern: /^\/demo\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 10 },
			endpoint: null
		},
		{
			id: "/demo/start",
			pattern: /^\/demo\/start\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 11 },
			endpoint: null
		},
		{
			id: "/display",
			pattern: /^\/display\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 12 },
			endpoint: null
		},
		{
			id: "/explore",
			pattern: /^\/explore\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 13 },
			endpoint: null
		},
		{
			id: "/food/budget",
			pattern: /^\/food\/budget\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 14 },
			endpoint: null
		},
		{
			id: "/food/drops",
			pattern: /^\/food\/drops\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 15 },
			endpoint: null
		},
		{
			id: "/food/quickpick",
			pattern: /^\/food\/quickpick\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 16 },
			endpoint: null
		},
		{
			id: "/kitchen",
			pattern: /^\/kitchen\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 17 },
			endpoint: null
		},
		{
			id: "/login",
			pattern: /^\/login\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 18 },
			endpoint: null
		},
		{
			id: "/manifest.webmanifest",
			pattern: /^\/manifest\.webmanifest\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/manifest.webmanifest/_server.ts.js'))
		},
		{
			id: "/orders",
			pattern: /^\/orders\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 19 },
			endpoint: null
		},
		{
			id: "/orders/[id]",
			pattern: /^\/orders\/([^/]+?)\/?$/,
			params: [{"name":"id","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 20 },
			endpoint: null
		},
		{
			id: "/orders/[id]/pickup",
			pattern: /^\/orders\/([^/]+?)\/pickup\/?$/,
			params: [{"name":"id","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 21 },
			endpoint: null
		},
		{
			id: "/partner/[section]",
			pattern: /^\/partner\/([^/]+?)\/?$/,
			params: [{"name":"section","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 22 },
			endpoint: null
		},
		{
			id: "/pickup-terminal",
			pattern: /^\/pickup-terminal\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 23 },
			endpoint: null
		},
		{
			id: "/profile",
			pattern: /^\/profile\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 24 },
			endpoint: null
		},
		{
			id: "/rewards",
			pattern: /^\/rewards\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 25 },
			endpoint: null
		},
		{
			id: "/together",
			pattern: /^\/together\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 26 },
			endpoint: null
		},
		{
			id: "/together/[code]",
			pattern: /^\/together\/([^/]+?)\/?$/,
			params: [{"name":"code","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 27 },
			endpoint: null
		},
		{
			id: "/twin",
			pattern: /^\/twin\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 28 },
			endpoint: null
		},
		{
			id: "/vendor/[slug]",
			pattern: /^\/vendor\/([^/]+?)\/?$/,
			params: [{"name":"slug","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 29 },
			endpoint: null
		}
	],
	prerendered_routes: new Set([]),
	matchers: async () => {
		return {};
	},
	server_assets: {}
}
})();
export const server = create_server(manifest);