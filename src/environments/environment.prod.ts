export const environment = {
	production: true,
	apiPath: (window as any)?.env?.apiUrl || 'https://XXXX.hyrdd.io/api/',
	recaptchaSiteKey: '6LeohQscAAAAAFtUJoQULM3SsN8UXK8J_0uKh9ew',
	ipInfoKey: (window as any)?.env?.ipInfoKey || 'f4c2cd75d1c547',
	googleMapsApiKey: '',
	googleMapsApiPath: 'https://www.google.com/maps/embed/v1/place',
};
