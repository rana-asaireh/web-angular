import {
	RegistrationFormExtendedFields,
	RegistrationForm,
	RegistrationFormStep,
	RegistrationFormSection,
} from '@shared/models/registration-form.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { EducationInformation, Profile } from '@shared/models/profile.model';
import { isImage, isVideo } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Tag } from '@shared/models/tag.model';
import { AgePipe } from '@shared/pipes/age.pipe';
import { TranslateService } from '@ngx-translate/core';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { isObject } from '@shared/scripts/ng-select/value-utils';
import { isNotNullable } from '@shared/utilities/object';
import { CompositeSchemaUtilType, ProfileTranslationPipe } from '@shared/models/profile-schema-builder.model';
import { USER_TYPES } from '@shared/constants/users';
import { SchemaUtilsType } from '@shared/models/profile-schema-builder.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { COMPOSITE } from '@shared/constants/general';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CvConfirmationModalComponent } from '../components/profile-v2/cv-confirmation-modal/cv-confirmation-modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { DEFAULT_PROFILE_FIELD_VALUE } from '@shared/constants/profile';
import { INPUT_DEPENDENCY_ACTIONS, INPUT_DEPENDENCY_CONDITIONS } from '@shared/constants/inputs';

@Injectable({
	providedIn: 'root',
})
export class ProfileService {
	constructor(
		private http: HttpClient,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private translateService: TranslateService,
		private tagsService: TagsService,
		private currentUser: CurrentUserService,
		private websiteSettingService: WebsiteSettingsService,
		private modalService: NgbModal,
		private toastService: ToastService,
	) {}

	agePipe = new AgePipe();
	localizedDate = new LocalizedDatePipe(this.translateService);
	currentLang = this.currentUser.getCurrentLanguage().toUpperCase();
	profile(): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.profile}`).pipe(
			map((result: any) => {
				if (!result.custom_fields) {
					result.custom_fields = {};
				}
				return {
					...result,
					...JSON.parse(JSON.stringify(result.custom_fields)),
				};
			}),
		);
	}

	getProfileSchemaUtils(): SchemaUtilsType {
		return {
			pipe: {
				age: (data: string) => this.agePipe.transform(data),
				date: (
					key: string,
					field:
						| { key: string; currently_working?: boolean; currently_studying?: boolean; start_date: string }
						| string,
				) => {
					if (key !== 'end_date') {
						const value = typeof field === 'string' ? field : field?.[key];
						return value ? this.localizedDate.transform(value, 'd MMMM, y') : 'N/A';
					} else {
						if (
							typeof field !== 'string' &&
							(field?.currently_working || field?.currently_studying) &&
							field.start_date
						) {
							return 'others.present';
						}
						return field?.[key] ? this.localizedDate.transform(field?.[key], 'd MMMM, y') : 'N/A';
					}
				},
				language: (langs: [string | { language: unknown; level: string }]) => {
					const comma = this.translateService.instant('others.comma_v4');
					let text = '';
					langs?.forEach((lang: any, index: number) => {
						text +=
							(index ? comma : '') +
							(lang?.language?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]
								?.job_seeker || lang?.language?.job_seeker) +
							(lang?.level ? ` (${this.translateService.instant('job_seeker.' + lang.level)})` : '');
					});
					return text || '-';
				},
				text: (data: ProfileTranslationPipe | string[]) => {
					if (Array.isArray(data) && data?.length) {
						return data
							.map((fieldData: any) => {
								return (
									fieldData?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]
										?.job_seeker ||
									fieldData?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]
										?.name ||
									fieldData?.name ||
									fieldData?.job_seeker ||
									(typeof fieldData !== 'object' ? fieldData : '-')
								);
							})
							.join(',');
					} else if (isNotNullable(data) && !Array.isArray(data)) {
						return (
							data?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.job_seeker ||
							data?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.name ||
							data?.name ||
							data?.job_seeker ||
							(typeof data !== 'object' ? data : '-')
						);
					}
					return '-';
				},
				booleanType: (data: boolean | string | undefined) => {
					if (data === undefined) {
						return '-';
					}
					return this.translateService.instant(
						(typeof data === 'boolean' ? data : data === 'true') ? 'job_seeker.yes' : 'job_seeker.no',
					);
				},
				rolesAndResponsibilities: (rolesAndResponsibilities: string[]) => {
					if (rolesAndResponsibilities?.length === 1) {
						rolesAndResponsibilities[0] = rolesAndResponsibilities[0].replace(/^\s+|\s+$/g, '');
						return rolesAndResponsibilities[0].split('\n');
					} else if (rolesAndResponsibilities?.length) {
						return rolesAndResponsibilities;
					}
					return '-';
				},
				composite: (data: { value: string[] | CompositeSchemaUtilType[] }) => {
					const array: string[] = [];
					data.value.forEach(val => {
						if (isNotNullable(val) && isObject(val)) {
							Object.entries(val)?.forEach(([key, value]: [string, any]) => {
								array.push(
									`${this.translateService.instant(`fields_list.${key}`)} : ${
										value?.translations?.[this.currentLang]?.job_seeker ||
										value?.job_seeker ||
										value
									}`,
								);
							});
						}
					});
					return array;
				},
				salary: (data: { currency: string; value: string }) => {
					return data
						? (data?.value || data) +
								` ${
									data?.currency ||
									this.websiteSettingService.getWebsiteSettings().default_currency_obj.abbreviation
								}`
						: '-';
				},
				dropdown_list: (fieldValue: ProfileTranslationPipe | ProfileTranslationPipe[], field: DynamicInput) => {
					return this.dropDownListFormatValue({ fieldValue, field });
				},
				multiple_choices: (fieldValue: string[], field: DynamicInput) => {
					return this.multipleChoicesFormatValue({ fieldValue, field });
				},
				single_choices: (fieldValue: string, field: DynamicInput) => {
					return this.getTranslatedValue({ value: fieldValue, field });
				},
			},
			dataSource: {
				tags: (field: DynamicInput) =>
					this.tagsService.get().subscribe((result: Tag[]) => {
						field.options =
							result?.map((item: Tag) => {
								return {
									_id: item.name + '',
									option: item.name,
									label: item.name,
								};
							}) || [];
					}),
			},
			actions: {
				downloadFile: (fileKey: string) => this.downloadORViewFile(fileKey),
			},
			changeApiValue: {
				tags: (value: Tag[]) => {
					if (
						value &&
						value?.[0]?.hasOwnProperty('created_by_employer') &&
						this.currentUser.getUserType() === USER_TYPES.JOB_SEEKER
					) {
						return value
							.filter((item: Tag) => !item?.created_by_employer)
							.map((item: { name: string }) => item.name);
					}
					return value;
				},
			},
		};
	}

	multipleChoicesFormatValue = ({ fieldValue, field }: { fieldValue: string[]; field: DynamicInput }): string => {
		if (!fieldValue?.length) {
			return DEFAULT_PROFILE_FIELD_VALUE;
		}

		return fieldValue
			.map(value => this.getTranslatedValue({ field, value }))
			.join(this.translateService.instant('others.comma_v4'));
	};

	dropDownListFormatValue = ({
		fieldValue,
		field,
	}: {
		fieldValue: ProfileTranslationPipe | ProfileTranslationPipe[];
		field: DynamicInput;
	}) => {
		if (Array.isArray(fieldValue)) {
			if (!fieldValue.length) {
				return DEFAULT_PROFILE_FIELD_VALUE;
			}
			return fieldValue
				.map(({ job_seeker }) => this.getTranslatedValue({ field, value: job_seeker }))
				.join(this.translateService.instant('others.comma_v4'));
		}

		return this.getTranslatedValue({
			field,
			value: fieldValue.job_seeker,
		});
	};

	getTranslatedValue = ({ field, value }: { field: DynamicInput; value: string }): string => {
		if (!value) {
			return DEFAULT_PROFILE_FIELD_VALUE;
		}
		const translationsPrefix = field?.config?.translationsPrefix || '';
		const translationKey = `${translationsPrefix}.${value}`;
		return this.translateService.instant(translationKey);
	};

	// submit skills modal data
	submitSkills(data: any): Observable<any> {
		data.skills.forEach((skill: any) => {
			skill.skill = skill.skill?.label || skill.skill;
		});
		return this.http.put(apiPaths.jobSeeker.submitSkills, data);
	}

	// submit professional information modal data
	submitProfessionalInformation(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.professionalInformation, data);
	}

	// submit personal information modal data
	submitPersonalInformation(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.personalInformation, data);
	}
	// submit general information modal data
	submitGeneralInformation(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.generalInformation, data);
	}

	updateCv({ fileKey }: { fileKey: string }): Observable<{}> {
		return this.http.put(apiPaths.jobSeeker.updateCv, { cv: { file: fileKey, default: true } });
	}

	// submit tags modal data
	submitTags(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.submitTags, data);
	}

	// submit certificates modal data
	submitCertificates(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.submitCertificates, data);
	}

	// submit education modal data
	submitEducation(data: { education_information: any[] }): Observable<any> {
		data.education_information = data.education_information.map((education: any) => {
			for (const [key, value] of Object.entries(education)) {
				if (education[key]?.year && education[key]?.month && education[key]?.day) {
					education[key] = yearMonthDay(value);
				}
			}
			return education;
		});
		return this.http.put(apiPaths.jobSeeker.educationInformation, data);
	}

	// submit work experiences modal data
	submitWorkExperiences(data: { work_experiences: any[] }): Observable<any> {
		data.work_experiences = data.work_experiences.map((experience: any) => {
			experience.start_date = yearMonthDay(experience.start_date);
			experience.end_date = yearMonthDay(experience.end_date);
			return experience;
		});
		return this.http.put(apiPaths.jobSeeker.workExperiences, data);
	}

	getProfileSchema(id: string): Observable<RegistrationForm> {
		return this.http.get(`${apiPaths.jobSeeker.profileSchema.replace('{id}', id)}`).pipe(
			map((result: any) => {
				return result;
			}),
		);
	}

	submitSummary(data: string): Observable<Profile> {
		return this.http.put<Profile>(apiPaths.jobSeeker.summary, data).pipe(
			map(result => {
				return result;
			}),
		);
	}

	updateCustomField(data: any): Observable<any> {
		return this.http.patch(apiPaths.jobSeeker.updateCustomField, data);
	}

	careerFairEventSignup(id: string, data: RegistrationFormStep): Observable<{ message: string }> {
		return this.http.post<{ message: string }>(apiPaths.jobSeeker.careerFairEventSignup.replace('{id}', id), data);
	}

	downloadORViewFile(fileKey: string): void {
		if (!isVideo(fileKey) && !isImage({ fileKey })) {
			this.filesService.openFile({ fileKey });
		} else {
			this.filesService.downloadFile({ fileKey });
		}
	}
	getUserProfilePicture(profilePictureUrl: string): Observable<{ sanitizedImg: SafeUrl; imgUrl: string }> {
		return this.filesService.getFile(profilePictureUrl).pipe(
			map(res => {
				const objectURL = URL.createObjectURL(res);
				return {
					sanitizedImg: this.sanitizer.bypassSecurityTrustUrl(objectURL),
					imgUrl: objectURL,
				};
			}),
		);
	}

	getRegistrationExtendedFields({
		registrationFormSteps,
	}: {
		registrationFormSteps: RegistrationFormStep[];
	}): RegistrationFormExtendedFields {
		const extendedFields: RegistrationFormExtendedFields = {};

		registrationFormSteps?.forEach(({ sections }) => {
			sections.map(({ fields }) => {
				fields.forEach(({ type, children, pre_defined, key }) => {
					if (type === COMPOSITE && pre_defined && children) {
						extendedFields[key] = children.filter(child => {
							return !child.pre_defined;
						});
					}
				});
			});
		});
		return extendedFields;
	}

	updateEducationInformation({
		candidate_id,
		education_information,
	}: {
		candidate_id: string;
		education_information: EducationInformation;
	}): Observable<{}> {
		return this.http.put(apiPaths.jobSeeker.educationInformationFromEasyApproval, {
			candidate_id,
			education_information,
		});
	}

	openCvConfirmationModal({ onSubmit }: { onSubmit: () => void }): void {
		this.profile().subscribe(data => {
			const modalReference = this.modalService.open(CvConfirmationModalComponent);
			modalReference.componentInstance.profile = data;
			modalReference.result
				.then(() => {
					onSubmit();
				})
				.catch(() => {});
		});
	}

	downloadJobSeekerCV({ cvs }: { cvs: ({ file: string; default: boolean } | string)[] }): void {
		const defaultCv = cvs.find(cv => typeof cv === 'object' && cv.default) as { file: string } | undefined;
		const fileKey = defaultCv?.file ?? (typeof cvs[0] === 'object' ? cvs[0]?.file : cvs[0]);

		if (fileKey) {
			this.filesService.openFile({ fileKey });
		} else {
			this.toastService.showToastMessage({
				message: this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'),
				isWarning: true,
			});
		}
	}

	// TODO: getAffectField its use also in hyr-registration-form-section-form We will remove it in hyr-registration-form-section-form
	getAffectField(targetInputId: string, registrationFormStep: any): any {
		let fieldIndex = -1;
		let subFieldIndex = -1;
		return registrationFormStep?.sections
			.map((section: RegistrationFormSection, sectionIndex: number) => {
				fieldIndex = section.fields.findIndex((field: DynamicInput) => {
					if (field?.children?.length) {
						subFieldIndex = field.children.findIndex((subField: DynamicInput) => {
							//HYR-9931 added key because id could be changed from backend  , this one is applied STC Client.
							return (subField._id || subField?.key) === targetInputId;
						});
					}
					//HYR-9931 added .key because the id could be changed from backend , this one is applied to STC Client. to add dependency for composites in onboarding stage
					return (field._id || field?.key) === targetInputId || subFieldIndex > -1;
				});
				return {
					fieldIndex,
					subFieldIndex,
					subField: section.fields[fieldIndex]?.children?.[subFieldIndex],
					field: section.fields[fieldIndex],
					sectionIndex,
				};
			})
			.filter(
				(targetFields: {
					sectionIndex: number;
					fieldIndex: number;
					subFieldIndex: number;
					field: DynamicInput;
				}) => {
					if (targetFields.subFieldIndex) {
						return (
							targetFields.sectionIndex !== -1 &&
							targetFields.fieldIndex !== -1 &&
							targetFields.subFieldIndex &&
							targetFields.field
						);
					} else {
						return targetFields.sectionIndex !== -1 && targetFields.fieldIndex !== -1 && targetFields.field;
					}
				},
			);
	}

	customFieldDependency({
		childField,
		registrationFormStep,
		profile,
	}: {
		childField: DynamicInput;
		registrationFormStep: RegistrationFormStep;
		profile: Profile;
	}): void {
		childField?.dependency?.forEach(({ affected_field, affecting_field_value, action, condition }) => {
			const targetFieldIndex = this.getAffectField(affected_field, registrationFormStep);
			if (!targetFieldIndex) {
				return;
			}
			const affectedTargetField =
				registrationFormStep?.sections[targetFieldIndex[0]?.sectionIndex]?.fields[
					targetFieldIndex[0].fieldIndex
				];
			if (!affectedTargetField) {
				return;
			}
			const affectingFieldTargetValueFromCustomField = profile.custom_fields?.[
				targetFieldIndex[0].field?.key
			]?.[0]?.[childField.key]?.toString();
			let affectingFieldTargetValue = '';
			if (childField.pre_defined) {
				// Handle pre-defined fields with two possible sources of value:
				// 1. Use the value from this.profile if available (submitted in the model).
				// 2. Otherwise, use the value from the registration form (affectingFieldTargetValueFromCustomField).
				affectingFieldTargetValue =
					this.profile?.[childField.key]?.toString() || affectingFieldTargetValueFromCustomField;
			} else {
				affectingFieldTargetValue = affectingFieldTargetValueFromCustomField;
			}
			if (affectedTargetField?.children?.[targetFieldIndex[0]?.subFieldIndex]) {
				let isHiddenByCompoField = false;
				if (condition === INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL) {
					const isValueIncluded = affecting_field_value.includes(affectingFieldTargetValue);
					if (action === INPUT_DEPENDENCY_ACTIONS.SHOW) {
						isHiddenByCompoField = !isValueIncluded;
					} else if (action === INPUT_DEPENDENCY_ACTIONS.HIDE) {
						isHiddenByCompoField = isValueIncluded;
					}
				}
				affectedTargetField.children[targetFieldIndex[0].subFieldIndex] = {
					...affectedTargetField.children[targetFieldIndex[0].subFieldIndex],
					isHiddenByCompoField,
				};
			}
		});
	}

	processFormSteps({
		steps,
		profile,
	}: {
		steps: RegistrationFormStep[];
		profile: Profile;
	}): {
		customSteps: RegistrationFormSection[][];
		allFieldsArray: DynamicInput[];
		extendedFields: Record<string, DynamicInput[]>;
	} {
		const allFieldsArray: DynamicInput[] = [];
		const extendedFields: Record<string, DynamicInput[]> = {};

		const customSteps = steps
			.map((step: RegistrationFormStep) => {
				return step.sections
					.map((section: RegistrationFormSection) => {
						const customFields: DynamicInput[] = [];

						section.fields.forEach((field: DynamicInput) => {
							if (!field?.children?.length) {
								allFieldsArray.push(field);
							} else {
								field.children.forEach(childField => {
									if (field?.type === COMPOSITE && childField?.pre_defined) {
										childField = {
											...childField,
											[childField.key]: profile[childField.key],
										};
									}
									allFieldsArray.push({ ...childField, sectionKey: field.key });
								});
							}

							if (field.type === COMPOSITE) {
								const customCompositeFields: DynamicInput[] = [];

								if (field.pre_defined && field.children) {
									extendedFields[field.key] = field.children.filter(
										(compositeField: DynamicInput) => !compositeField.pre_defined,
									);
								}

								if (field?.children) {
									field.children.forEach(childField => {
										this.customFieldDependency({
											childField,
											registrationFormStep: step,
											profile,
										});
									});
								}

								if (!field.pre_defined) {
									field.children?.forEach((compositeField: DynamicInput) => {
										const profileValue = profile[compositeField.key];
										if (!compositeField.pre_defined) {
											customCompositeFields.push(compositeField);
										} else if (
											profile &&
											((!profileValue && typeof profileValue !== 'boolean') ||
												(Array.isArray(profileValue) && !profileValue.length))
										) {
											profile[compositeField?.key] =
												profile[field?.key]?.[0]?.[compositeField?.key];
										}
									});

									field.children = customCompositeFields;

									if (field.children.length) {
										customFields.push(field);
										field.children.forEach(childField => {
											allFieldsArray.push({ ...childField, sectionKey: field.key });
										});
									}
								}
							} else if (!field.pre_defined) {
								customFields.push(field);
							}
						});

						section.fields = customFields;
						return section;
					})
					.filter((customSection: RegistrationFormSection) => customSection.fields?.length);
			})
			.filter(customSections => customSections.length);

		return { customSteps, allFieldsArray, extendedFields };
	}
}
