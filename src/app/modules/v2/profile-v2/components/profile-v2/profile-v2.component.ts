import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { COMPOSITE } from '@shared/constants/general';
import { Admin } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';
import { PublicAction } from '@shared/models/public-action-modal';
import {
	Schema,
	RegistrationForm,
	RegistrationFormStep,
	RegistrationFormSection,
	RegistrationFormExtendedFields,
} from '@shared/models/registration-form.model';
import { Tag } from '@shared/models/tag.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { ProfileSubmitModalComponent } from './profile-submit-modal/profile-submit-modal.component';
import { isObject } from '@shared/scripts/ng-select/value-utils';
import { USER_TYPES } from '@shared/constants/users';
import { Location } from '@angular/common';
import { ProfileSchemaService } from '@v2/profile-v2/schemas/profile-schema.service';
import { SchemaUtilsType } from '@shared/models/profile-schema-builder.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { AcceptProfileModalPayload } from '@shared/models/accept-profile-modal.model';
import { INPUT_DEPENDENCY_ACTIONS, INPUT_DEPENDENCY_CONDITIONS } from '@shared/constants/inputs';
import { objectDeepCopy } from '@shared/utilities/object';
@Component({
	selector: 'hyr-profile-v2',
	templateUrl: './profile-v2.component.html',
	styleUrls: ['./profile-v2.component.scss'],
})
export class ProfileV2Component implements OnInit {
	extendedFields: RegistrationFormExtendedFields = {};
	sharedProfileActionModal!: NgbModalRef;
	profile!: Profile;
	customSections: Schema[] = [];
	applicantObject!: Applicant;
	isLoading = false;
	canEdit = false;
	canShowInternalDatabaseSection = false;
	schema = this.profileSchemaService.getProfileSchema();
	editModal?: NgbModalRef;
	activeSectionIndex?: number;
	allFieldsArray: any[] = [];
	clonedApiResponse!: Profile;
	isCandidate = false;
	schemaUtils!: SchemaUtilsType;
	applicationId?: string;
	action?: string;
	approver?: Admin;
	websiteSettings!: WebsiteSettings;
	showBack = true;
	tagsNames: string[] = [];
	registrationFormFieldsMap?: Map<string, DynamicInput>;
	constructor(
		private route: ActivatedRoute,
		private candidateSearchService: CandidateSearchService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private profileService: ProfileService,
		private websiteSettingsService: WebsiteSettingsService,
		private applicationDetailService: ApplicationDetailService,
		private currentUser: CurrentUserService,
		private location: Location,
		private profileSchemaService: ProfileSchemaService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.showBack = window?.history?.state?.navigationId > 1;
		this.isCandidate = this.currentUser.getUserType() === USER_TYPES.JOB_SEEKER;
		this.schemaUtils = {
			apiCalls: {
				professionalInformation: (data: { [key: string]: string }, index: number) =>
					this.apiCallFunctionTemplate(
						'submitProfessionalInformation',
						'professional_experience',
						data,
						index,
					),
				personalInformation: (data: { [key: string]: string }, index: number) =>
					this.apiCallFunctionTemplate('submitPersonalInformation', 'personal_information_v2', data, index),
				workExperiences: (data: { [key: string]: { [key: string]: string }[] }, index: number) =>
					this.apiCallFunctionTemplate('submitWorkExperiences', 'work_experiences', data, index),
				education: (data: { [key: string]: { [key: string]: string }[] }, index: number) =>
					this.apiCallFunctionTemplate('submitEducation', 'education', data, index),
				certificates: (data: { [key: string]: { [key: string]: string }[] }, index: number) =>
					this.apiCallFunctionTemplate('submitCertificates', 'certificates', data, index),
				tags: (data: { tags: any }, index: number) => {
					const formattedTags: { tags: { name: string }[] } = { tags: [] };
					data.tags = [...data.tags, ...(this.profile.tags.filter(item => item.created_by_employer) || [])];
					formattedTags.tags = data.tags?.map((tag: Tag | { label: string }) => {
						if (isObject(tag) && 'label' in tag) {
							tag = tag as { label: string };
							return { name: tag.label };
						}
						if (isObject(tag) && 'name' in tag) {
							return { name: tag.name };
						}
						return { name: tag };
					});
					this.apiCallFunctionTemplate('submitTags', 'tags', formattedTags, index);
				},
				summary: (data: { [key: string]: string }, index: number) =>
					this.apiCallFunctionTemplate('submitSummary', 'summary', data, index),
				customSection: (data: { [key: string]: string }, index: number) =>
					this.apiCallFunctionTemplate('updateCustomField', 'other_information', data, index),
			},
			...this.profileService.getProfileSchemaUtils(),
		};
		const id = this.route.snapshot.params.id;
		this.applicationId = this.route.snapshot.queryParams.application;
		this.action = this.route.snapshot.queryParams.action;
		if (id) {
			this.loadCandidateData(id);
		} else {
			this.loadProfileData();
		}
		if (this.action) {
			this.loadActionDetails();
		}
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	loadProfileData = (): void => {
		this.profileService.profile().subscribe((data: Profile) => {
			Object.keys(data.custom_fields).forEach(key => {
				const customFieldValue = data.custom_fields[key];
				// If field value is array and first item contains job_seeker, then its a multi dropdown list
				if (Array.isArray(customFieldValue) && customFieldValue.length && customFieldValue[0].job_seeker) {
					data[key] = customFieldValue.map((fieldValueItem: DropdownItem) => fieldValueItem._id);
				}
			});
			this.profile = { ...JSON.parse(JSON.stringify(data)) };
			this.clonedApiResponse = JSON.parse(JSON.stringify(this.profile));
			// call dynamic registration form fields schema just for new dynamic reg forms
			if (data.registration_form?.dynamic_registration_form) {
				this.getRegistrationFormDetails(data.registration_form._id);
			}
			this.canEdit = true;
		});
	};

	loadActionDetails(): void {
		this.applicationDetailService.getSharedActionDetails(this.action || '').subscribe((data: PublicAction) => {
			this.approver = data.approver;
		});
	}

	// eslint-disable-next-line @typescript-eslint/no-shadow
	generateApplicantObject(profile: Profile): any {
		return {
			_id: profile?._id,
			jobseeker: profile,
		};
	}

	loadCandidateData(id: string): void {
		this.candidateSearchService.profile(id, this.action).subscribe(result => {
			this.profile = result;
			this.clonedApiResponse = JSON.parse(JSON.stringify(this.profile));
			this.generateTagsName();
			// call dynamic registration form fields schema just for new dynamic reg forms
			if (result.registration_form?.dynamic_registration_form) {
				this.getRegistrationFormDetails(result.registration_form._id);
			}
			this.applicantObject = this.generateApplicantObject(this.profile);
			this.canShowInternalDatabaseSection =
				!!this.websiteSettings.internal_database &&
				this.currentUser.hasPermission(ADMIN_ROLES.INTERNAL_DATABASE_VIEW_DETAILS);
		});
	}
	customFieldDependency({
		childField,
		registrationFormStep,
	}: {
		childField: DynamicInput;
		registrationFormStep: RegistrationFormStep;
	}): void {
		childField?.dependency?.forEach(({ affected_field, affecting_field_value, action, condition }) => {
			const targetFieldIndex = this.profileService.getAffectField(affected_field, registrationFormStep);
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
			const affectingFieldTargetValueFromCustomField = this.profile?.custom_fields?.[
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

	getRegistrationFormDetails(id: string): void {
		this.profileService.getProfileSchema(id).subscribe((data: RegistrationForm) => {
			this.allFieldsArray = [];
			const customSteps = data.steps
				.map((step: RegistrationFormStep) => {
					// generate array of custom field with custom composites and their children fields
					return step.sections
						.map((section: RegistrationFormSection) => {
							const customFields: DynamicInput[] = [];
							section.fields.forEach((field: DynamicInput) => {
								// get the composite if at least on of its children is custom
								if (!field?.children?.length) {
									this.allFieldsArray.push(field);
								} else {
									field.children.forEach(childField => {
										if (field?.type === COMPOSITE && childField?.pre_defined) {
											childField = {
												...childField,
												[childField.key]: this.profile[childField.key],
											};
										}
										this.allFieldsArray.push({ ...childField, sectionKey: field.key });
									});
								}
								if (field.type === COMPOSITE) {
									const customCompositeFields: DynamicInput[] = [];
									if (field.pre_defined && field.children) {
										this.extendedFields[field.key] = field.children.filter(
											(compositeField: DynamicInput) => {
												return !compositeField.pre_defined;
											},
										);
									}

									if (field?.children) {
										field.children?.forEach(childField => {
											this.customFieldDependency({
												childField,
												registrationFormStep: step,
											});
										});
									}
									if (!field.pre_defined) {
										field.children?.forEach((compositeField: DynamicInput) => {
											const profileValue = this.profile[compositeField.key];
											if (!compositeField.pre_defined) {
												customCompositeFields.push(compositeField);
											} else if (
												this.profile &&
												((!profileValue && typeof profileValue !== 'boolean') ||
													(Array.isArray(profileValue) && !profileValue?.length))
											) {
												this.profile[compositeField.key] = this.profile[field.key][0][
													compositeField.key
												];
												this.profile = { ...this.profile };
											}
										});
										field.children = customCompositeFields;
										if (field.children.length) {
											customFields.push(field);
											field.children.forEach(childField => {
												this.allFieldsArray.push({ ...childField, sectionKey: field.key });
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
						.filter((customSection: RegistrationFormSection) => {
							return customSection.fields?.length;
						});
				})
				.filter((customSection: RegistrationFormSection[]) => {
					return customSection.length;
				});
			// flatten all steps sections into one array
			this.customSections = [].concat.apply([], customSteps as any);
			this.clonedApiResponse = { ...this.profile };
			this.generateTagsName();
			this.registrationFormFieldsMap = this.profileSchemaService.generateRegistrationFormFieldsMap({
				registrationForm: this.profile.registration_form?.steps || [],
			});
			this.schema = this.profileSchemaService.getProfileSchema({
				isHiringProcessProfile: false,
				profileData: this.profile,
				extendedFields: this.extendedFields,
				pipeUtils: this.schemaUtils.pipe,
				registrationFormFieldsMap: this.registrationFormFieldsMap,
			});
		});
	}

	generateTagsName(): void {
		this.tagsNames = this.clonedApiResponse.tags.map(({ name }) => name);
	}

	openAcceptRejectModal(accept: boolean): void {
		const modalConfigInput = {
			labels: {
				modalTitle: '',
				textAreaLabel: '',
				confirmButtonLabel: 'talent_acquisition.save',
				cancelButtonLabel: 'talent_acquisition.cancel',
			},
			validation: {
				required: true,
				min: 10,
				max: 255,
			},
		};
		this.sharedProfileActionModal = this.modalService.open(
			accept ? AcceptProfileModalComponent : ReasonInputModalComponent,
		);
		const componentInstance = this.sharedProfileActionModal.componentInstance;

		if (accept) {
			componentInstance.enableCandidateSuggestedInterviewDates = this.websiteSettings?.enable_candidate_suggested_interview_dates;
			modalConfigInput.validation.required = this.websiteSettings?.acceptance_reason_required;
			componentInstance.isApproveReasonRequired = this.websiteSettings?.acceptance_reason_required;
			componentInstance.onAcceptReject = (result: AcceptProfileModalPayload) => {
				this.modalConfirmed(accept, result);
			};
		} else {
			modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
			modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
			modalConfigInput.validation.required = true;
			componentInstance.config = modalConfigInput;
			this.sharedProfileActionModal.result.then((result: AcceptProfileModalPayload) => {
				this.modalConfirmed(accept, result);
			});
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	setSharedProfileActionModalLoading({ isLoading }: { isLoading: boolean }) {
		this.sharedProfileActionModal.componentInstance.isLoading = isLoading;
	}

	modalConfirmed(accept: boolean, event: AcceptProfileModalPayload): void {
		if (!this.applicationId) {
			return;
		}
		this.setSharedProfileActionModalLoading({ isLoading: true });
		if (accept) {
			// accept
			this.talentAcquisitionService
				.acceptApplicant(
					this.applicationId,
					event.comment,
					{ dates: event.dates, timezone: event.timezone },
					this.approver?._id,
				)
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_accepted_successfully', {
						classname: 'bg-success text-light',
					});
					this.location.back();
				})
				.add(() => this.setSharedProfileActionModalLoading({ isLoading: false }));
		} else {
			// reject
			this.talentAcquisitionService
				.rejectApplicant(this.applicationId, event.comment, this.approver?._id)
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_rejected_successfully', {
						classname: 'bg-success text-light',
					});
					this.location.back();
				})
				.add(() => this.setSharedProfileActionModalLoading({ isLoading: false }));
		}
	}
	showToastMessage(sectionName: string): void {
		this.toastService.show('job_seeker.' + sectionName + '_update_success', {
			classname: 'bg-success text-light',
		});
	}
	openEditModal($event: { schema: Schema; index: number }): void {
		this.editModal = this.modalService.open(ProfileSubmitModalComponent, { size: 'xl' });
		this.editModal.componentInstance.schema = $event.schema;
		this.editModal.componentInstance.fields = {
			...JSON.parse(JSON.stringify(this.clonedApiResponse)),
			tags: this.tagsNames,
		};
		this.editModal.componentInstance.websiteSettings = this.websiteSettings;
		this.editModal.componentInstance.schemaUtils = this.schemaUtils.apiCalls;
		this.editModal.componentInstance.allFieldsInCustomSection = objectDeepCopy(this.allFieldsArray);
		this.editModal.componentInstance.isLoading = this.isLoading;
		this.editModal.componentInstance.submitButtonClicked.subscribe(
			(result: {
				formattedResponse: { [key: string]: { [key: string]: string }[] } | { [key: string]: string };
				apiCallKey: string;
			}) => {
				this.schemaUtils?.apiCalls?.[result?.apiCallKey](result?.formattedResponse, $event.index);
			},
		);
	}

	apiCallFunctionTemplate(apiName: string, messageName: string, data: unknown, index: number): void {
		this.profileService?.[apiName](data).subscribe(
			(userData: { full_name: string; middle_name: string }) => {
				this.showToastMessage(messageName);
				this.modalService.dismissAll();
				this.loadProfileData();
				this.isLoading = false;
				if (userData) {
					this.currentUserService.updateUserDataInLocalStorage(userData);
				}
				if (this.editModal) {
					this.editModal.componentInstance.isLoading = this.isLoading;
				}
				this.activeSectionIndex = index;
			},
			() => {
				this.isLoading = false;
				if (this.editModal) {
					this.editModal.componentInstance.isLoading = this.isLoading;
				}
			},
		);
	}

	actionLookup($event: { actionKey?: string; fileKey?: string }): void {
		this.schemaUtils?.actions?.[$event?.actionKey ?? '']?.($event?.fileKey);
	}

	profileUpdated(): void {
		this.isCandidate ? this.loadProfileData() : this.loadCandidateData(this.route.snapshot.params.id);
	}
}
