import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { City } from '@shared/models/countries-and-cities.model';
import { Item } from '@shared/models/dropdown-values.model';
import { DynamicDocument, DynamicDocumentsList, DynamicDocumentVariable } from '@shared/models/dynamic-document.model';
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
import { LANGUAGE } from '@shared/constants/website-settings';
import { ThemeService } from '../settings/theme/theme.service';
import { Theme } from '@shared/models/theme.model';
import { EmergencyContentDetail } from '@shared/models/emergency-content-detail.model';
import { PopulatedEducationInformationItem } from '@shared/models/education.model';
import { SUMMARY_OF_QUALIFICATIONS_TABLE_HEADERS } from '@shared/constants/dynamic-document';
import { TableService } from '@shared/services/table.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { Hospital } from '@shared/models/hospital.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class DynamicDocumentService {
	websiteSettings!: WebsiteSettings;

	constructor(
		private http: HttpClient,
		private listService: ListService,
		private visaManagementService: VisaManagementService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private themeService: ThemeService,
		private tableService: TableService,
		private getFieldTranslation: getFieldTranslationPipe,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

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
		projectLocations?: DropdownListItem[],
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
						const { jobseeker, job_post } = application;
						const documentContent = data.content;
						const { job_city, job_post_title } = this.populateJobPostData(job_post);
						const {
							education_information,
							custom_fields,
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
						} = jobseeker;
						const { coordinator_name, coordinator_phone_number, translations } = hospital || {};
						const { emergency_content_details = [], relative_working_in_ksu_details = [] } =
							custom_fields || {};
						const fullNameArFields = custom_fields?.full_name_in_ar?.[0] ?? custom_fields ?? {};
						const {
							_father_name_ar_text_input: fatherNameAr,
							_first_name_ar_text_input: firstNameAr,
							_last_name_ar_text_input: lastNameAr,
							_grand_father_name_ar_text_input: grandFatherNameAr,
						} = fullNameArFields;
						const summaryOfQualificationTable = this.generateSummaryOfQualificationsTable({
							// Because type in Applicant is used in too many places, so we create this type
							educationInformation: (education_information as unknown) as PopulatedEducationInformationItem[],
							lang,
						});
						const emergencyContentDetailsTable = this.generateEmergencyContentDetailsTable({
							emergencyContentDetails: emergency_content_details || [],
							lang,
						});

						let logoFullPath = '';
						if (theme?.logo) {
							logoFullPath = apiPaths.files.getFile.replace(
								'{file_key}',
								theme?.logo?.translations?.[lang] || theme?.logo?.logo,
							);
						}

						const variablesToReplace = [
							{ name: '${Job_Title}', value: job_post_title },
							{ name: '${Applicant_Name}', value: full_name },
							{ name: '${Date}', value: yearMonthDay(generateDateObject(new Date())) },
							{
								name: '${Candidate_Nationality}',
								value: nationality?.job_seeker,
							},
							{ name: '${Candidate_ID_Number}', value: national_id },
							{
								name: '${Candidate_Visa_Status}',
								value: (visa_status as Item)?.job_seeker,
							},
							{
								name: '${Candidate_Address}',
								value: [current_city_of_residence?.job_seeker, current_country_of_residence?.job_seeker]
									.filter(Boolean)
									.join(comma),
							},
							{ name: '${Candidate_Phone_Number}', value: mobile_number },
							{
								name: '${The_City_Of_Work}',
								value: job_city?.map((jobCity: City) => jobCity.job_post)?.join(comma),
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
								value: date_of_birth ? yearMonthDay(generateDateObject(date_of_birth)) : '',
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
								value: this.generateEducationInformationTable({ jobseeker }),
							},
							{
								name: '${Candidate_Work_Experience}',
								value: this.generateWorkExperiencesTable({ jobseeker }),
							},
							{
								name: '${Candidate_Social_Media}',
								value: this.generateSocialMediaTable({ jobseeker }),
							},
							{
								name: '${Candidate_Profile_Pic}',
								value: profile_picture
									? `<img src=${apiPaths.files.getFile.replace('{file_key}', profile_picture)} />`
									: '',
							},
							{
								name: '${Hospital_Name}',
								value: translations?.[lang]?.job_post,
							},
							{
								name: '${Hospital_Location}',
								value: this.getHospitalLocation({ hospital }),
							},
							{
								name: '${Coordinator_Name}',
								value: coordinator_name,
							},
							{
								name: '${Coordinator_Phone_Number}',
								value: `<div style="display: inline; direction: ltr;">${coordinator_phone_number}</div>`,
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
								value: logoFullPath ? `<img src="${logoFullPath}" alt="company logo"/>` : '',
							},
							{
								name: '${Relative_Name}',
								value: relative_working_in_ksu_details[0]?._relative_name__text_input,
							},
							{
								name: '${Relative_Position_Title}',
								value: relative_working_in_ksu_details[0]?._relative_position_text_input,
							},
							{
								name: '${Candidate_Emergency_Details}',
								value: emergencyContentDetailsTable,
							},
							{
								name: '${Summary_of_Qualification}',
								value: summaryOfQualificationTable,
							},
							{
								name: '${Project_Location}',
								value: this.getProjectLocations({ projectLocations, comma }),
							},
							{
								name: '${First_Name_Ar}',
								value: firstNameAr,
							},
							{
								name: '${Last_Name_Ar}',
								value: lastNameAr,
							},
							{
								name: '${Father_Name_AR}',
								value: fatherNameAr,
							},
							{
								name: '${Grand_Father_Name_AR}',
								value: grandFatherNameAr || '',
							},
							{
								name: '${Applicant_Name_Ar}',
								value: [firstNameAr, fatherNameAr, grandFatherNameAr, lastNameAr]
									.filter(Boolean)
									.join(' '),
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

	generateWorkExperiencesTable({ jobseeker }: { jobseeker: JobSeeker }): string {
		const workExperience = jobseeker?.work_experiences;
		const filteredWorkExperience = workExperience?.filter(({ company, job }) => company || job);

		if (!filteredWorkExperience?.length) {
			return '';
		}

		return `
			<table>
				<tbody>
					${filteredWorkExperience
						.map(({ company, job }) => {
							return `<tr><td>${company || ''}</td><td>${job || ''}</td></tr>`;
						})
						.join('')}
				</tbody>
			</table>
		`;
	}

	generateEducationInformationTable({ jobseeker }: { jobseeker: JobSeeker }): string {
		const filteredEducation =
			jobseeker?.education_information?.filter(
				({ educational_qualification, field_of_study }) =>
					educational_qualification?.job_seeker || field_of_study?.job_seeker,
			) || [];

		if (!filteredEducation.length) {
			return '';
		}

		return `
				<table>
					<tbody>
						${filteredEducation
							.map(
								({ educational_qualification, field_of_study }) =>
									`<tr><td>${educational_qualification?.job_seeker || ''}</td><td>${
										field_of_study?.job_seeker || ''
									}</td></tr>`,
							)
							.join('')}
					</tbody>
				</table>
			`;
	}

	generateSocialMediaTable({ jobseeker }: { jobseeker: JobSeeker }): string {
		const { facebook_url, twitter_url, linkedin_url, skype_id } = jobseeker;

		const socialMediaLinks = [
			{ label: 'facebook_url', value: facebook_url },
			{ label: 'twitter_url', value: twitter_url },
			{ label: 'linkedin_url', value: linkedin_url },
			{ label: 'skype', value: skype_id },
		].filter(({ value }) => value);

		if (!socialMediaLinks.length) {
			return '';
		}

		return `
			<table>
				<tbody>
					${socialMediaLinks
						.map(
							({ label, value }) =>
								`<tr><td>${this.translateService.instant(
									`job_seeker.${label}`,
								)}</td><td dir="ltr">${value}</td></tr>`,
						)
						.join('')}
				</tbody>
			</table>
		`;
	}

	getHospitalLocation({ hospital }: { hospital: Hospital }): string {
		const { address, show_on_map } = hospital || {};
		if (!address || !show_on_map) {
			return address || '';
		}
		const { google_api_key, google_api_link } = this.websiteSettings;
		const hospitalLocationLink = `${google_api_link}?key=${google_api_key}&q=${address?.replace(/ /g, '+')}`;
		const hospitalLocationInHTML = `<a target='blank' href=${hospitalLocationLink}>${address}</a>`;
		return hospitalLocationInHTML;
	}

	cleanInputValues({ htmlString }: { htmlString: string }): string {
		return htmlString.replace(
			/<input([^>]*?)value=["']([^"']*<[\s\S]*?>[^"']*)["']([^>]*?)>/gi,
			(_match, before, value, after) => {
				const plainTextValue = value.replace(/<[^>]+>/g, '').trim();
				return `<input${before}value="${plainTextValue}"${after}>`;
			},
		);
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

		data.content = this.fillInputsWithValues(this.cleanInputValues({ htmlString: documentContent }), currentAnswer);
		subscribe.next(data);
	}

	private populateJobPostData({
		extra_details: { job_city = [] } = {},
		basic_details: { title: job_post_title = '' } = {},
	}: {
		extra_details?: { job_city?: City[] };
		basic_details?: { title?: string };
	} = {}) {
		return { job_city, job_post_title };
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

	generateSummaryOfQualificationsTable({
		educationInformation,
		lang,
	}: {
		educationInformation: PopulatedEducationInformationItem[];
		lang: string;
	}): string {
		const translatedHeaders = Object.values(SUMMARY_OF_QUALIFICATIONS_TABLE_HEADERS[lang]);

		return this.tableService.generateTable({
			data: educationInformation,
			headers: translatedHeaders,
			headerStyles: 'text-align: center;border: 1px solid #000',
			rowGenerator: (education, rowIndex) => {
				const { cells } = this.prepareSummaryOfQualificationsRow({ education, lang });
				return this.tableService.generateRow({
					cells,
					rowIndex: `summaryOfQualifications_${rowIndex}`,
				});
			},
			styles: 'border-collapse: collapse; border: 1px solid #000; width: 100%; text-align: center',
		});
	}

	generateEmergencyContentDetailsTable({
		emergencyContentDetails,
		lang,
	}: {
		emergencyContentDetails: EmergencyContentDetail[];
		lang: string;
	}): string {
		const directionStyle = lang.toLowerCase() === LANGUAGE.AR ? 'direction: ltr' : '';
		return this.tableService.generateTable({
			data: emergencyContentDetails,
			headers: [],
			rowGenerator: (
				{
					_emergencyname_text_input,
					_emergencyrelative__dropdown_list,
					_emergencyphone_number_phone,
				}: EmergencyContentDetail,
				rowIndex,
			) =>
				this.tableService.generateRow({
					cells: [
						_emergencyname_text_input || '',
						_emergencyrelative__dropdown_list?.translations?.[lang]?.job_seeker || '',
						_emergencyphone_number_phone || '',
					],
					directionStyle,
					rowIndex: `emergencyContentDetails_${rowIndex}`,
				}),
			styles: 'border-collapse: collapse; border: 1px solid #000; width: 100%; text-align: center',
		});
	}

	prepareSummaryOfQualificationsRow({
		education: { educational_qualification, start_date, end_date, university_or_school, grade, city, country },
		lang,
	}: {
		education: PopulatedEducationInformationItem;
		lang: string;
	}): { cells: string[] } {
		const degree = educational_qualification?.translations?.[lang]?.job_seeker || '';
		const totalYearsOfStudy =
			start_date && end_date
				? (generateDateObject(end_date).year - generateDateObject(start_date).year).toString()
				: '';
		const graduationDate = end_date ? yearMonthDay(generateDateObject(end_date)) : '';
		const university = university_or_school?.translations?.[lang]?.job_seeker || '';
		const countryCity = `${country?.translations?.[lang]?.job_seeker || ''}${
			city?.translations?.[lang]?.job_seeker ? '/' : ''
		}${city?.translations?.[lang]?.job_seeker || ''}`;

		return {
			cells: [degree, totalYearsOfStudy, graduationDate, university, grade, countryCity],
		};
	}

	getProjectLocations({ projectLocations, comma }: { projectLocations?: DropdownListItem[]; comma: string }): string {
		return (
			projectLocations
				?.map(projectLocation => this.getFieldTranslation.transform(projectLocation, 'job_seeker'))
				.join(comma) || ''
		);
	}
}
