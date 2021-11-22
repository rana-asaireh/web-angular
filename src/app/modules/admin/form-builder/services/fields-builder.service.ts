import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { FormGroup } from '@angular/forms';
import { JobSeekerDynamicInput } from '@shared/models/job-seeker-dynamic-field.model';

@Injectable({
	providedIn: 'root',
})
export class FieldsBuilderService {
	constructor(private http: HttpClient, private inputBuilderService: InputBuilderService) {}

	/**
	 * get available job seekers inputs list
	 * @return Observable
	 */
	getAvailableInputsList(query: { page: number; limit: 500 } = { page: 1, limit: 500 }): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.fieldsBuilder.availableInputFieldsList}?page=${query.page}&limit=${query.limit}`)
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
	addCustomField(payload: FormGroup): Observable<any> {
		return this.http
			.post(apiPaths.admin.fieldsBuilder.addCustomField, this.inputBuilderService.formatPayLoad(payload))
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
	addCompositeField(payload: { formGroup: FormGroup; list: JobSeekerDynamicInput[] }): Observable<any> {
		return this.http
			.post(apiPaths.admin.fieldsBuilder.addCustomField, {
				key: payload.formGroup.value.compositeTitle,
				label: payload.formGroup.value.compositeTitle,
				type: 'composite',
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
		list: JobSeekerDynamicInput[];
		id: string | undefined;
	}): Observable<any> {
		return this.http
			.put(apiPaths.admin.fieldsBuilder.updateField.replace('{id}', payload.id ? payload.id : ''), {
				key: payload.formGroup.value.compositeTitle,
				label: payload.formGroup.value.compositeTitle,
				type: 'composite',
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
	 * remove job seeker custom field
	 * @return Observable
	 */
	getFieldDetails(id: string): Observable<JobSeekerDynamicInput> {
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
	removeCustomField(id: string): Observable<any> {
		return this.http.delete(apiPaths.admin.fieldsBuilder.removeCustomField.replace('{id}', id)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
