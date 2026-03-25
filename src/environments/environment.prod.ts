export const environment = {
	production: true,
	apiPath: (window as any)?.env?.apiUrl || 'https://XXXX.hyrdd.io/api/',
	recaptchaSiteKey: (window as any)?.env?.recaptchaSiteKey || '6LfvIXYcAAAAAMeWmzy5MajN9LK7sLBbbe6cZpM5',
	cloudFlareRecaptchaSiteKey: (window as any)?.env?.cloudFlareRecaptchaSiteKey || '0x4AAAAAAAitm_NAAYvPHU1G',
	ADVANCED_AI_MATCHING_THRESHOLD: (window as any)?.env?.ADVANCED_AI_MATCHING_THRESHOLD || 70,
	googleMapsApiKey: (window as any)?.env?.googleMapsApiKey || 'AIzaSyARNR0nd7PxryzgmXmivhpfWCFvnNBQWT0',
	googleMapsApiPath: (window as any)?.env?.googleMapsApiPath || 'https://www.google.com/maps/embed/v1/place',
	onPrem: (window as any)?.env?.onPrem || false,
	googleTagManagerId: (window as any)?.env?.googleTagManagerId || 'GTM-PFGKJSV5',
	appearInSearchEngine: (window as any)?.env?.appearInSearchEngine || 'false',
	hyperdxApiKey: (window as any)?.env?.hyperdxApiKey || '',
	hyperdxEndpoint: (window as any)?.env?.hyperdxEndpoint || '',
};
