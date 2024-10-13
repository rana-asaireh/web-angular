import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ExtraField, ExtraFieldValue, ExtraFieldsList } from '@shared/models/extra-field.model';
import { Observable, map } from 'rxjs';
import { ExtraFieldsServiceInterface } from './extra-fields-interface.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { TranslateService } from '@ngx-translate/core';
import { DEFAULT_DATE_FORMAT } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { NgbModal, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { hoursMinutesSeconds, yearMonthDay } from '@shared/utilities/dates';
import { ExtraFieldValuesModalComponent } from '../components/extra-field-values-modal/extra-field-values-modal.component';

@Injectable({
	providedIn: 'root',
})
export class ExtraFieldsService implements ExtraFieldsServiceInterface {
	extraFieldsParser = {
		[INPUT_BUILDER_TYPES.TEXT_INPUT]: (field: ExtraField) => {
			return field.value;
		},
		[INPUT_BUILDER_TYPES.FREE_TEXT]: (field: ExtraField) => {
			return field.value;
		},
		[INPUT_BUILDER_TYPES.PHONE]: (field: ExtraField) => {
			return field.value;
		},
		[INPUT_BUILDER_TYPES.DROPDOWN_LIST]: (field: ExtraField, language: string) =>
			this.parseDropdownValue(field, language),
		[INPUT_BUILDER_TYPES.DROPDOWN_VALUES]: (field: ExtraField, language: string) =>
			this.parseDropdownValue(field, language),
		[INPUT_BUILDER_TYPES.DATE]: (field: ExtraField) =>
			this.localizedDate.transform(field.value, DEFAULT_DATE_FORMAT) + '',
		[INPUT_BUILDER_TYPES.UPLOAD]: (field: ExtraField) =>
			`<a href='${apiPaths.files.getFile.replace(
				'{file_key}',
				field.value,
			)}' target='_blank'>${this.translateService.instant('others.view')}</a>`,
	};
	localizedDate = new LocalizedDatePipe(this.translateService);

	constructor(
		private http: HttpClient,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
	) {}

	getAll(params: { [key: string]: string | number }, group?: string): Observable<ExtraFieldsList> {
		return this.http.get<ExtraFieldsList>(apiPaths.admin.extraFields.list.replace('{group}', group ?? ''), {
			params,
		});
	}

	getInputs(group: string): Observable<DynamicInput[]> {
		const lang = (this.currentUserService.getCurrentLanguage() || LANGUAGE.EN)?.toUpperCase();
		return this.getAll({ limit: 1000 }, group).pipe(
			map(extraFieldsList => {
				return extraFieldsList.docs.map(extraField => {
					return {
						...extraField,
						label: extraField?.translations?.[lang]?.label || extraField?.label,
						key: extraField._id || '',
					};
				});
			}),
		);
	}

	create(field: ExtraField, group?: string): Observable<ExtraField> {
		return this.http.post<ExtraField>(apiPaths.admin.extraFields.create.replace('{group}', group || ''), field);
	}

	update(field: ExtraField, id: string, group?: string): Observable<ExtraField> {
		return this.http.put<ExtraField>(
			apiPaths.admin.extraFields.update.replace('{group}', group || '').replace('{id}', id),
			field,
		);
	}

	delete(id: string, restore: boolean, group?: string): Observable<ExtraField> {
		return this.http.delete<ExtraField>(
			apiPaths.admin.extraFields.delete.replace('{group}', group || '').replace('{id}', id),
			{
				params: { _restore: restore },
			},
		);
	}

	getValues(id: string, group: string, params?: { [key: string]: string }): Observable<ExtraFieldValue[]> {
		const langage = (this.currentUserService.getCurrentLanguage() || LANGUAGE.EN).toUpperCase();
		return this.http
			.get<ExtraFieldValue[]>(apiPaths.admin.extraFields.values.replace('{group}', group).replace('{id}', id), {
				params,
			})
			.pipe(
				map((data: ExtraFieldValue[]) => {
					data.forEach(value => {
						value.input.value = this.parseFieldValue(value.input, langage);
					});
					return data;
				}),
			);
	}

	getItem(id: string, group: string): Observable<ExtraField> {
		return this.http.get<ExtraField>(
			apiPaths.admin.extraFields.getItem.replace('{group}', group).replace('{id}', id),
		);
	}

	parseDropdownValue(field: ExtraField, language: string): string {
		return (Array.isArray(field.value) ? field.value : [field.value])
			.map(dropdown => dropdown.translations?.[language]?.job_seeker || dropdown?.job_seeker)
			.join(this.translateService.instant(','));
	}

	parseFieldValue(field: ExtraField, language: string): string {
		if (!field.value) {
			return this.translateService.instant('job_seeker.empty_section');
		}

		let value = this.extraFieldsParser[field.type]
			? this.extraFieldsParser[field.type](field, language)
			: field.value;

		if (field.comment) {
			value += ` -  ${field.comment}`;
		}

		return value;
	}

	parseValues(extraFieldValues?: ExtraFieldValue[]): void {
		if (!extraFieldValues?.length) {
			return;
		}
		const langage = (this.currentUserService.getCurrentLanguage() || LANGUAGE.EN).toUpperCase();
		extraFieldValues.forEach(value => {
			value.input.value = this.parseFieldValue(value.input, langage);
		});
	}

	openExtraFieldValuesModal(extraFieldValues: ExtraFieldValue[], title: string): void {
		const modalRef = this.modalService.open(ExtraFieldValuesModalComponent);
		modalRef.componentInstance.extraFieldValues = extraFieldValues;
		modalRef.componentInstance.title = title;
		modalRef.result.then(() => {}).catch(() => {});
	}

	formatPayloadToApi(
		formValue: { [key: string]: string | undefined | NgbTimeStruct },
		fields: DynamicInput[],
	): { [key: string]: string | undefined | NgbTimeStruct } {
		fields
			.filter(
				field => [INPUT_BUILDER_TYPES.DATE, INPUT_BUILDER_TYPES.TIME_PICKER].includes(field.type) && field._id,
			)
			.forEach(field => {
				const fieldId = field._id || '';
				if (field.type === INPUT_BUILDER_TYPES.DATE) {
					formValue[fieldId] = formValue[fieldId] ? yearMonthDay(formValue[fieldId]) : undefined;
				} else if (field.type === INPUT_BUILDER_TYPES.TIME_PICKER) {
					formValue[fieldId] = formValue[fieldId]
						? hoursMinutesSeconds(formValue[fieldId] as NgbTimeStruct)
						: undefined;
				}
			});
		return formValue;
	}
}
