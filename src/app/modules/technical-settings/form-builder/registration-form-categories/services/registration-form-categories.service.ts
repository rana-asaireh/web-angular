import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { LANGUAGE } from '@shared/constants/website-settings';
import {
	RegistrationFormCategory,
	RegistrationFormCategoryList,
} from '@shared/models/registration-form-category.model';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class RegistrationFormCategoriesService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	getList(params?: { [key: string]: string | number }): Observable<RegistrationFormCategoryList> {
		const lang = (this.currentUserService.getCurrentLanguage() || LANGUAGE.EN)?.toUpperCase();
		return this.http
			.get<RegistrationFormCategoryList>(apiPaths.admin.registrationForm.categories.list, { params })
			.pipe(
				map((data: RegistrationFormCategoryList) => {
					data.docs.forEach((category: RegistrationFormCategory) => {
						category.name = category.translations?.[lang]?.name || category.name;
					});
					return data;
				}),
			);
	}

	create(category: RegistrationFormCategory): Observable<RegistrationFormCategory> {
		return this.http.post<RegistrationFormCategory>(apiPaths.admin.registrationForm.categories.create, category);
	}

	update(id: string, category: RegistrationFormCategory): Observable<RegistrationFormCategory> {
		return this.http.put<RegistrationFormCategory>(
			apiPaths.admin.registrationForm.categories.update.replace('{id}', id),
			category,
		);
	}

	delete(id: string, _restore: boolean): Observable<RegistrationFormCategory> {
		return this.http.delete<RegistrationFormCategory>(
			apiPaths.admin.registrationForm.categories.delete.replace('{id}', id),
			{
				params: {
					_restore,
				},
			},
		);
	}

	mapFormValueToRegistrationFormCategory(
		formValue: { [key: string]: string },
		defaultLang: SystemLanguage,
	): RegistrationFormCategory {
		return {
			name: formValue[defaultLang.abbreviation.toUpperCase()],
			translations: Object.keys(formValue).reduce((translations, langAbbreviation: string) => {
				translations[langAbbreviation] = { name: formValue[langAbbreviation] };
				return translations;
			}, {}),
		};
	}
}
