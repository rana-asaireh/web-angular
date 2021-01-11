import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

@Injectable({
	providedIn: 'root',
})
export class CreateTranslateLoader {
	constructor() {}
	static createTranslateLoader(http: HttpClient): TranslateHttpLoader {
		return new TranslateHttpLoader(http, './assets/i18n/', '.json');
	}
}
