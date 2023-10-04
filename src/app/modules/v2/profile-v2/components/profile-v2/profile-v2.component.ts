import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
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
} from '@shared/models/registration-form.model';
import { Tag } from '@shared/models/tag.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { AgePipe } from '@shared/pipes/age.pipe';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { ProfileSubmitModalComponent } from './profile-submit-modal/profile-submit-modal.component';
import { Translation } from '@shared/models/translations.model';
import { isObject } from '@shared/scripts/ng-select/value-utils';
import { USER_TYPES } from '@shared/constants/users';
import { Location } from '@angular/common';
import { ProfileSchemaService } from '@v2/profile-v2/schemas/profile-schema.service';
@Component({
	selector: 'hyr-profile-v2',
	templateUrl: './profile-v2.component.html',
	styleUrls: ['./profile-v2.component.scss'],
})
export class ProfileV2Component implements OnInit {
	@Input() extendedFields: any = {};
	profile!: Profile;
	customSections: Schema[] = [];
	applicantObject!: Applicant;
	isLoading = false;
	canEdit = false;
	canShowInternalDatabaseSection = false;
	schema = this.profileSchemaService.getProfileSchema();
	editModal?: NgbModalRef;
	activeSectionIndex?: number = undefined;
	allFieldsArray: any[] = [];
	clonedApiResponse!: Profile;
	isCandidate?: boolean;
	schemaUtils = {
		apiCalls: {
			professionalInformation: (data: { [key: string]: string }, index: number) =>
				this.apiCallFunctionTemplate('submitProfessionalInformation', 'professional_information', data, index),
			personalInformation: (data: { [key: string]: string }, index: number) =>
				this.apiCallFunctionTemplate('submitPersonalInformation', 'personal_information', data, index),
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
				this.apiCallFunctionTemplate('submitSummary', 'other_information', data, index),
			customSection: (data: { [key: string]: string }, index: number) =>
				this.apiCallFunctionTemplate('updateCustomField', 'other_information', data, index),
		},
		pipe: {
			age: (data: string) => this.agePipe.transform(data),
			date: (key: string, field: any) => {
				if (key !== 'end_date') {
					return field?.[key]
						? this.localizedDate.transform([field?.[key]], 'mediumDate')
						: 'others.not_found';
				} else {
					if ((field?.currently_working || field.currently_studying) && field.start_date) {
						return 'others.present';
					}
					return field?.[key]
						? this.localizedDate.transform([field?.[key]], 'mediumDate')
						: 'others.not_found';
				}
			},
			language: (langs: [string | { language: unknown; level: string }]) => {
				let text = '';
				langs?.forEach((lang: any, index: number) => {
					text +=
						(index ? ', ' : '') +
						(lang?.language?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]
							?.job_seeker || lang?.language?.job_seeker) +
						' (' +
						this.translateService.instant('job_seeker.' + lang.level) +
						')';
				});
				return text || 'others.not_found';
			},
			text: (data: { translations: Translation; name: string }) => {
				return (
					data?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.job_seeker ||
					data?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.name ||
					data?.name ||
					data ||
					'others.not_found'
				);
			},
			booleanType: (data: boolean) => {
				return data
					? this.translateService.instant('job_seeker.yes')
					: this.translateService.instant('job_seeker.no');
			},
			rolesAndResponsibilities: (rolesAndResponsibilities: string[]) => {
				if (rolesAndResponsibilities.length === 1) {
					rolesAndResponsibilities[0] = rolesAndResponsibilities[0].replace(/^\s+|\s+$/g, '');
					return rolesAndResponsibilities[0].split('\n');
				} else if (rolesAndResponsibilities.length) {
					return rolesAndResponsibilities;
				}
				return 'others.not_found';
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
			downloadFile: (fileKey: string) => this.profileService.downloadORViewFile(fileKey, this.route, this.router),
		},
		changeApiValue: {
			tags: (value: Tag[]) => {
				if (value && value?.[0]?.hasOwnProperty('created_by_employer') && this.isCandidate !== undefined) {
					if (this.isCandidate) {
						return value.filter((item: Tag) => !item?.created_by_employer).map((item: any) => item.name);
					}
					return value.filter((item: Tag) => item?.created_by_employer).map((item: any) => item.name);
				}
				return value;
			},
		},
	};

	applicationId?: string;
	action?: string;
	approver?: Admin;
	websiteSettings!: WebsiteSettings;

	constructor(
		private route: ActivatedRoute,
		private candidateSearchService: CandidateSearchService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private profileService: ProfileService,
		private websiteSettingsService: WebsiteSettingsService,
		private applicationDetailService: ApplicationDetailService,
		private agePipe: AgePipe,
		private localizedDate: LocalizedDatePipe,
		private translateService: TranslateService,
		private currentUser: CurrentUserService,
		private tagsService: TagsService,
		private router: Router,
		private location: Location,
		private profileSchemaService: ProfileSchemaService,
	) {}

	ngOnInit(): void {
		this.isCandidate = this.currentUser.getUserType() === USER_TYPES.JOB_SEEKER;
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
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(websiteSettings => {
			this.websiteSettings = websiteSettings;
		});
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
			// call dynamic registration form fields schema just for new dynamic reg forms
			if (result.registration_form?.dynamic_registration_form) {
				this.getRegistrationFormDetails(result.registration_form._id);
			}
			this.applicantObject = this.generateApplicantObject(this.profile);
			this.canShowInternalDatabaseSection = !!this.websiteSettings.internal_database;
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
									this.allFieldsArray.push(field?.children);
								}
								if (field.type === COMPOSITE) {
									const customCompositeFields: DynamicInput[] = [];
									if (field.pre_defined) {
										this.extendedFields[field.key] = field?.children?.filter(
											(compositeField: DynamicInput) => {
												return !compositeField.pre_defined;
											},
										);
									}

									// this.extendedFields = { ...JSON.parse(JSON.stringify(this.extendedFields)) };
									if (!field.pre_defined) {
										field.children?.forEach((compositeField: DynamicInput) => {
											if (!compositeField.pre_defined) {
												customCompositeFields.push(compositeField);
											} else if (this.profile) {
												this.profile[compositeField.key] = this.profile[field.key][0][
													compositeField.key
												];
												this.profile = { ...this.profile };
											}
										});
										field.children = customCompositeFields;
										if (field.children.length) {
											customFields.push(field);
											this.allFieldsArray.push(field.children);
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
			this.allFieldsArray = [].concat.apply([], this.allFieldsArray);
		});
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
		let modalReference: NgbModalRef;
		if (accept) {
			modalReference = this.modalService.open(AcceptProfileModalComponent);
			modalConfigInput.validation.required = this.websiteSettings?.acceptance_reason_required;
			modalReference.componentInstance.isApproveReasonRequired = this.websiteSettings?.acceptance_reason_required;
		} else {
			modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
			modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
			modalConfigInput.validation.required = true;
			modalReference = this.modalService.open(ReasonInputModalComponent);
			modalReference.componentInstance.config = modalConfigInput;
		}
		modalReference.result.then((result: { comment: string; dates?: Date[]; timezone?: string }) => {
			// accept returns  event: {comment:string,dates?:Date[],timezone?:string}
			this.modalConfirmed(accept, result);
		});
	}

	modalConfirmed(accept: boolean, event: { comment: string; dates?: Date[]; timezone?: string }): void {
		if (accept && this.applicationId) {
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
				});
		} else if (this.applicationId) {
			// reject
			this.talentAcquisitionService
				.rejectApplicant(this.applicationId, event.comment, this.approver?._id)
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_rejected_successfully', {
						classname: 'bg-success text-light',
					});
					this.location.back();
				});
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
		this.editModal.componentInstance.fields = JSON.parse(JSON.stringify(this.clonedApiResponse));
		this.editModal.componentInstance.websiteSettings = this.websiteSettings;
		this.editModal.componentInstance.schemaUtils = this.schemaUtils.apiCalls;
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
			() => {
				this.showToastMessage(messageName);
				this.modalService.dismissAll();
				this.loadProfileData();
				this.isLoading = false;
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
