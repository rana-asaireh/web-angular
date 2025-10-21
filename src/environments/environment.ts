// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
	production: false,
	apiPath: 'https://staging.hyrddsa.com/api',
	recaptchaSiteKey: '6LeezcAqAAAAAOInG7UIVaqpbQgyu27mZN5LZdgh',
	cloudFlareRecaptchaSiteKey: '0x4AAAAAAAitm_NAAYvPHU1G',
	googleTagManagerId: 'GTM-PFGKJSV5',
	nextJsApiPath: 'http://localhost/next-api',
	googleMapsApiKey: 'AIzaSyARNR0nd7PxryzgmXmivhpfWCFvnNBQWT0',
	googleMapsApiPath: 'https://www.google.com/maps/embed/v1/place',
	ADVANCED_AI_MATCHING_THRESHOLD: 70,
	appearInSearchEngine: 'false',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
import 'zone.js/plugins/zone-error'; // Included with Angular CLI.
