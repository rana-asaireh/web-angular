export const environment = {
	production: true,
	apiPath: (window as any)?.env?.apiUrl || 'https://XXXX.hyrdd.io/api/',
	recaptchaSiteKey: (window as any)?.env?.recaptchaSiteKey || '6LeohQscAAAAAFtUJoQULM3SsN8UXK8J_0uKh9ew',
	ipInfoKey: (window as any)?.env?.ipInfoKey || 'c58f7056415042',
	googleMapsApiKey: (window as any)?.env?.googleMapsApiKey || 'AIzaSyARNR0nd7PxryzgmXmivhpfWCFvnNBQWT0',
	googleMapsApiPath: (window as any)?.env?.googleMapsApiPath || 'https://www.google.com/maps/embed/v1/place',
};
