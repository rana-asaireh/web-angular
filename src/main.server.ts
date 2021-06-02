/***************************************************************************************************
 * Load `$localize` onto the global scope - used if i18n tags appear in Angular templates.
 */
import '@angular/localize/init';

import { enableProdMode } from '@angular/core';

import { environment } from './environments/environment';

if (environment.production) {
	console.log('Enabling prod');
	enableProdMode();
	if (window) {
		window.console.log = () => {};
	} else {
		console.log = () => {};
	}
	console.log('Production enabled, this console.log wont appear');
}

export { AppServerModule } from './app/app.server.module';
export { renderModule, renderModuleFactory } from '@angular/platform-server';
