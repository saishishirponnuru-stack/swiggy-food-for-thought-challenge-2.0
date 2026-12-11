export { matchers } from './matchers.js';

export const nodes = [
	() => import('./nodes/0'),
	() => import('./nodes/1'),
	() => import('./nodes/2'),
	() => import('./nodes/3'),
	() => import('./nodes/4'),
	() => import('./nodes/5'),
	() => import('./nodes/6'),
	() => import('./nodes/7'),
	() => import('./nodes/8'),
	() => import('./nodes/9'),
	() => import('./nodes/10'),
	() => import('./nodes/11'),
	() => import('./nodes/12'),
	() => import('./nodes/13'),
	() => import('./nodes/14'),
	() => import('./nodes/15'),
	() => import('./nodes/16'),
	() => import('./nodes/17'),
	() => import('./nodes/18'),
	() => import('./nodes/19'),
	() => import('./nodes/20'),
	() => import('./nodes/21'),
	() => import('./nodes/22'),
	() => import('./nodes/23'),
	() => import('./nodes/24'),
	() => import('./nodes/25'),
	() => import('./nodes/26'),
	() => import('./nodes/27'),
	() => import('./nodes/28'),
	() => import('./nodes/29')
];

export const server_loads = [0];

export const dictionary = {
		"/": [~2],
		"/beyond-campus": [~3],
		"/campus": [4],
		"/campus/map": [5],
		"/cart": [~6],
		"/checkout": [~7],
		"/control": [~8],
		"/control/economics": [~9],
		"/demo": [~10],
		"/demo/start": [~11],
		"/display": [~12],
		"/explore": [~13],
		"/food/budget": [~14],
		"/food/drops": [~15],
		"/food/quickpick": [~16],
		"/kitchen": [~17],
		"/login": [~18],
		"/orders": [~19],
		"/orders/[id]": [~20],
		"/orders/[id]/pickup": [~21],
		"/partner/[section]": [~22],
		"/pickup-terminal": [~23],
		"/profile": [~24],
		"/rewards": [~25],
		"/together": [~26],
		"/together/[code]": [~27],
		"/twin": [~28],
		"/vendor/[slug]": [~29]
	};

export const hooks = {
	handleError: (({ kind, error }) => { if (kind === 'unknown') { console.error(error); } }),
	
	reroute: (() => {}),
	transport: {}
};

export const decoders = Object.fromEntries(Object.entries(hooks.transport).map(([k, v]) => [k, v.decode]));
export const encoders = Object.fromEntries(Object.entries(hooks.transport).map(([k, v]) => [k, v.encode]));

export const hash = false;

export const decode = (type, value) => decoders[type](value);

export const get_error_template = () => import('../shared/error-template.js').then(m => m.default);