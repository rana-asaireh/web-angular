import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IModuleTranslationOptions, ModuleTranslateLoader } from '@larscom/ngx-translate-module-loader';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class CreateTranslateLoader {
	static createTranslateLoader(http: HttpClient): TranslateHttpLoader | ModuleTranslateLoader {
		return new TranslateHttpLoader(http, `${apiPaths.admin.dictionary.getAll}?lang=`, '');

		if (window.location.origin.includes('localhost')) {
			return moduleHttpLoaderFactory(http);
		} else {
			return new TranslateHttpLoader(http, `${apiPaths.admin.dictionary.getAll}?lang=`, '');
		}
	}
}

function moduleHttpLoaderFactory(http: HttpClient): any {
	const baseTranslateUrl = window.location.origin + '/assets/i18n';
	const pathTemplate = `{baseTranslateUrl}/{moduleName}/{language}`;
	const options: IModuleTranslationOptions = {
		version: Date.now(),
		translateError: (error: any, path: any) => {
			console.log('Ops! an error occurred: ', { error, path });
		},
		deepMerge: false,
		disableNamespace: true,
		modules: [
			{ baseTranslateUrl, moduleName: 'dashboard', pathTemplate },
			{ baseTranslateUrl, moduleName: 'login', pathTemplate },
			{ baseTranslateUrl, moduleName: 'signup', pathTemplate },
			{ baseTranslateUrl, moduleName: 'settings', pathTemplate },
			{ baseTranslateUrl, moduleName: 'field-list', pathTemplate },
			{ baseTranslateUrl, moduleName: 'others', pathTemplate },
			{ baseTranslateUrl, moduleName: 'job-seeker', pathTemplate },
			{ baseTranslateUrl, moduleName: 'forget-password', pathTemplate },
			{ baseTranslateUrl, moduleName: 'reset-password', pathTemplate },
			{ baseTranslateUrl, moduleName: 'reset-multi-factor-authentication', pathTemplate },
			{ baseTranslateUrl, moduleName: 'validation', pathTemplate },
			{ baseTranslateUrl, moduleName: 'interview', pathTemplate },
			{ baseTranslateUrl, moduleName: 'registration', pathTemplate },
			{ baseTranslateUrl, moduleName: 'page-not-found', pathTemplate },
			{ baseTranslateUrl, moduleName: 'man-power-plan', pathTemplate },
			{ baseTranslateUrl, moduleName: 'talent-acquisition', pathTemplate },
			{ baseTranslateUrl, moduleName: 'candidate-search', pathTemplate },
			{ baseTranslateUrl, moduleName: 'agency', pathTemplate },
			{ baseTranslateUrl, moduleName: 'home-page', pathTemplate },
			{ baseTranslateUrl, moduleName: 'technical-settings', pathTemplate },
			{ baseTranslateUrl, moduleName: 'internal-database', pathTemplate },
			{ baseTranslateUrl, moduleName: 'user-settings', pathTemplate },
			{ baseTranslateUrl, moduleName: 'landing-page', pathTemplate },
			{ baseTranslateUrl, moduleName: 'assessment-builder', pathTemplate },
			{ baseTranslateUrl, moduleName: 'audit-log', pathTemplate },
			{ baseTranslateUrl, moduleName: 'career-fair-events', pathTemplate },
			{ baseTranslateUrl, moduleName: 'multi-employer', pathTemplate },
			{ baseTranslateUrl, moduleName: 'inviews', pathTemplate },
			{ baseTranslateUrl, moduleName: 'delegation-transactions', pathTemplate },
			{ baseTranslateUrl, moduleName: 'privacy', pathTemplate },
			{ baseTranslateUrl, moduleName: 'terms-and-conditions', pathTemplate },
			{ baseTranslateUrl, moduleName: 'nouns', pathTemplate },
			{ baseTranslateUrl, moduleName: 'talent-hub', pathTemplate },
		],
	};
	return new ModuleTranslateLoader(http, options);
}
