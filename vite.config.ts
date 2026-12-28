import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit(),
		{
			name: 'redirect-www',
			enforce: 'pre',
			configurePreviewServer(server) {
				server.middlewares.use((req, res, next) => {
					const { headers, url } = req as typeof req & { headers: { host?: string }; url?: string };
					if (headers.host?.split(':')[0].toLowerCase() !== 'www.guifarias.com.br') {
						return next();
					}

					const path = url?.startsWith('/') ? url : '/';
					res.writeHead(301, { Location: 'https://guifarias.com.br' + path });
					res.end();
				});
			}
		}
	],
	preview: {
		allowedHosts: [
			'guifarias-guifarias.dyn2sl.easypanel.host',
			'guifarias.com.br',
			'www.guifarias.com.br'
		]
	}
});
