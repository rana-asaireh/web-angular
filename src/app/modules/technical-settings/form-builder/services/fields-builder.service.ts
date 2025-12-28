import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { JobSeekerDynamicField } from '@shared/models/job-seeker-dynamic-field.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { snakeCase } from '@shared/utilities/string';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class FieldsBuilderService {
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
	) {}

	refreshTranslationObservable = new BehaviorSubject<boolean>(false);
	refreshTranslationObservable$ = this.refreshTranslationObservable.asObservable();

	fieldTypes = {
		composite: 'composite',
		single: 'single',
	};
	/**
	 * get available job seekers inputs list
	 * @return Observable
	 */
	getAvailableInputsList(
		payload: {
			page?: number;
			limit?: number;
			query?: string;
			filter?: FilterStatusOptions;
			with_upload?: boolean;
			with_hidden?: boolean;
		} = {},
	): Observable<JobSeekerDynamicField> {
		return this.http
			.get(
				`${apiPaths.admin.fieldsBuilder.availableInputFieldsList}?page=${
					payload.page ? payload.page : 1
				}&limit=${payload.limit ? payload.limit : 10}&name=${
					payload.query ? decodeURIComponent(payload.query) : ''
				}&status=${payload.filter ? payload.filter : FilterStatusOptions.ACTIVE}`,
				{ params: { with_upload: payload.with_upload ?? true, with_hidden: !!payload.with_hidden } },
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * add new job seeker custom field
	 * @return Observable
	 */
	addCustomField(payload: FormGroup): Observable<DynamicInput> {
		return this.http
			.post(apiPaths.admin.fieldsBuilder.addCustomField, {
				...payload,
				lang: this.currentUserService.getCurrentLanguage(),
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * update single field
	 * @return Observable
	 */
	updateSingleField(payload: { formGroup: FormGroup; field: DynamicInput }): Observable<DynamicInput> {
		return this.http
			.put(apiPaths.admin.fieldsBuilder.updateField.replace('{id}', payload.field._id ? payload.field._id : ''), {
				...payload.formGroup,
				lang: this.currentUserService.getCurrentLanguage(),
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * add new job seeker composite field
	 * @return Observable
	 */
	addCompositeField(payload: { formGroup: FormGroup; list: DynamicInput[] }): Observable<DynamicInput> {
		return this.http
			.post(apiPaths.admin.fieldsBuilder.addCustomField, {
				key: snakeCase(payload.formGroup.value.compositeTitle)?.replace(/[^أ-يa-zA-Z0-9_]/g, ''),
				label: payload.formGroup.value.compositeTitle,
				flat_field: payload.formGroup.value.flat_field,
				type: this.fieldTypes.composite,
				allowed_effect: 'move',
				children: [...payload.list],
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * update job seeker composite field
	 * @return Observable
	 */
	updateCompositeField(payload: {
		formGroup: FormGroup;
		list: DynamicInput[];
		id: string | undefined;
	}): Observable<DynamicInput> {
		return this.http
			.put(apiPaths.admin.fieldsBuilder.updateField.replace('{id}', payload.id ? payload.id : ''), {
				key: payload.formGroup.value.compositeTitle,
				label: payload.formGroup.value.compositeTitle,
				flat_field: payload.formGroup.value.flat_field,
				type: this.fieldTypes.composite,
				children: [...payload.list],
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * remove job seeker custom field
	 * @return Observable
	 */
	getFieldDetails(id: string): Observable<DynamicInput> {
		return this.http.get(apiPaths.admin.fieldsBuilder.getFieldDetails.replace('{id}', id)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * remove job seeker custom field
	 * @return Observable
	 */
	deleteCustomField(field: DynamicInput): Observable<DynamicInput> {
		return this.http
			.delete(
				`${apiPaths.admin.fieldsBuilder.deleteCustomField.replace(
					'{id}',
					field._id ? field._id : '',
				)}?_restore=${!!field.deleted}`,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	refreshTranslations({ label }: { label: string }): void {
		this.translateService.reloadLang(this.translateService.currentLang).subscribe(res => {
			this.translateService.setTranslation(
				this.translateService.currentLang,
				{
					...res,
					[`fields_list.${label}`]: label,
				},
				true,
			);
			this.refreshTranslationObservable.next(true);
		});
	}
}
