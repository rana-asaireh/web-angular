import { initializeFaro, getWebInstrumentations } from '@grafana/faro-web-sdk';
import { TracingInstrumentation } from '@grafana/faro-web-tracing';
import { environment } from 'src/environments/environment';

export function faroInitializer(): () => Promise<void> {
	return async () => {
		if (!environment.faroCollectorUrl) {
			return;
		}

		// Derive tenant name from the current hostname (e.g. staging.hyrddsa.com -> staging)
		const tenantName = window.location.hostname.split('.')[0] || 'unknown';

		try {
			initializeFaro({
				url: environment.faroCollectorUrl,
				app: {
					name: 'master-web',
					version: '1.0.0',
					environment: environment.production ? 'production' : 'staging',
					namespace: tenantName,
				},
				instrumentations: [...getWebInstrumentations(), new TracingInstrumentation()],
			});
		} catch (e) {
			console.error('[Faro] Failed to initialize:', e);
		}
	};
}
