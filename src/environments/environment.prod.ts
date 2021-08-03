export const environment = {
	production: true,
	apiPath: (window as any)?.env?.apiUrl || 'https://XXXX.hyrdd.io/api/',
	googleMapsApiKey: '',
	googleMapsApiPath: 'https://www.google.com/maps/embed/v1/place',
};
