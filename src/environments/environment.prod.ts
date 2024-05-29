export const environment = {
	production: true,
	apiPath: (window as any)?.env?.apiUrl || 'https://XXXX.hyrdd.io/api/',
	recaptchaSiteKey: (window as any)?.env?.recaptchaSiteKey || '6LfvIXYcAAAAAMeWmzy5MajN9LK7sLBbbe6cZpM5',
	googleMapsApiKey: (window as any)?.env?.googleMapsApiKey || 'AIzaSyARNR0nd7PxryzgmXmivhpfWCFvnNBQWT0',
	googleMapsApiPath: (window as any)?.env?.googleMapsApiPath || 'https://www.google.com/maps/embed/v1/place',
	onPrem: (window as any)?.env?.onPrem || false,
	googleTagId: (window as any)?.env?.googleTagId || 'GTM-PFGKJSV5',
	// googleAnalyticsId: (window as any)?.env?.googleAnalyticsId || 'G-QXCPFZWZ00',
};
