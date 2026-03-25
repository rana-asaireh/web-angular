import HyperDX from '@hyperdx/browser';
import { environment } from 'src/environments/environment';

let initialized = false;

export function hyperdxInitializer(): () => Promise<void> {
	return async () => {
		const apiKey = (environment as any).hyperdxApiKey;
		const endpoint = (environment as any).hyperdxEndpoint;

		if (!apiKey || !endpoint) {
			return;
		}

		const tenantName = window.location.hostname.split('.')[0] || 'unknown';

		try {
			HyperDX.init({
				apiKey,
				service: `web-${tenantName}`,
				url: endpoint,
				tracePropagationTargets: [/api/],
				advancedNetworkCapture: true,
				maskAllInputs: true,
				maskAllText: false,
			});

			HyperDX.setGlobalAttributes({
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
	if (!initialized) {
		return;
	}
	try {
		HyperDX.setGlobalAttributes({
			userEmail: email,
			userName: name || email,
		});
	} catch (e) {
		// silent fail
	}
}
