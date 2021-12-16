export const environment = {
	production: true,
	apiPath: (window as any)?.env?.apiUrl || 'https://XXXX.hyrdd.io/api/',
	recaptchaSiteKey: (window as any)?.env?.recaptchaSiteKey || '6LfvIXYcAAAAAMeWmzy5MajN9LK7sLBbbe6cZpM5',
	ipInfoKey: (window as any)?.env?.ipInfoKey || 'f4c2cd75d1c547',
	googleMapsApiKey: (window as any)?.env?.googleMapsApiKey || 'AIzaSyARNR0nd7PxryzgmXmivhpfWCFvnNBQWT0',
	googleMapsApiPath: (window as any)?.env?.googleMapsApiPath || 'https://www.google.com/maps/embed/v1/place',
};
