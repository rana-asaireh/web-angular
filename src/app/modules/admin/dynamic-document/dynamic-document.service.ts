import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { City } from '@shared/models/countries-and-cities.model';
import { Item } from '@shared/models/dropdown-values.model';
import { DynamicDocument, DynamicDocumentsList, DynamicDocumentVariable } from '@shared/models/dynamic-document.model';
import { Education } from '@shared/models/education.model';
import { Stage } from '@shared/models/stages.model';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { combineLatest, Observable, Subscriber } from 'rxjs';
import { ListService } from '../dropdown-values/list/list.service';
import { VisaManagementService } from '../visa-management/service/visa-management.service';
import {
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	INPUT_BUILDER_TYPES,
	VISA_MANAGEMENT,
} from '@shared/constants/inputs';
import { ThemeService } from '../settings/theme/theme.service';
import { Theme } from '@shared/models/theme.model';
import { EmergencyContentDetail } from '@shared/models/emergency-content-detail.model';
import { SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES, ALL_HEADERS_TRANSLATIONS } from '@shared/constants/general';

@Injectable({
	providedIn: 'root',
})
export class DynamicDocumentService {
	constructor(
		private http: HttpClient,
		private listService: ListService,
		private visaManagementService: VisaManagementService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private themeService: ThemeService,
	) {}

	getAll(params: any = {}): Observable<DynamicDocumentsList> {
		return this.http.get(apiPaths.admin.dynamicDocuments.getAll, {
			params: {
				...params,
				limit: params?.limit?.toString() || '1000',
			},
		}) as Observable<DynamicDocumentsList>;
	}

	getById(id: string): Observable<DynamicDocument> {
		return this.http.get(
			apiPaths.admin.dynamicDocuments.getById.replace('{id}', id),
		) as Observable<DynamicDocument>;
	}

	deleteDocument(id: string, restore: boolean): Observable<DynamicDocument> {
		return this.http.delete(
			apiPaths.admin.dynamicDocuments.delete.replace('{id}', id) + '?_restore=' + restore,
		) as Observable<DynamicDocument>;
	}

	createDocument(data: DynamicDocument): Observable<DynamicDocument> {
		return this.http.post(apiPaths.admin.dynamicDocuments.create, data) as Observable<DynamicDocument>;
	}

	updateDocument(id: string, data: DynamicDocument): Observable<DynamicDocument> {
		return this.http.put(
			apiPaths.admin.dynamicDocuments.update.replace('{id}', id),
			data,
		) as Observable<DynamicDocument>;
	}

	getVariables(): Observable<DynamicDocumentVariable[]> {
		return this.http.get(apiPaths.admin.dynamicDocuments.getVariables) as Observable<DynamicDocumentVariable[]>;
	}

	prepareDynamicDocumentContent(
		id: string,
		application: Applicant,
		currentAnswer: any,
		currentStage?: Stage,
		hospitalId?: string,
	): Observable<DynamicDocument> {
		return new Observable(subscribe => {
			const dataLoader = [this.getById(id), this.themeService.themeObservable$];
			if (hospitalId) {
				dataLoader.push(
					this.listService.getItem(
						apiPaths.admin.dropdownValues.hospital,
						hospitalId,
						DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
						true,
					),
				);
			}

			combineLatest(dataLoader).subscribe(
				([data, theme, hospital]) => {
					theme = theme as Theme;
					const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
					const comma = this.translateService.instant('others.comma_v4');
					if (data) {
						const documentContent = data.content;
						const {
							education_information,
							work_experiences,
							custom_fields,
							facebook_url,
							twitter_url,
							linkedin_url,
							skype_id,
							profile_picture,
							full_name,
							nationality,
							national_id,
							current_city_of_residence,
							current_country_of_residence,
							mobile_number,
							email,
							gender,
							date_of_birth,
							marital_status,
							visa_status,
						} = application.jobseeker || {};
						const { emergency_content_details = [], relative_working_in_ksu_details = [] } =
							custom_fields || {};
						const {
							extra_details: { job_city = [] } = {},
							basic_details: { title: job_post_title = '' } = {},
						} = application?.job_post || {};
						const headers = this.getHeadersByLang(lang as 'EN' | 'AR');

						let educationInformationTable = '<table><tbody>';
						education_information.forEach((educationLevel: Education) => {
							educationInformationTable += `<tr><td>${
								educationLevel.educational_qualification?.job_seeker || ''
							}</td><td>${educationLevel.field_of_study?.job_seeker || ''}</td></tr>`;
						});
						educationInformationTable += '</tbody></table>';

						let workExperiencesTable = '<table><tbody>';
						work_experiences.forEach(workExperience => {
							workExperiencesTable += `<tr><td>${workExperience.company}</td><td>${workExperience.job}</td></tr>`;
						});
						workExperiencesTable += '</tbody></table>';

						let emergencyContentDetailsTable = '<table><tbody>';
						emergency_content_details.forEach((emergencyContentDetail: EmergencyContentDetail) => {
							emergencyContentDetailsTable += `<tr>
							<td>${emergencyContentDetail?._emergencyname_text_input || ''}</td>
							<td>${emergencyContentDetail?._emergencyrelative_dropdown_list?.translations?.[lang]?.job_seeker || ''}</td>
							<td>${emergencyContentDetail?._emergencyphone_number_phone || ''}</td>
							</tr>`;
						});
						emergencyContentDetailsTable += '</tbody></table>';

						let summaryOfQualificationTable = `
							<table style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.TABLE}">
								<thead>
									<tr style="border: 1px solid #000;">
										${headers
											.map(
												header =>
													`<th style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.BORDER}; text-align: center;">${header}</th>`,
											)
											.join('')}
									</tr>
								</thead>
								<tbody>`;

						education_information.forEach((education: any) => {
							const {
								educational_qualification,
								start_date,
								end_date,
								university_or_school,
								grade,
								city,
								country,
							} = education;
							const degree = educational_qualification?.translations?.[lang]?.job_seeker || '';
							const totalYearsOfStudy =
								start_date && end_date
									? generateDateObject(end_date).year - generateDateObject(start_date).year
									: '';
							const graduationDate = end_date ? yearMonthDay(generateDateObject(end_date)) : '';
							const university = university_or_school?.translations?.[lang]?.job_seeker || '';
							const gpa = grade || '';
							const cityCountry = `${city?.translations?.[lang]?.job_seeker || ''} / ${
								country?.translations?.[lang]?.job_seeker || ''
							}`;

							summaryOfQualificationTable += `
									<tr style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.BORDER}">
										<td class="degree" style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.BORDER}">${degree}</td>
										<td class="total-years" style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.BORDER}">${totalYearsOfStudy}</td>
										<td class="graduation-date" style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.BORDER}">${graduationDate}</td>
										<td class="university" style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.BORDER}">${university}</td>
										<td class="gpa" style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.BORDER}">${gpa}</td>
										<td class="city-country" style="${SUMMARY_OF_QUALIFICATIONS_TABLE_STYLES.BORDER}">${cityCountry}</td>
									</tr>`;
						});

						summaryOfQualificationTable += '</tbody></table>';

						let socialMediaTable = '<table><tbody>';
						if (facebook_url) {
							socialMediaTable += `<tr><td>${this.translateService.instant(
								'job_seeker.facebook_url',
							)}</td><td dir="ltr">${facebook_url}</td></tr>`;
						}

						if (twitter_url) {
							socialMediaTable += `<tr><td>${this.translateService.instant(
								'job_seeker.twitter_url',
							)}</td><td dir="ltr">${twitter_url}</td></tr>`;
						}

						if (linkedin_url) {
							socialMediaTable += `<tr><td>${this.translateService.instant(
								'job_seeker.linkedin_url',
							)}</td><td dir="ltr">${linkedin_url}</td></tr>`;
						}

						if (skype_id) {
							socialMediaTable += `<tr><td>${this.translateService.instant(
								'job_seeker.skype',
							)}</td><td dir="ltr">${skype_id}</td></tr>`;
						}

						socialMediaTable += '</tbody></table>';
						let logoFullPath = '';
						if (theme?.logo) {
							logoFullPath = apiPaths.files.getFile.replace(
								'{file_key}',
								theme?.logo?.translations?.[lang] || theme?.logo?.logo,
							);
						}

						const variablesToReplace = [
							{ name: '${Job_Title}', value: job_post_title || '' },
							{ name: '${Applicant_Name}', value: full_name },
							{ name: '${Date}', value: yearMonthDay(generateDateObject(new Date())) },
							{
								name: '${Candidate_Nationality}',
								value: nationality?.job_seeker,
							},
							{ name: '${Candidate_ID_Number}', value: national_id || '' },
							{
								name: '${Candidate_Visa_Status}',
								value: (visa_status as Item)?.job_seeker || '',
							},
							{
								name: '${Candidate_Address}',
								value: `${current_city_of_residence?.job_seeker}, ${current_country_of_residence?.job_seeker}`,
							},
							{ name: '${Candidate_Phone_Number}', value: mobile_number },
							{
								name: '${The_City_Of_Work}',
								value: job_city?.map((jobCity: City) => jobCity.job_post)?.join(comma) || '',
							},
							{ name: '${Candidate_Email}', value: email },
							{ name: '${Candidate_Gender}', value: gender?.job_seeker },
							{
								name: '${Candidate_Country_Of_Residence}',
								value: current_country_of_residence?.job_seeker,
							},
							{
								name: '${Candidate_City_Of_Residence}',
								value: current_city_of_residence?.job_seeker,
							},
							{
								name: '${Candidate_Date_Of_Birth}',
								value: yearMonthDay(generateDateObject(date_of_birth)),
							},
							{
								name: '${Candidate_Marital_Status}',
								value: marital_status?.job_seeker,
							},
							{
								name: '${Base_Url}',
								value: window.location.origin,
							},
							{
								name: '${Candidate_Education_Levels}',
								value: educationInformationTable,
							},
							{
								name: '${Candidate_Work_Experience}',
								value: workExperiencesTable,
							},
							{
								name: '${Candidate_Social_Media}',
								value: socialMediaTable,
							},
							{
								name: '${Candidate_Profile_Pic}',
								value: `<img src=${apiPaths.files.getFile.replace('{file_key}', profile_picture)} />`,
							},
							{
								name: '${Hospital_Name}',
								value: hospital ? (hospital as any)?.translations[lang]?.job_post : '',
							},
							{
								name: '${Age}',
								value: () => {
									if (date_of_birth) {
										return new Date().getFullYear() - new Date(date_of_birth).getFullYear() + '';
									}
									return '';
								},
							},
							{
								name: '${Logo}',
								value: `<img src="${logoFullPath}" alt="company logo"/>`,
							},
							{
								name: '${Relative_Name}',
								value: relative_working_in_ksu_details[0]?._relative_name__text_input || '',
							},
							{
								name: '${Relative_Position_Title}',
								value: relative_working_in_ksu_details[0]?._relative_position_text_input || '',
							},
							{
								name: '${Candidate_Emergency_Details}',
								value: emergencyContentDetailsTable,
							},
							{
								name: '${Summary_of_Qualification}',
								value: summaryOfQualificationTable,
							},
						];

						if (currentStage) {
							// Check if there is any dropdown values or visa managment to get values from backend
							const answerItemsObservables: Observable<Item | VisaManagementItemGetModel>[] = [];
							currentStage.categories?.forEach(category => {
								category.check_list?.forEach(checkList => {
									if (checkList.input_definition?.answer?.length) {
										if (
											checkList.input_definition?.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES &&
											checkList.input_definition?.dropdown_values_key
										) {
											let valueId = checkList.input_definition?.answer[0];
											if (
												checkList.input_definition.dropdown_values_key ===
													DROPDOWN_VALUES.CITIES ||
												checkList.input_definition.dropdown_values_key ===
													DROPDOWN_VALUES.UNIVERSITIES
											) {
												valueId = valueId.split(',')[1];
											}
											if (valueId) {
												answerItemsObservables.push(
													this.listService.getItem(
														apiPaths.admin.dropdownValues[
															checkList.input_definition.dropdown_values_key
														],
														valueId,
														DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
													),
												);
											}
										} else if (checkList.input_definition?.type === VISA_MANAGEMENT) {
											answerItemsObservables.push(
												this.visaManagementService.getVisa(
													checkList.input_definition?.answer[0],
												),
											);
										}
									}
								});
							});

							if (answerItemsObservables.length) {
								// After retrieving all dropdown values begin the replacement process
								combineLatest(answerItemsObservables).subscribe(
									answerItems => {
										this.prepareVariables(
											currentStage,
											answerItems,
											variablesToReplace,
											documentContent,
											data,
											currentAnswer,
											subscribe,
										);
									},
									error => subscribe.error(error),
								);
							} else {
								this.prepareVariables(
									currentStage,
									[],
									variablesToReplace,
									documentContent,
									data,
									currentAnswer,
									subscribe,
								);
							}
						} else {
							this.replaceVariablesAndResolve(
								documentContent,
								data,
								variablesToReplace,
								subscribe,
								currentAnswer,
							);
						}
					} else {
						subscribe.next(data);
					}
				},
				error => subscribe.error(error),
			);
		});
	}

	private prepareVariables(
		currentStage: Stage,
		answerItems: (Item | VisaManagementItemGetModel)[],
		variablesToReplace: { name: string; value: string }[],
		documentContent: string,
		data: DynamicDocument,
		currentAnswer: any[],
		subscribe: Subscriber<DynamicDocument>,
	): void {
		currentStage.categories?.forEach(category => {
			category.check_list?.forEach(checkList => {
				let value = '';
				if (checkList.input_definition?.answer?.length) {
					const answer = checkList.input_definition.answer || [];

					// If date => format value
					if (checkList.input_definition?.type === INPUT_BUILDER_TYPES.DATE) {
						value = yearMonthDay(answer[0]);
					} else if (checkList.input_definition?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST) {
						// If list => get value from options inside definition
						value =
							checkList.input_definition?.options?.find(option => option._id === answer[0])?.option || '';
					} else if (checkList.input_definition?.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
						// if dropdown values => get value from loaded values
						value =
							(answerItems.find(
								(option: Item | VisaManagementItemGetModel) => option._id === answer[0],
							) as Item)?.job_seeker || '';
					} else if (checkList.input_definition?.type === VISA_MANAGEMENT) {
						// if visa => get value from loaded values
						value =
							(answerItems.find(
								(option: Item | VisaManagementItemGetModel) => option._id === answer[0],
							) as VisaManagementItemGetModel)?.visa_number + '';
					} else {
						// else => just assign the value
						value = answer.join(', ');
					}

					if (checkList.input_definition.comment?.length) {
						value += ' (' + checkList.input_definition.comment + ')';
					}
				}

				variablesToReplace.push({
					name: '${' + category.name + '_' + checkList.name + '}',
					value,
				});
			});
		});

		this.replaceVariablesAndResolve(documentContent, data, variablesToReplace, subscribe, currentAnswer);
	}

	private replaceVariablesAndResolve(
		documentContent: string,
		data: DynamicDocument,
		variablesToReplace: { name: string; value: string }[],
		subscribe: Subscriber<DynamicDocument>,
		currentAnswer: any[],
	): void {
		variablesToReplace.forEach(variable => {
			documentContent = replaceAllTemplateVariablesOccurrences(documentContent, variable.name, variable.value);
		});

		data.content = this.fillInputsWithValues(documentContent, currentAnswer);
		subscribe.next(data);
	}

	fillInputsWithValues(documentContent: string, answer: any[]): string {
		if (answer?.length) {
			const doc = new DOMParser().parseFromString(documentContent, 'text/html');
			const form = doc.querySelector('form');
			if (form) {
				Object.keys(answer[0]).forEach(key => {
					const input = form[key];
					if (input) {
						if (input?.length) {
							for (let i = 0, l = input.length; i < l; i++) {
								if (input[i].value === answer[0][key]) {
									if (input.tagName === 'SELECT') {
										input[i].setAttribute('selected', 'selected');
									} else {
										input[i].setAttribute('checked', 'checked');
									}
								}
							}
						} else {
							if (input.type === 'checkbox') {
								if (answer[0][key] === 'on') {
									input.setAttribute('checked', 'checked');
								}
							} else if (input.tagName === 'TEXTAREA') {
								input.innerHTML = answer[0][key];
							} else {
								input.setAttribute('value', answer[0][key]);
							}
						}
					}
				});
			}
			return doc.documentElement.innerHTML;
		}

		return documentContent;
	}

	getHeadersByLang(lang: 'EN' | 'AR'): string[] {
		return Object.values(ALL_HEADERS_TRANSLATIONS[lang]);
	}
}
