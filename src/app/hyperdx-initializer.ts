import { environment } from 'src/environments/environment';

declare const window: any;

let initialized = false;

export function hyperdxInitializer(): () => Promise<void> {
	return async () => {
		const apiKey = (environment as any).hyperdxApiKey;
		const endpoint = (environment as any).hyperdxEndpoint;

		if (!apiKey || !endpoint) {
			return;
		}

		// Load HyperDX SDK via CDN script tag
		await loadScript('https://www.unpkg.com/@hyperdx/browser@0.22.0/build/index.js');

		if (!window.HyperDX) {
			return;
		}

		const tenantName = window.location.hostname.split('.')[0] || 'unknown';

		try {
			window.HyperDX.init({
				apiKey,
				service: `web-${tenantName}`,
				url: endpoint,
				tracePropagationTargets: [/api/],
				advancedNetworkCapture: true,
				maskAllInputs: true,
				maskAllText: false,
			});

			window.HyperDX.setGlobalAttributes({
				'app.tenant': tenantName,
				'app.name': 'web',
				'app.url': window.location.origin,
			});

			initialized = true;
		} catch (e) {
			console.error('[HyperDX] Failed to initialize:', e);
		}
	};
}

export function identifyUser(email: string, name?: string): void {
	if (!initialized || !window.HyperDX) {
		return;
	}
	try {
		window.HyperDX.setGlobalAttributes({
			userEmail: email,
			userName: name || email,
		});
	} catch (e) {
		// silent fail
	}
}

function loadScript(src: string): Promise<void> {
	return new Promise(resolve => {
		if (document.querySelector(`script[src="${src}"]`)) {
			resolve();
			return;
		}
		const script = document.createElement('script');
		script.src = src;
		script.async = true;
		script.onload = () => resolve();
		script.onerror = () => resolve();
		document.head.appendChild(script);
	});
}
