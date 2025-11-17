// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
	production: false,
	apiPath: 'http://localhost:8001/api',
	recaptchaSiteKey: '6LeezcAqAAAAAOInG7UIVaqpbQgyu27mZN5LZdgh',
	cloudFlareRecaptchaSiteKey: '0x4AAAAAAAitm_NAAYvPHU1G',
	googleTagManagerId: 'GTM-PFGKJSV5',
	googleMapsApiKey: 'AIzaSyARNR0nd7PxryzgmXmivhpfWCFvnNBQWT0',
	googleMapsApiPath: 'https://www.google.com/maps/embed/v1/place',
	ADVANCED_AI_MATCHING_THRESHOLD: 70,
	appearInSearchEngine: 'false',
};
// uat 6LfxU9wqAAAAAFdIrNjK_VI2eMUd0Ye7s6fG58No
// staging 6LeezcAqAAAAAOInG7UIVaqpbQgyu27mZN5LZdgh
// https://uat.hyrddsa.com/api
// https://staging.hyrddsa.com/api
// https://multiemployer-staging.hyrddsa.com/api

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
import 'zone.js/plugins/zone-error'; // Included with Angular CLI.
