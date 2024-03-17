import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TranslateService } from '@ngx-translate/core';
import { Category } from '@shared/models/evaluation-forms.model';

@Injectable({
	providedIn: 'root',
})
export class CategoriesService {
	constructor(private http: HttpClient, private translateService: TranslateService) {}

	/**
	 * get list of checkbox schema from categories
	 * @return Observable
	 */
	getCategories(): Observable<any> {
		return this.http.get(apiPaths.categories.getAll).pipe(
			map((categories: any) => {
				return categories.map((item: any) => {
					return new Checkbox({
						key: item.name.replace(/ /g, ''),
						placeholder: item.name,
						label: item.translations
							? item.translations[this.translateService.currentLang.toUpperCase()].name
							: item.name,
						value: false,
						config: {
							hideTopLabel: true,
							isCard: true,
						},
					});
				});
			}),
		);
	}

	getPredefinedCategories(): Observable<Category[]> {
		return this.http.get<Category[]>(apiPaths.categories.getAll).pipe(
			map((categories: Category[]) => {
				return categories;
			}),
		);
	}

	/**
	 * get list of checkbox schema from categories
	 * @return Observable
	 */
	addNewCategory(categoriesList: any, categoryName: string): Observable<any> {
		categoriesList.push(
			new Checkbox({
				key: categoryName.replace(/ /g, ''),
				label: categoryName,
				value: true,
				config: {
					hideTopLabel: true,
					isCard: true,
				},
			}),
		);

		return of(categoriesList);
	}
}
