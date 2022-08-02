import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class CreateTranslateLoader {
	constructor() {}
	static createTranslateLoader(http: HttpClient): TranslateHttpLoader {
		if (window.location.origin.includes('localhost')) {
			return new TranslateHttpLoader(http, window.location.origin + '/assets/i18n/', '.json');
		} else {
			return new TranslateHttpLoader(http, `${apiPaths.admin.dictionary.getAll}?lang=`, '');
		}
	}
}
