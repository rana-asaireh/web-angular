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
import { FileUploadAdapter } from '@shared/components/form-inputs/components/file-upload/file-upload.adapter';
import { RecaptchaService } from '@modules/auth/recaptcha.service';
import { UploadStatus } from 'ngx-awesome-uploader';
import { DynamicDocumentInputAnswer } from '@shared/models/dynamic-input.model';
import { ChecklistItemService } from '../talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-item.service';
import { DocumentHelperVariablesService } from '@shared/services/document-helper-variables.service';
import { Translation } from '@shared/models/translations.model';
import { UsersService } from '../users/services/users.service';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { DATE_WITH_SHORT_DAY_FORMAT } from '@shared/constants/general';
@Injectable({
	providedIn: 'root',
})
export class DynamicDocumentService {
	websiteSettings!: WebsiteSettings;
	adapter = new FileUploadAdapter(this.http, this.currentUserService, this.recaptchaService);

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
		private recaptchaService: RecaptchaService,
		private checklistItemService: ChecklistItemService,
		private documentHelperVariablesService: DocumentHelperVariablesService,
		private usersService: UsersService,
		private localizedDatePipe: LocalizedDatePipe,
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

	getSignature({ inputAnswer }: { inputAnswer: DynamicDocumentInputAnswer[] }): string {
		const { pad_signature, signature_image } = inputAnswer?.[0] || {};

		const signatureSrc =
			pad_signature || (signature_image ? apiPaths.files.getFile.replace('{file_key}', signature_image) : '');
		// its important to add img tag with alt Signature
		// because document content will be parsed as html and set the new signature and send it to BE
		const isHidden = !signatureSrc;
		const style = isHidden ? 'style="display:none"' : '';

		return `<img class="signature-img" src="${signatureSrc}" alt="Signature" ${style}/>`;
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
			const dataLoader = [
				this.getById(id),
				this.themeService.themeObservable$,
				this.checklistItemService.getChecklistItemVariables({
					jobApplicationId: application._id,
					params: { include_joining_time: true },
				}),
			];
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
				([data, theme, checklistVariables, hospital]) => {
					theme = theme as Theme;
					const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
					const comma = this.translateService.instant('others.comma_v4');
					if (data) {
						const { jobseeker, job_post } = application;
						const { basic_details, extra_details } = job_post;
						let documentContent = data.content;
						const {
							job_city,
							job_post_title,
							job_title_ar,
							jobDiscriptionAr,
							jobRequirementsAr,
							jobRequirementsEn,
							jobDiscriptionEn,
						} = this.populateJobPostData(job_post);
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
							first_name,
							middle_name,
							grandfather_name,
							last_name,
						} = jobseeker;
						const { coordinator_name, coordinator_phone_number, translations } = hospital || {};
						const {
							emergency_content_details = [],
							relative_working_in_ksu_details = [],
							_saudi_id_text_input_float: saudiId = '',
							additional_details_: additionalDetails = [],
						} = custom_fields || {};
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
							{ name: '${Job_Title_Ar}', value: job_title_ar },
							{ name: '${Job_Description_Ar}', value: jobDiscriptionAr },
							{ name: '${Job_Description_En}', value: jobDiscriptionEn },
							{ name: '${Job_Requirements_Ar}', value: jobRequirementsAr },
							{ name: '${Job_Requirements_En}', value: jobRequirementsEn },
							{ name: '${Applicant_Name}', value: full_name },
							{ name: '${First_Name}', value: first_name },
							{
								name: '${Religion}',
								value: this.usersService.getUserReligion({ jobseeker: application?.jobseeker }),
							},
							{ name: '${Father_Name}', value: middle_name },
							{ name: '${Grandfather_Name}', value: grandfather_name },
							{ name: '${Last_Name}', value: last_name },
							{
								name: '${Full_Name}',
								value: [first_name, middle_name, grandfather_name, last_name].filter(Boolean).join(' '),
							},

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
									? `<img src="${apiPaths.files.getFile.replace(
											'{file_key}',
											profile_picture,
									  )}" style="width: 100%; height: auto;" />`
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
							{
								name: '${Saudi_ID}',
								value: saudiId || additionalDetails?.[0]?.national_id_or_passport_text_input || '',
							},
							{
								name: '${last_incharge_e_signature}',
								value: this.getSignature({ inputAnswer: currentAnswer }),
							},
							{
								name: '${Org_Structure_Units}',
								value: this.documentHelperVariablesService.generateOrgStructureUnitsTable({
									orgStructureUnits: basic_details?.org_structure_units,
								}),
							},
							{
								name: '${Salary_Scale_Units}',
								value: this.documentHelperVariablesService.generateSalaryScaleUnitsTable({
									selectedSalaryScaleUnits: extra_details.salary_scale_units,
								}),
							},
							{
								name: '${Candidate_Joining_Date}',
								value: application.joining_date
									? this.localizedDatePipe.transform(
											application.joining_date || new Date().toString(),
											DATE_WITH_SHORT_DAY_FORMAT,
									  )
									: '',
							},
							{
								name: '${Short_Candidate_Joining_Time}',
								value:
									checklistVariables?.find(
										(variable: { name: string; value: string }) =>
											variable?.name === '${short_candidate_joining_time}',
									)?.value || '',
							},
							...checklistVariables,
						];
						const orgStructureUnits = basic_details?.org_structure_units;
						const salaryScaleUnits = extra_details?.salary_scale_units;
						const helperVariablesToReplace = this.documentHelperVariablesService.generateHelperVariables({
							orgStructureUnits,
							salaryScaleUnits,
						});
						documentContent = this.documentHelperVariablesService.replaceHelperVariables({
							helperVariablesToReplace,
							content: documentContent,
						});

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
		const { facebook_url, twitter_url, linkedin_url, microsoft_teams_url } = jobseeker;

		const socialMediaLinks = [
			{ label: 'facebook_url', value: facebook_url },
			{ label: 'twitter_url', value: twitter_url },
			{ label: 'linkedin_url', value: linkedin_url },
			{ label: 'microsoft_teams_url', value: microsoft_teams_url },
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

	private populateJobPostData({
		extra_details: { job_city = [] } = {},
		basic_details: { title: job_post_title = '' } = {},
		translations,
	}: {
		extra_details?: { job_city?: City[] };
		basic_details?: { title?: string };
		translations?: Translation;
	} = {}) {
		const { job_description: jobDiscriptionAr = '', job_requirements: jobRequirementsAr = '' } =
			translations?.AR || {};
		const { job_description: jobDiscriptionEn = '', job_requirements: jobRequirementsEn = '' } =
			translations?.EN || {};
		const job_title_ar = translations?.AR?.title || job_post_title;
		return {
			job_city,
			job_post_title,
			job_title_ar,
			jobDiscriptionAr,
			jobRequirementsAr,
			jobRequirementsEn,
			jobDiscriptionEn,
		};
	}

	fillInputsWithValues(documentContent: string, answer: any[]): string {
		if (answer?.length) {
			const doc = new DOMParser().parseFromString(documentContent, 'text/html');
			const form = doc.querySelector('form');
			//remove all checked boxes , then add the answers again
			form?.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
				checkbox.removeAttribute('checked');
			});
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

	/**
	 * Initialize the dynamic document upload events
	 */
	initializeUploadInputs({ answer }: { answer: DynamicDocumentInputAnswer[] }): void {
		const firstAnswer = answer?.[0];
		const parent = document.querySelector('hyr-html-preview')?.shadowRoot;
		if (parent) {
			const form = parent.querySelector('form');

			if (form) {
				const uploadImageInputs = parent?.querySelectorAll('.upload-image-input') as NodeListOf<HTMLDivElement>;
				if (uploadImageInputs?.length) {
					this.attachUploadEvent({
						firstAnswer,
						form,
						uploadImageInputs,
					});
				}
			}
		}
	}

	/**
	 * Create the input (type file) to use in the upload process
	 * Adds (display none) to hide it
	 */
	createUploadFileInput(): { uploadInput: HTMLInputElement } {
		const uploadInput = document.createElement('input');
		uploadInput.type = 'file';
		uploadInput.setAttribute('style', 'display:none');
		uploadInput.setAttribute('accept', 'image/*');
		return { uploadInput };
	}

	/**
	 * Creates a hidden text input to store the file key
	 * So when the dynamic form is submitted we get the value directly from here
	 * Also adds (display none) to hide it
	 */
	createHiddenTextInput({ imageContainer }: { imageContainer: HTMLDivElement }): { input: HTMLInputElement } {
		const input = document.createElement('input');
		input.name = imageContainer.id;
		input.required = imageContainer.className?.includes('required');
		input.setAttribute('style', 'display:none');

		return { input };
	}

	/**
	 * Create the cancel button and adds it to the image
	 * This button will remove the image and reset the input value
	 */
	createCancelButton({ input, imageContainer }: { input: HTMLInputElement; imageContainer: HTMLDivElement }): void {
		const cancelButton = document.createElement('button');
		cancelButton.appendChild(document.createTextNode('-'));
		cancelButton.type = 'button';
		cancelButton.setAttribute(
			'style',
			'position:absolute; cursor:pointer; top:0;right:0; color: #ffffff;background-color: var(--red);border-color: var(--red);border:1px solid transparent;outline: none;border-radius:0.375rem;font-weight:bold;',
		);
		cancelButton.onclick = clickEvent => {
			clickEvent.stopPropagation();
			input.value = '';
			const uploadedImage = imageContainer.querySelector('img');
			if (uploadedImage) {
				imageContainer.removeChild(uploadedImage);
				this.addUploadPlaceholder({ imageContainer });
			}
		};
		imageContainer.appendChild(cancelButton);
	}

	/**
	 * Sets the upload value and render the image in the following cases
	 * 1. The document is saved as draft so there is an answer value.
	 * 2. if there is an image inside the container that means the user used a variable (for example Candidate_Profile_Pic)
	 * in this case We must the image and store it as answer
	 * 3. No value we add a small placeholder to allower the user to know he can upload at this section.
	 */
	setDefaultUploadValue({
		firstAnswer,
		imageContainer,
		input,
	}: {
		firstAnswer: DynamicDocumentInputAnswer;
		imageContainer: HTMLDivElement;
		input: HTMLInputElement;
	}): void {
		const imageLink = firstAnswer?.[imageContainer.id];
		if (imageLink) {
			imageContainer.innerHTML = this.generateImageElement({ fileKey: imageLink });

			input.value = imageLink;
		} else {
			const imageElement = imageContainer.querySelector('img');
			if (imageElement) {
				input.value = imageElement.src.replace(apiPaths.files.getFile.replace('{file_key}', ''), '');
			} else {
				this.addUploadPlaceholder({ imageContainer });
			}
		}
	}

	/**
	 * Attach the upload event for when the user clicks on the container.
	 *
	 */
	attachUploadEvent({
		uploadImageInputs,
		firstAnswer,
		form,
	}: {
		uploadImageInputs: NodeListOf<HTMLDivElement>;
		firstAnswer: DynamicDocumentInputAnswer;
		form: HTMLFormElement;
	}): void {
		uploadImageInputs.forEach(imageContainer => {
			imageContainer.style.height = '100%';
			imageContainer.style.cursor = 'pointer';
			imageContainer.style.position = 'relative';
			const { uploadInput } = this.createUploadFileInput();
			const { input } = this.createHiddenTextInput({ imageContainer });
			this.setDefaultUploadValue({ firstAnswer, imageContainer, input });
			form?.appendChild(input);

			uploadInput.onchange = () => {
				const file = uploadInput.files?.[0];
				if (file) {
					this.adapter
						.uploadFile({
							file,
							fileName: file.name,
						})
						.subscribe(
							(result: { status: UploadStatus; body: { file_key: string } }) => {
								if (result?.status === UploadStatus.UPLOADED) {
									input.value = result.body.file_key;
									imageContainer.innerHTML = this.generateImageElement({
										fileKey: result.body.file_key,
									});
									this.createCancelButton({ input, imageContainer });
									uploadInput.value = '';
								}
							},
							() => {
								uploadInput.value = '';
							},
						);
				}
			};

			imageContainer.onclick = function () {
				uploadInput.click();
			};

			this.createCancelButton({ input, imageContainer });
		});
	}

	/**
	 * Adds a simple div that says (Click here to upload) to help the user understand it more
	 */
	addUploadPlaceholder({ imageContainer }: { imageContainer: HTMLDivElement }): void {
		const placeholderDiv = document.createElement('div');
		placeholderDiv.className = 'd-flex justify-content-center align-items-center w-100 h-100';
		placeholderDiv.innerHTML = this.translateService.instant('settings.dynamic_document.click_to_upload');
		imageContainer.appendChild(placeholderDiv);
	}

	generateImageElement({ fileKey }: { fileKey: string }): string {
		return `<img src="${apiPaths.files.getFile.replace('{file_key}', fileKey)}" />`;
	}
}
