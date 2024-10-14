import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import {
	RegistrationForm,
	RegistrationFormSection,
	RegistrationFormStep,
} from '@shared/models/registration-form.model';
import { filter, map } from 'rxjs/operators';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { COMPOSITE } from '@shared/constants/general';
import { yearMonthDay } from '@shared/utilities/dates';
import { QueueCvPopulatingMessageContent } from '@shared/models/socket.model';
import { ApiResponse } from '@shared/models/api-response';

@Injectable({
	providedIn: 'root',
})
export class RegistrationFormService {
	populatingCVMessageContentQueueSubject$ = new BehaviorSubject<{ [key in string]: QueueCvPopulatingMessageContent }>(
		{},
	);

	constructor(private http: HttpClient) {}

	setPopulatingCVMessageContentQueue({
		populatingCVMessageContent,
	}: {
		populatingCVMessageContent: QueueCvPopulatingMessageContent;
	}): void {
		this.populatingCVMessageContentQueueSubject$.next({
			...this.populatingCVMessageContentQueueSubject$.getValue(),
			[populatingCVMessageContent.cv_trace_id]: populatingCVMessageContent,
		});
	}

	getPopulatingCVMessageContentQueueSubjectByCvTraceId({
		cvTraceId,
	}: {
		cvTraceId: string;
	}): Observable<QueueCvPopulatingMessageContent> {
		return this.populatingCVMessageContentQueueSubject$.pipe(
			filter(populatingCVMessageContentQueue => !!populatingCVMessageContentQueue[cvTraceId]),
			map(populatingCVMessageContentQueue => populatingCVMessageContentQueue[cvTraceId]),
		);
	}

	getRegistrationFormList(params?: { [key: string]: string }): Observable<RegistrationForm[]> {
		return this.http.get<RegistrationForm[]>(`${apiPaths.jobSeeker.getRegistrationFormsList}?selected=true`, {
			params,
		});
	}

	activateRegistrationForm(registrationFormId: string): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.activateRegistrationForm, {
			registration_form: registrationFormId,
		});
	}

	/**
	 * get the selected registration form
	 * @return Observable
	 */
	getRegistrationFormStep(activeStep: number): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.registrationForm.getStepData}/${activeStep}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getRegistrationFormSteps(): Observable<RegistrationFormStep[]> {
		return this.http.get<RegistrationFormStep[]>(`${apiPaths.jobSeeker.registrationForm.getStepsList}`);
	}

	/**
	 * get job seeker profile data
	 * @return Observable
	 */
	getRegistrationFormData(): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.profile}`).pipe(
			map((data: any) => {
				return {
					...data,
					...data.custom_fields,
				};
			}),
		);
	}

	/**
	 * Submit registration form step
	 * @return Observable
	 */
	submitRegistrationFormStep(payload: any): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.submitProfileStepData, payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	formatRegistraionFormData(formValues: RegistrationFormStep): RegistrationFormStep {
		// format all dates to strings and dropdown list in multiple case
		formValues.sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: any) => {
				if (
					field.type === INPUT_BUILDER_TYPES.DATE ||
					field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
					field.type === COMPOSITE
				) {
					if (field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && Array.isArray(field[field.key])) {
						field[field.key].forEach((option: any, index: number) => {
							field[field.key][index] = option.label ? option.label : option;
						});
					} else if (Array.isArray(field[field.key])) {
						field[field.key].forEach((subField: any) => {
							if (subField) {
								Object.keys(subField).forEach((subFieldKey: string) => {
									if (subField[subFieldKey].type === INPUT_BUILDER_TYPES.DATE) {
										subField[subFieldKey][subFieldKey] = yearMonthDay(
											subField[subFieldKey][subFieldKey],
										);
									} else if (
										subField[subFieldKey].type === INPUT_BUILDER_TYPES.DROPDOWN_LIST &&
										Array.isArray(subField[subFieldKey][subFieldKey])
									) {
										subField[subFieldKey][subFieldKey]?.forEach((option: any, index: number) => {
											subField[subFieldKey][subFieldKey][index] = option.label
												? option.label
												: option;
										});
									}
								});
							}
						});
					} else {
						Object.keys(field).forEach((fieldKey: string) => {
							field[fieldKey] = yearMonthDay(field[fieldKey]);
						});
					}
				}
			});
		});
		return formValues;
	}

	submitPopulateCv({ fileKey }: { fileKey: string }): Observable<ApiResponse> {
		return this.http.post<ApiResponse>(apiPaths.jobSeeker.populateCv, {
			cv_trace_id: fileKey,
			file_key: fileKey,
		});
	}

	cancelPopulatingCv({ cvTraceId }: { cvTraceId: string }): Observable<ApiResponse> {
		return this.http.delete<ApiResponse>(apiPaths.jobSeeker.cancelPopulatingCv, {
			body: {
				cv_trace_id: cvTraceId,
			},
		});
	}
}
