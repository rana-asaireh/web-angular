import { Injectable } from '@angular/core';
import {
	DOC_EXTENSIONS,
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	INPUT_BUILDER_TYPES,
	PDF_EXTENSIONS,
} from '@shared/constants/inputs';
import {
	CheckIfFieldIsShownType,
	JobSubmitField,
	JobSubmitPrimarySection,
	JobSubmitSchema,
	JobSubmitUtils,
	ORG_STRUCTURE_PREFIX,
	PrimaryFieldsGroups,
	SECTION_KEYS,
} from '@shared/models/job-submit.model';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { apiPaths } from '@shared/api-paths';
import { Observable, combineLatest, of } from 'rxjs';
import { JOB_POST_ITEM_ACTIONS, REQUISITION_TYPES } from '@shared/constants/jobs';
import { map, mergeMap, tap } from 'rxjs/operators';
import { SalaryRangeUnit, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { Level } from '@shared/models/org-structure';
import { DynamicInput, DynamicInputConfigs, Option } from '@shared/models/dynamic-input.model';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { JobTemplate } from '@shared/models/job-template.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { isNotNullable, objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { Stage, StagesList } from '@shared/models/stages.model';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import {
	FIELD_CUSTOMIZATION_TYPES,
	INACTIVE_INVIEWS_ACCOUNT,
	JOB_SUGGESTION_ACTION,
	REDIRECT_AFTER_TIME,
} from '@shared/constants/general';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import {
	FieldsTranslations,
	JobPost,
	JobPostGETModel,
	OrgStructure,
	UnitApprover,
} from '@shared/models/job-post.model';
import {
	BigFiveMapper,
	InviewsJob,
	InviewsSubscription,
	InviewsTargetedProfileGetModel,
	SelectedInviewsData,
} from '@shared/models/inviews.model';
import { City } from '@shared/models/countries-and-cities.model';
import { NAME_REGEX } from '@shared/constants/regex';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { TechnicalSettingsService } from '../../../../technical-settings/services/technical-settings.service';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobExtraFieldInput } from '@shared/models/job-extra-fields.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { InviewsService } from '@v2/inviews/services/inviews.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { removeAlpha } from '@shared/utilities/url';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import spacetime from 'spacetime';
@Injectable({
	providedIn: 'root',
})
export class JobSubmitV2Service {
	websiteSettings!: WebsiteSettings;
	formattedResponse: any;
	currentLang!: string;
	canEditHiringManagers = false;
	form = new FormGroup({});
	fixedStages: string[] = [];
	canEditApprovers = false;
	canEditRecruiters = false;
	canEditJobRequestTimeFrame = false;
	suggestedJob = JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION;
	isCreate = false;
	isEditOnBudgetedVacancies = false;
	isCopy = false;
	numberOfApplications = 0;
	isHiringManagerComment?: boolean;
	isPublish = false;
	canEditOnPublish = true;
	jobPost?: JobPostGETModel;
	selectedLanguage = '';
	currentUserLanguage = '';
	defaultLanguage = '';
	translations: FieldsTranslations = {};
	isDisabled = false;
	JOB_SUGGESTION_ACTION = JOB_SUGGESTION_ACTION;
	// This will store the number of in progress uploads (for extra fields)
	inProgressFileUploads = 0;
	isLoading = false;
	selectedInviewsData: SelectedInviewsData = { country: '', city: '', sector: '' };
	isInviewsExpired = false;
	isInviewsSuspended = false;
	isInviewsInActive = false;
	extraFieldsLimit = 100;
	visibilityFormStatusType?: string;
	visibilityFormStatus: { [key: string]: boolean } = {};
	requestJob = false;
	jobId = '';
	inviewsStages: JobSubmitField[] = [];
	stages: Stage[] = [];
	buttonInfoObject?: { label: string; actionName: string };
	jobExtraFields: JobExtraFieldInput[] = [];
	salaryScaleLevel: any[] = [];
	isSuperAdmin = false;
	isSiteEmployer = false;
	filterByOrg = false;
	canEditInviewsJobs = false;
	inviewsLanguages: any[] = [];
	inviewsJobs: InviewsTargetedProfileGetModel[] = [];
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private fb: FormBuilder,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		private technicalSettingsService: TechnicalSettingsService,
		private modalService: NgbModal,
		private inviewsService: InviewsService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private jobPostListService: JobPostListService,
		private localStorageService: LocalStorageService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private activeModal: NgbActiveModal,
	) {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isFullDetails = false;
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		if (this.websiteSettings?.inviews_settings?.enabled) {
			this.inviewsService.checkInviewsSubsicription().subscribe(
				(subscription: InviewsSubscription) => {
					this.checkInviewsSubscription(subscription);
				},
				(error: HttpErrorResponse) => {
					if (error?.error?.message === INACTIVE_INVIEWS_ACCOUNT) {
						this.isInviewsInActive = true;
					}
				},
			);
		}
		this.dictionaryLanguagesService.getDictionaryDefaultLanguage().subscribe(data => {
			this.defaultLanguage = data.abbreviation.toUpperCase();
			this.selectedLanguage = data.abbreviation.toUpperCase();
		});
	}
	initPermissions(): void {
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
		const isSuperAdminOrIsSiteEmployer =
			this.currentUserService.isSuperAdmin() || this.currentUserService.isSiteEmployer();
		this.canEditHiringManagers =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_HIRING_MANAGERS);
		this.canEditApprovers =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_APPROVERS);
		this.canEditRecruiters =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_RECRUITERS);
		this.canEditJobRequestTimeFrame = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_REQUEST_LIMIT_UPDATE);
		this.filterByOrg =
			this.websiteSettings.filter_by_org || this.websiteSettings.multi_employer_enabled
				? !this.isSiteEmployer
				: !this.isSuperAdmin;

		this.canEditInviewsJobs = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_INVIEWS_JOBS);
	}

	orgStructureList?: any;
	hiringManagerList?: Option[];
	approversList?: Option[];
	selectedOrgStructure?: any;
	orgStructureLevels?: Level[];
	editorConfig = {
		allowedContent: true,
		removeButtons: 'Subscript,Superscript,Source,About,SimpleImageUpload',
		autoGrow_minHeight: 250,
		autoGrow_maxHeight: 800,
		extraPlugins: ['pagebreak', 'bidi', 'font', 'justify', 'simpleImageUpload', 'autogrow'],
	};
	jobRequirements = new FormControl('');
	JobDescription = new FormControl('');
	isFullDetails = false;
	schema?: JobSubmitSchema;
	utils: JobSubmitUtils = {
		loadDropdownListOptions: ({
			apiKey,
			params,
			storeResponseInLocalKey,
			patchValueByDefault,
			key,
			form,
		}): Observable<unknown> => {
			return this.http
				.get<(PaginatedResponse & { docs: any[] }) | ElasticResponse>(apiKey, { params })
				.pipe(
					map(data => {
						if ('docs' in data && data?.docs?.length) {
							if (storeResponseInLocalKey) {
								this[storeResponseInLocalKey] = data?.docs;
							}
							if (patchValueByDefault && form && key) {
								form.patchValue({
									[key]: data?.docs?.map((d: { _id: string }) => {
										return d?._id;
									}),
								});
							}
							return {
								list: this.formatDynamicInputOptions({ list: data.docs }),
								nextPage: data.nextPage,
							};
						}
						if (Array.isArray(data)) {
							if (storeResponseInLocalKey) {
								this[storeResponseInLocalKey] = data;
							}
							if (patchValueByDefault && form && key) {
								form.patchValue({
									[key]: data?.map((d: { _id: string }) => {
										return d?._id;
									}),
								});
							}

							return { list: this.formatDynamicInputOptions({ list: data }), nextPage: undefined };
						}
						return [];
					}),
				);
		},

		loadFieldsDynamically: ({ apiKey, params, visibilityKey, storeResponseInLocalKey }): Observable<unknown> => {
			return this.http
				.get<any>(apiKey, { params })
				.pipe(
					map(data => {
						let formattedPayload: JobSubmitField[] = [];
						if (data?.docs?.length) {
							formattedPayload = data.docs.map((item: DynamicInput) => {
								return {
									...item,
									visibilityKey: visibilityKey || item.key,
									fieldClasses: 'd-block p-3 border h-100',
									config: {
										classes: 'col-lg-3',
									},
								};
							});
						}
						if (Array.isArray(data)) {
							this.salaryScaleLevel = data;
							data?.forEach((scaleLevel: SalaryScaleLevel) => {
								const schema: JobSubmitField = {
									key: `${scaleLevel.name}_${scaleLevel.order}`,
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: visibilityKey || scaleLevel.name,
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									label: scaleLevel.name,
									options: [],
									config: {
										classes: 'col-lg-3 ',
									},
								};
								scaleLevel.units.forEach((unit: SalaryRangeUnit, index: number) => {
									unit.name = unit.translations?.[this.currentLang]?.name;
									schema.options?.push({
										_id: `${unit._id || index}`,
										option: unit.name,
									});
								});

								formattedPayload.push(schema);
							});
						}
						if (storeResponseInLocalKey) {
							this[storeResponseInLocalKey] = formattedPayload;
						}
						return formattedPayload;
					}),
				);
		},
		checkIfFieldIsShown: ({ showWhenObject, form, permissionHandlerKey }): boolean => {
			let condition =
				!showWhenObject ||
				(showWhenObject &&
					this.checkSpecificFieldValueCase({
						showWhenObject,
						websiteSettings: this.websiteSettings,
						form,
					})) ||
				this.checkAnyFieldValueCase({ showWhenObject, websiteSettings: this.websiteSettings, form }) ||
				this.checkSettingsValueCase({ showWhenObject, websiteSettings: this.websiteSettings });
			if (permissionHandlerKey) {
				condition = condition && this.utils.hasPermissionHandler?.[permissionHandlerKey]();
			}
			return condition;
		},
		actionChanged: {
			orgStructure: ({ $event }) => {
				this.selectedOrgStructure = this.orgStructureList.find((orgs: { id: string }) => {
					return orgs.id === $event?.event?.id;
				});
				this.orgStructureLevels = this.selectedOrgStructure?.levels;
				this.loadOrgDependantSectionFields({
					sectionKey: SECTION_KEYS.ORG_STRUCTURE,
					onlyFirstFieldIsRequired: true,
					exists: false,
					isDisabled: true,
					prefix: ORG_STRUCTURE_PREFIX.ORG_STRUCTURE,
					actionChangedKey: 'orgUnitDropdownChanged',
				});

				if (!this.hiringManagerList?.length) {
					this.utils
						.loadDropdownListOptions({
							apiKey: `${apiPaths.admin.users.find}?role_key=${FIXED_ROLES_KEYS.HIRING_MANAGER}`,
							params: {
								status: 'active',
								...(this.filterByOrg && {
									name: 'org_structures',
									value: this.selectedOrgStructure._id,
								}),
							},
						})
						.subscribe((hiringMangers: { list: Option[]; next: number }) => {
							this.hiringManagerList = hiringMangers.list;
							this.loadOrgDependantSectionFields({
								sectionKey: SECTION_KEYS.HIRING_MANAGERS,
								options: this.hiringManagerList,
								prefix: ORG_STRUCTURE_PREFIX.HIRING_MANAGERS,
								exists: false,
								isDisabled: true,
								showAs: this.canEditHiringManagers ? 'input' : 'info',
							});
						});
				} else {
					this.loadOrgDependantSectionFields({
						sectionKey: SECTION_KEYS.HIRING_MANAGERS,
						options: this.hiringManagerList,
						prefix: ORG_STRUCTURE_PREFIX.HIRING_MANAGERS,
						exists: false,
						isDisabled: true,
						showAs: this.canEditHiringManagers ? 'input' : 'info',
					});
				}

				if (!this.approversList?.length) {
					this.utils
						.loadDropdownListOptions({
							apiKey: `${apiPaths.admin.users.list}`,
							params: { status: 'active' },
						})
						.subscribe((approvers: { list: Option[]; next: number }) => {
							this.approversList = approvers.list;
							this.loadOrgDependantSectionFields({
								sectionKey: SECTION_KEYS.APPROVERS,
								options: this.approversList,
								prefix: ORG_STRUCTURE_PREFIX.APPROVERS,
								exists: false,
								isDisabled: true,
								showAs: this.canEditApprovers ? 'input' : 'info',
							});
						});
				} else {
					this.loadOrgDependantSectionFields({
						sectionKey: SECTION_KEYS.APPROVERS,
						options: this.approversList,
						prefix: ORG_STRUCTURE_PREFIX.APPROVERS,
						exists: false,
						isDisabled: true,
						showAs: this.canEditApprovers ? 'input' : 'info',
					});
				}
			},
			orgStructureUnit: ({ $event, form }: { $event: any; form: FormGroup }) => {
				const index = this.orgStructureLevels?.findIndex(orgLevel => {
					return orgLevel.name === $event?.input?.label;
				});
				if (
					index !== undefined &&
					this.orgStructureLevels &&
					index >= 0 &&
					index < this.orgStructureLevels?.length &&
					this.orgStructureLevels?.[index + 1]
				) {
					form.controls?.['org_structure_' + this.orgStructureLevels[index + 1]]?.disable();
				}
			},
			jobRequirementsChanged: ({ $event }: { $event: string }) => {
				this.jobRequirements.setValue($event);
			},
			jobDescriptionChanged: ({ $event }: { $event: string }) => {
				this.JobDescription.setValue($event);
			},
			jobTemplateChanged: ({
				$event,
				form,
			}: {
				$event: { event: { id: string; input: InputBase<Dropdown> }; input: DynamicInput };
				form: FormGroup;
			}) => {
				const formValues: { [key: string]: string | string[] } = {};
				const ignoreList = ['_v', 'created_by', 'updated_at', 'title'];
				this.utils.actionHandler.ShowFullDetails();
				this.http.get<JobTemplate>(`${apiPaths.admin.jobTemplates.get}/${$event.event.id}`).subscribe(data => {
					Object.entries(data).forEach(([key, value]) => {
						if (!ignoreList.includes(key)) {
							formValues[key] = '';
							if (Array.isArray(value)) {
								formValues[key] = [];
								const fieldSchema = this.getField({ fieldKey: key });
								if (fieldSchema) {
									// value?.forEach(val => {
									// 	// fieldSchema.options?.unshift({ _id: val._id, option: val?.job_post });
									// });
									if (value.length) {
										formValues[key] = value.map(val => val._id);
									}
								}
							} else if (typeof value === 'object' && isNotNullable(value)) {
								formValues[key] = value._id;
							} else {
								formValues[key] = value;
							}
						}
					});
					formValues.title = data.job_title || '';
					form.patchValue(formValues);
				});
			},
			stageTemplateChanged: ({
				$event,
				form,
			}: {
				$event: { event: { id: string; input: InputBase<Dropdown> }; input: DynamicInput };
				form: FormGroup;
			}) => {
				this.inviewsStages = [];
				this.http
					.get<StagesList>(apiPaths.admin.stagesBuilder.stagesList, {
						params: { template: $event.event.id, sort: 'order:asc', limit: 4000 },
					})
					.subscribe(stages => {
						const stageSchema = this.getField({ fieldKey: 'stages' });

						if (stageSchema) {
							this.stages = stages.docs;
							stageSchema.options = stages.docs?.map(stage => {
								if (stage.fixed) {
									this.fixedStages.push(stage._id);
								}
								return {
									_id: stage._id,
									option: stage.name,
									disabled: stage.fixed,
								};
							});
							this.utils.actionHandler.checkForInviewsStage({ stages: stages.docs });
							form.patchValue({
								[stageSchema.key]: stages.docs?.map(stage => {
									return stage._id;
								}),
							});
						}
					});
			},
			stagesChanged: () => {
				this.utils.actionHandler.checkForInviewsStage({ stages: this.stages });
				this.selectedInviewsData = {
					city: this.selectedInviewsData.city,
					country: this.selectedInviewsData.country,
					sector: this.selectedInviewsData.sector,
				};
			},
			orgUnitDropdownChanged: ({ $event }) => {
				const index = this.orgStructureLevels?.findIndex((levels: any) => {
					return levels.name === $event.input.label;
				});
				if (index !== undefined && index >= 0) {
					const unitSchema = this.getField({
						fieldKey: `${ORG_STRUCTURE_PREFIX.ORG_STRUCTURE}_${this.orgStructureLevels?.[index + 1]?.name}`,
					});
					if (unitSchema) {
						unitSchema.config = { ...unitSchema.config, isDisabled: false };
					}
					const hiringManagerSchema = this.getField({
						fieldKey: `${ORG_STRUCTURE_PREFIX.HIRING_MANAGERS}_${this.orgStructureLevels?.[index]?.name}`,
					});
					if (hiringManagerSchema) {
						hiringManagerSchema.config = { ...hiringManagerSchema.config, isDisabled: false };
					}
					const approverSchema = this.getField({
						fieldKey: `${ORG_STRUCTURE_PREFIX.APPROVERS}_${this.orgStructureLevels?.[index]?.name}`,
					});

					if (approverSchema) {
						approverSchema.config = { ...approverSchema.config, isDisabled: false };
					}
				}
			},
			numberOfVacanciesChanged: ({ form, type }) => {
				const schema = this.getField({ fieldKey: 'applicants_names' });
				if (schema) {
					type === 'inputIncremented'
						? this.utils.composite.addControlToFormArray({
								schema,
								form: form?.controls?.applicants_names as FormArray,
						  })
						: this.utils.composite.removeControlToFormArray({
								form: form?.controls?.applicants_names as FormArray,
						  });
				}
			},
			languagesChanged: $event => {
				const language = $event.$event;
				if (language !== this.defaultLanguage) {
					this.form.get('title')?.setValidators(Validators.maxLength(256));
				} else {
					this.form.get('title')?.setValidators([Validators.required, Validators.maxLength(256)]);
				}
				this.form.get('title')?.updateValueAndValidity();
				this.generateTranslations();
				this.selectedLanguage = language?.toUpperCase();
				this.form.patchValue({
					title: this.translations[this.selectedLanguage]?.title,
					job_description: this.translations[this.selectedLanguage]?.job_description,
					job_requirements: this.translations[this.selectedLanguage]?.job_requirements,
				});
			},
			jobTypeDropdownChanged: $event => {
				const currentOption = $event.$event.event.input.options.find(
					(item: any) => item.key === $event.$event.event.id,
				);
				if (currentOption) {
					$event.$event.input.config.currentOption = currentOption;
				}
			},
			updateInviewsFields: $event => {
				this.selectedInviewsData[$event.$event.event.input.key] = this.inviewsJobs.find(
					job => job._id === $event.$event.event.id,
				) as InviewsTargetedProfileGetModel;
				const index = this.inviewsJobs.findIndex(item => item._id === $event.$event.event.id);
				const option = this.inviewsJobs?.[index];
				if (option) {
					option.disabled = true;
				}
				this.utils.actionHandler.checkForInviewsStage({ stages: this.stages });
			},
		},
		hasPermissionHandler: {
			showJobSubmitButtons: () => {
				return (
					!(this.isDisabled && this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION) &&
					this.selectedLanguage === this.defaultLanguage
				);
			},
			showFullDetailsButton: () => {
				return !this.isFullDetails;
			},
			isFullDetails: (): boolean => {
				return this.isFullDetails;
			},
			jobRequestLimitation: () => {
				return this.canEditJobRequestTimeFrame && this.suggestedJob !== JOB_SUGGESTION_ACTION.SUGGEST_JOB;
			},
			salaryScaleLevels: (): boolean => {
				return this.suggestedJob !== JOB_SUGGESTION_ACTION.SUGGEST_JOB && this.isFullDetails;
			},
			recruiter: () => {
				return this.suggestedJob !== JOB_SUGGESTION_ACTION.SUGGEST_JOB;
			},
			internalHiring: () => {
				return this.isFullDetails && this.currentUserService.isDefaultSystem();
			},
			stageTemplate: () => {
				return this.websiteSettings.stage_templates_enabled;
			},
			benefitsSection: () => {
				return this.suggestedJob !== JOB_SUGGESTION_ACTION.SUGGEST_JOB && this.isFullDetails;
			},
			contractType: () => {
				return this.isFullDetails && this.websiteSettings.enable_contract_type;
			},
			contractPeriod: () => {
				const contract = (this.getField({ fieldKey: 'job_type' })?.config?.currentOption as {
					key: string;
					value: string;
				})?.value
					?.toLowerCase()
					.includes('contract');
				return this.isFullDetails && contract;
			},
			monthlySalaryRange: () => {
				return (
					this.websiteSettings.hide_salary_scale &&
					this.currentUserService?.isHiringManager() &&
					!this.currentUserService?.isRecruiter() &&
					!this.isSuperAdmin &&
					!this.isSiteEmployer
				);
			},
			nominee: () => {
				return (
					!!(
						(!this.jobPost && this.websiteSettings?.show_nominee_section) ||
						(this.websiteSettings?.show_nominee_section && this.isCopy) ||
						(this.jobPost?.show_nominee_section && !this.isCopy)
					) && this.isFullDetails
				);
			},
		},

		actionHandler: {
			ShowFullDetails: () => {
				this.isFullDetails = true;
				this.addJobDescriptionAndJobRequirementsToForm();
			},
			checkForInviewsStage: ({ stages }: { stages: Stage[] }) => {
				this.inviewsStages = [];
				stages?.forEach(stage => {
					if (stage?.actions?.[0]?.name === STAGE_ACTIONS.INVIEWS) {
						this.inviewsStages.push(...this.generateInviewsPrimaryFields({ stage }));
					}
				});

				const fieldGroup = this.getSection({ sectionKey: 'inviews' });

				if (fieldGroup) {
					fieldGroup.primaryFields = [...this.inviewsStages];
				}
			},
		},

		hasEditHandler: {
			stageTemplate: () => {
				return (!!this.numberOfApplications && !this.isCopy) || !this.canEditOnPublish;
			},
			requisitionForm: () => {
				return this.isDisabled || (this.isPublish && !this.canEditOnPublish);
			},
			jobCode: ({ form }) => {
				return form?.value.job_template && this.websiteSettings.template_job_code_immutable;
			},
			inviews: () => {
				return (
					!this.canEditInviewsJobs ||
					(!!this.numberOfApplications && !!!this.isCopy) ||
					this.isDisabled ||
					(this.isPublish && !this.canEditOnPublish)
				);
			},
		},
		composite: {
			addControlToFormArray: ({ schema, form, answer }) => {
				const formArrayControls = {};

				schema?.children?.forEach(child => {
					if (child.children?.length) {
						child?.children?.forEach(subChild => {
							formArrayControls[`${subChild.key}`] = [
								answer || '',
								subChild.validations?.exists ? Validators.required : '',
							];
						});
					} else {
						formArrayControls[child.key] = [
							answer || '',
							child.validations?.exists ? Validators.required : '',
						];
					}
				});
				form.push(this.fb.group(formArrayControls));
			},
			removeControlToFormArray: ({ form, index }) => {
				if (index) {
					return form.removeAt(index);
				}
				form.removeAt(form.length - 1);
			},
		},
		actionCleared: {
			stageTemplateChanged: () => {
				this.form.controls?.stages?.reset();
				this.utils.actionHandler.checkForInviewsStage({ stages: [] });
				const stageSchema = this.getField({ fieldKey: 'stages' });
				if (stageSchema) {
					stageSchema.options = [];
				}
			},
			orgUnitDropdownChanged: $event => {
				let index = this.orgStructureLevels?.findIndex((levels: any) => {
					return levels.name === $event.input.label;
				});

				if (index !== undefined && index >= 0 && this.orgStructureLevels) {
					for (index; index < this.orgStructureLevels?.length; index++) {
						const unitSchema = this.getField({
							fieldKey: `${ORG_STRUCTURE_PREFIX.ORG_STRUCTURE}_${
								this.orgStructureLevels?.[index + 1]?.name
							}`,
						});
						if (unitSchema) {
							unitSchema.config = { ...unitSchema.config, isDisabled: true };
							this.form.patchValue({
								[unitSchema?.key]: null,
							});
						}
						const hiringManagerSchema = this.getField({
							fieldKey: `${ORG_STRUCTURE_PREFIX.HIRING_MANAGERS}_${this.orgStructureLevels?.[index]?.name}`,
						});
						if (hiringManagerSchema) {
							hiringManagerSchema.config = { ...hiringManagerSchema.config, isDisabled: true };
							this.form.patchValue({
								[hiringManagerSchema?.key]: null,
							});
						}
						const approverSchema = this.getField({
							fieldKey: `${ORG_STRUCTURE_PREFIX.APPROVERS}_${this.orgStructureLevels?.[index]?.name}`,
						});

						if (approverSchema) {
							approverSchema.config = { ...approverSchema.config, isDisabled: true };
							this.form.patchValue({
								[approverSchema?.key]: null,
							});
						}
					}
				}
			},
			updateInviewsFields: $event => {
				const index = this.inviewsJobs.findIndex(
					item =>
						item._id ===
						(this.selectedInviewsData[$event.event.input.key] as InviewsTargetedProfileGetModel)?._id,
				);
				const option = this.inviewsJobs?.[index];
				if (option) {
					option.disabled = false;
				}
				delete this.selectedInviewsData[$event.event.input.key];
				this.utils.actionHandler.checkForInviewsStage({ stages: this.stages });
			},
		},
		checkVisibilityStatus: ({ fieldKey }) => {
			if (!fieldKey) {
				return true;
			}
			return this.visibilityFormStatus?.[fieldKey];
		},
	};

	checkSpecificFieldValueCase({ showWhenObject, form }: CheckIfFieldIsShownType): boolean {
		return !!(
			showWhenObject?.dependOn === 'specificFieldValue' &&
			showWhenObject.affectingFieldKeyIs &&
			showWhenObject.affectingFieldValueInclude?.includes(`${form.value?.[showWhenObject.affectingFieldKeyIs]}`)
		);
	}

	checkAnyFieldValueCase({ showWhenObject, form }: CheckIfFieldIsShownType): boolean {
		return !!(
			showWhenObject?.dependOn === 'anyFieldValue' &&
			showWhenObject.affectingFieldKeyIs &&
			form.value?.[showWhenObject.affectingFieldKeyIs]
		);
	}

	checkSettingsValueCase({ showWhenObject, websiteSettings }: Omit<CheckIfFieldIsShownType, 'form'>): boolean {
		return !!(
			showWhenObject?.dependOn === 'settings' &&
			showWhenObject.affectingFieldKeyIs &&
			websiteSettings?.[showWhenObject.affectingFieldKeyIs]
		);
	}

	loadOrgDependantSectionFields({
		sectionKey,
		options,
		onlyFirstFieldIsRequired,
		exists,
		isDisabled,
		prefix,
		actionChangedKey,
		showAs,
		hasVisibilityOption,
	}: {
		sectionKey: string;
		options?: Option[];
		exists?: boolean;
		isDisabled: boolean;
		prefix: string;
		onlyFirstFieldIsRequired?: boolean;
		actionChangedKey?: string;
		showAs?: 'input' | 'info';
		hasVisibilityOption?: boolean;
	}): void {
		this.schema?.mainSection.forEach((section: JobSubmitPrimarySection) => {
			section.primaryFieldsGroups.forEach((fieldGroup: PrimaryFieldsGroups) => {
				if (fieldGroup.key === sectionKey) {
					fieldGroup.primaryFields = [];
					this.selectedOrgStructure?.levels?.forEach((level: Level, index: number) => {
						fieldGroup.primaryFields.push(
							this.getItems({
								prefix,
								level,
								showAs,
								options,
								exists: onlyFirstFieldIsRequired ? index === 0 : exists,
								isDisabled: onlyFirstFieldIsRequired ? index !== 0 : isDisabled,
								hasVisibilityOption,
								actionChangedKey,
							}),
						);
					});
				}
			});
		});
	}

	private getItems({
		options,
		exists,
		prefix,
		isDisabled,
		actionChangedKey,
		showAs,
		level,
		answer,
		config,
		hasVisibilityOption,
	}: {
		options?: Option[];
		exists?: boolean;
		prefix: string;
		actionChangedKey?: string;
		showAs?: 'input' | 'info';
		level: Level;
		isDisabled?: boolean;
		config?: DynamicInputConfigs;
		answer?: string[];
		hasVisibilityOption?: boolean;
	}) {
		const schema: JobSubmitField = {
			key: `${prefix}_${level.name}`,
			showAs,
			label: level.name,
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: options ?? this.formatDynamicInputOptions({ list: level.units }),
			config: {
				classes: 'col-lg-3',
				isDisabled,
				hideTopLabel: hasVisibilityOption,
				...config,
			},
			hasVisibilityOption,
			answer,
			visibilityKey: 'org_structure',
			validations: {
				exists,
			},
			actionChangedKey,
		};

		return schema;
	}

	formatDynamicInputOptions({ list }: { list: any }): any[] {
		return list?.map((docItem: any, index: number) => {
			return {
				_id: `${docItem.id || docItem._id || index}`,
				option:
					docItem?.tranlsations?.[this.currentLang]?.name ||
					docItem?.full_name ||
					docItem?.title ||
					docItem?.name,
				disabled: docItem?.fixed || docItem?.disabled || false,
				details: docItem,
			};
		});
	}

	getField({ fieldKey }: { fieldKey: string }): DynamicInput | undefined {
		let wantedField: DynamicInput | undefined;

		this.schema?.mainSection.forEach((section: JobSubmitPrimarySection) => {
			section.primaryFieldsGroups.forEach((fieldGroup: PrimaryFieldsGroups) => {
				// @ts-ignore
				fieldGroup.primaryFields.forEach(field => {
					if (fieldKey === field.key) {
						wantedField = field;
						return wantedField;
					}
				});
			});
		});
		return wantedField;
	}

	getSection({ sectionKey }: { sectionKey: string }): PrimaryFieldsGroups | undefined {
		let wantedField: PrimaryFieldsGroups | undefined;

		this.schema?.mainSection.forEach((section: JobSubmitPrimarySection) => {
			// @ts-ignore
			section.primaryFieldsGroups.forEach((fieldGroup: PrimaryFieldsGroups) => {
				if (sectionKey === fieldGroup.key) {
					wantedField = fieldGroup;
					return wantedField;
				}
			});
		});
		return wantedField;
	}

	assignSuggestedJob({ activatedRoute }: { activatedRoute: ActivatedRoute }) {
		this.suggestedJob =
			activatedRoute?.snapshot?.url[0]?.path === 'suggest-vacancy'
				? activatedRoute?.snapshot?.params.id
					? JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB
					: JOB_SUGGESTION_ACTION.SUGGEST_JOB
				: JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION;
	}

	checkJobType({ queryStrings }: { queryStrings?: Params }) {
		this.isCopy = queryStrings?.requisition_type;
		if (this.jobId && queryStrings) {
			this.isEditOnBudgetedVacancies = queryStrings.requestJob !== undefined;
			this.requestJob = queryStrings.requestJob !== 'false' && queryStrings.requestJob !== undefined;
			this.isPublish = queryStrings.publish === 'true';
		} else {
			this.isCreate = true;
			this.isDisabled = false;
		}
	}

	loadData({ queryParams, jobId }: { queryParams: Params; jobId: string }): Observable<unknown> {
		return this.http.get<JobPostGETModel>(apiPaths.admin.jobPosting.getItem.replace('{job_post_id}', jobId)).pipe(
			mergeMap(response => {
				this.isFullDetails = !!response.extra_details || queryParams?.publish === 'true';
				this.jobPost = response;
				this.selectedInviewsData.country = this.jobPost?.extra_details?.job_country.inviews_id ?? '';
				this.selectedInviewsData.city = this.jobPost?.extra_details?.job_city?.[0]?.inviews_id ?? '';
				this.selectedInviewsData.sector = this.jobPost?.extra_details?.sector?.inviews_id ?? '';
				this.stages = this.jobPost?.stages_clone;
				if (this.jobPost?.basic_details?.org_structure) {
					return this.http
						.get(
							apiPaths.admin.orgStructure.getItem.replace(
								'{id}',
								this.jobPost.basic_details.org_structure._id as string,
							),
						)
						.pipe(
							tap(data => {
								this.selectedOrgStructure = data;
								this.orgStructureLevels = this.selectedOrgStructure.levels;
								this.loadSchema();
								this.addJobDescriptionAndJobRequirementsToForm();
							}),
						);
				} else {
					this.loadSchema();
					this.addJobDescriptionAndJobRequirementsToForm();
					return of(response);
				}
			}),
		);
	}
	addJobDescriptionAndJobRequirementsToForm() {
		this.form.addControl('job_requirements', this.jobRequirements);
		this.form.addControl('job_description', this.JobDescription);
		this.form.patchValue({
			job_requirements: this.jobPost?.extra_details?.job_requirements,
			job_description: this.jobPost?.extra_details?.job_description,
		});
	}

	setJobId({ jobId }: { jobId: string }) {
		this.jobId = jobId;
	}

	loadDependent({ queryParams }: { queryParams: Params }) {
		if (this.jobPost) {
			this.translations = this.jobPost.translations || {};

			this.isDisabled = !!(
				this.currentUserService.isHiringManager() &&
				!this.currentUserService.isSuperAdmin() &&
				!this.currentUserService.isSiteEmployer() &&
				!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) &&
				(!this.websiteSettings?.edit_job_on_request ||
					this.jobPost?.latest_status?.status?.name?.includes('Published')) &&
				this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION &&
				((this.isEditOnBudgetedVacancies && !this.currentUserService.isRecruiter()) ||
					this.requestJob ||
					(!this.isPublish && this.jobPost?.latest_status))
			);
			this.isPublish = queryParams.queryParams?.publish === 'true';
		}
	}

	loadSchema(): JobSubmitSchema {
		this.schema = {
			languages: {
				key: 'languages',
				type: 'languages',
				label: '',
				config: {
					classes: 'bg-primary-5 col-12 mb-3 py-3 d-flex px-0',
				},
				actionChangedKey: 'languagesChanged',
			},

			mainSection: [
				{
					title: 'Job Information',
					classes: 'col-12',
					style: '',
					primaryFieldsGroups: [
						{
							title: '',
							classes: '',

							primaryFields: [
								// extends dynamic inputs

								{
									config: {
										hideTopLabel: false,
										classes: 'col-lg-4 col-xxl-3',
									},
									key: 'job_template', //should be typical to backend key
									label: 'man_power_plan.job_templates',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									options: this.formatDropdownAnswer({
										condition: !!this.jobPost?.job_template,
										answerId: this.jobPost?.job_template?._id,
										answerLabel: this.jobPost?.job_template?.title,
									}),
									dropdownListApiKey: {
										apiKey: apiPaths.admin.jobTemplates.get,
										lastPageScrolledTo: 1,
									},
									answer: [`${this.jobPost?.job_template?._id || ''}`],
									actionChangedKey: 'jobTemplateChanged',
									visibilityKey: 'job_template',
								},
								{
									key: 'job_code',
									label: 'man_power_plan.job_code',
									visibilityKey: 'job_code',
									type: INPUT_BUILDER_TYPES.TEXT_INPUT,
									validations: {
										exists: true,
									},
									config: {
										classes: 'col-lg-4 col-xxl-3',
									},
									answer: [`${this.jobPost?.job_code || ''}`],
									hasPermissionToEdit: 'jobCode',
								},
								{
									key: 'title',
									label: 'man_power_plan.job_title',
									type: INPUT_BUILDER_TYPES.TEXT_INPUT,
									validations: {
										exists: true,
									},
									config: {
										classes: 'col-lg-4 col-xxl-3',
									},
									visibilityKey: 'title',
									answer: [`${this.jobPost?.basic_details.title || ''}`],
								},
								{
									key: 'org_structure',
									label: 'man_power_plan.org_structure',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									visibilityKey: 'org_structure',
									actionChangedKey: 'orgStructure',
									dropdownListApiKey: {
										apiKey: apiPaths.admin.orgStructure.currentUser,
										storeResponseInLocalKey: 'orgStructureList',
										searchKey: 'search',
										lastPageScrolledTo: 1,
									},
									options: this.formatDropdownAnswer({
										condition: !!this.selectedOrgStructure,
										answerId: this.selectedOrgStructure?._id,
										answerLabel: this.selectedOrgStructure?.name,
									}),
									answer: [`${this.selectedOrgStructure?._id || ''}`],
									validations: {
										exists: true,
									},
									config: {
										classes: 'col-lg-4 col-xxl-3',
									},
								},
								{
									key: 'number_of_vacancies',
									visibilityKey: 'number_of_vacancies',
									label: 'man_power_plan.number_of_vacancies',
									type: INPUT_BUILDER_TYPES.TEXT_INPUT,
									validations: {
										exists: true,
										isFloat: true,
										min: 1,
									},
									config: {
										classes: 'col-lg-4 col-xxl-3',
									},
									answer: [
										`${
											this.jobPost?.basic_details?.number_of_vacancies ||
											this.websiteSettings?.number_of_vacancies ||
											[]
										}`,
									],
								},
								{
									key: 'budgeted',
									visibilityKey: 'budgeted',
									label: 'budgeted',
									type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
									validations: {
										exists: true,
										isFloat: true,
									},
									answer: [`${this.jobPost?.basic_details?.budgeted ?? ''}`],
									config: {
										translationsPrefix: 'man_power_plan',
										values: [
											{ value: 'true', label: 'yes' },
											{ value: 'false', label: 'no' },
										],

										classes: 'col-lg-4 col-xxl-3',
									},
								},
							],
						},
						{
							title: 'man_power_plan.job_request_limitation_title',
							classes: '',
							hasPermissionToShow: 'jobRequestLimitation',

							primaryFields: [
								// extends dynamic inputs
								{
									visibilityKey: 'jobRequestLimited',
									key: 'isJobRequestLimited',
									label: 'man_power_plan.is_job_request_limited',
									value: false,
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
									config: {
										hideTopLabel: true,
										isSwitch: true,
										switchSize: 'sm',
										classes: 'col-12',
									},
								},
								{
									visibilityKey: 'jobRequestLimited',

									key: 'jobRequestStartDate',
									label: 'man_power_plan.from',
									answer: [`${this.jobPost?.basic_details?.job_request_limited?.from || ''}`],
									value: false,
									showWhen: {
										dependOn: 'specificFieldValue',
										affectingFieldKeyIs: 'isJobRequestLimited',
										affectingFieldValueInclude: ['true'],
									},
									type: INPUT_BUILDER_TYPES.DATE,
									config: {
										classes: 'col-lg-3',
									},
								},
								{
									visibilityKey: 'jobRequestLimited',

									key: 'jobRequestEndDate',
									label: 'man_power_plan.to',
									answer: [`${this.jobPost?.basic_details?.job_request_limited?.to || ''}`],
									value: false,
									type: INPUT_BUILDER_TYPES.DATE,
									config: {
										classes: 'col-lg-3',
									},
									showWhen: {
										dependOn: 'specificFieldValue',
										affectingFieldKeyIs: 'isJobRequestLimited',
										affectingFieldValueInclude: ['true'],
									},
								},
							],
						},
						{
							title: 'man_power_plan.org_structure',
							classes: '',
							key: SECTION_KEYS.ORG_STRUCTURE,
							hasPermissionToShow: 'isFullDetails',

							showWhen: {
								dependOn: 'anyFieldValue',
								affectingFieldKeyIs: 'org_structure',
							},
							primaryFields:
								this.selectedOrgStructure?.levels?.map((level: any, index: number) => {
									return this.getItems({
										prefix: ORG_STRUCTURE_PREFIX.ORG_STRUCTURE,
										level,
										showAs: 'input',
										options: this.formatDropdownAnswer({
											condition: !!this.jobPost?.basic_details?.org_structure_units?.[index],
											answerId: this.jobPost?.basic_details?.org_structure_units?.[index]?._id,
											answerLabel:
												this.jobPost?.basic_details?.org_structure_units?.[index]
													?.translations?.[this.currentLang]?.name ||
												this.jobPost?.basic_details?.org_structure_units?.[index]?.name,
										}),
										exists: index === 0,
										isDisabled: !this.jobPost?.basic_details?.org_structure_units?.[index]?._id,
										hasVisibilityOption: this.websiteSettings.show_org_structure_unit,
										answer: [
											`${this.jobPost?.basic_details?.org_structure_units?.[index]?._id || ''}`,
										],

										actionChangedKey: 'orgUnitDropdownChanged',
									});
								}) || [],
						},
						{
							title: 'man_power_plan.salary_scale_structure',
							hasPermissionToShow: 'salaryScaleLevels',

							dynamicFieldsApi: {
								apiKey: apiPaths.admin.offerSettings.salaryScaleLevels,
								visibilityKey: 'salary_scale_units',
							},
							primaryFields: [],
						},
						{
							title: 'man_power_plan.hiring_managers_v2',
							key: SECTION_KEYS.HIRING_MANAGERS,

							showWhen: {
								dependOn: 'anyFieldValue',
								affectingFieldKeyIs: 'org_structure',
							},
							primaryFields:
								this.selectedOrgStructure?.levels?.map((level: any, index: number) => {
									return this.getItems({
										prefix: ORG_STRUCTURE_PREFIX.HIRING_MANAGERS,
										level,
										showAs: this.canEditHiringManagers ? 'input' : 'info',
										options: this.jobPost?.basic_details?.hiring_managers?.[index]?.admins?.map(
											hiringManager => {
												return {
													_id: hiringManager._id,
													option: hiringManager.full_name,
												};
											},
										),
										exists: false,
										isDisabled: !this.jobPost?.basic_details?.org_structure_units?.[index]?._id,
										answer:
											this.jobPost?.basic_details?.hiring_managers?.[index]?.admins?.map(
												admin => {
													return this.canEditHiringManagers ? admin._id : admin.full_name;
												},
											) || [],
										config: { multiple: true },
									});
								}) || [],
						},
						{
							title: 'man_power_plan.approvers',
							key: SECTION_KEYS.APPROVERS,

							showWhen: {
								dependOn: 'anyFieldValue',
								affectingFieldKeyIs: 'org_structure',
							},
							primaryFields:
								this.selectedOrgStructure?.levels?.map((level: any, index: number) => {
									return this.getItems({
										prefix: ORG_STRUCTURE_PREFIX.APPROVERS,
										level,
										showAs: this.canEditApprovers ? 'input' : 'info',
										options: this.jobPost?.basic_details?.approvers?.[index]?.admins?.map(
											approver => {
												return {
													_id: approver._id,
													option: approver.full_name,
												};
											},
										),
										exists: false,
										isDisabled: !this.jobPost?.basic_details?.org_structure_units?.[index]?._id,
										answer:
											this.jobPost?.basic_details?.approvers?.[index]?.admins?.map(admin => {
												return this.canEditApprovers ? admin._id : admin.full_name;
											}) || [],
										config: { multiple: true },
									});
								}) || [],
						},
						{
							title: 'man_power_plan.recruiters_v2',
							classes: '',
							key: SECTION_KEYS.RECRUITERS,
							primaryFields: [
								{
									key: 'recruiters',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									label: '',
									showAs: this.canEditRecruiters ? 'input' : 'info',
									visibilityKey: 'org_structure',
									answer: this.jobPost?.basic_details?.recruiters?.map(recruiter => {
										return this.canEditRecruiters ? recruiter._id : recruiter.full_name;
									}),
									options:
										this.jobPost?.basic_details?.recruiters?.map(recruiter => {
											return {
												_id: recruiter._id,
												option: recruiter.full_name,
											};
										}) || [],
									config: {
										hideTopLabel: true,
										multiple: true,
										isSearchable: true,
										classes: 'col-lg-6',
									},
									dropdownListApiKey: {
										apiKey: `${apiPaths.admin.users.find}?role_key=${FIXED_ROLES_KEYS.RECRUITER}`,
										params: {
											status: 'active',
											...(this.filterByOrg && {
												name: 'org_structures',
												value: this.selectedOrgStructure._id,
											}),
										},
										lastPageScrolledTo: 1,
									},
								},
							],
							showWhen: {
								dependOn: 'anyFieldValue',
								affectingFieldKeyIs: 'org_structure',
							},
						},
						{
							hasPermissionToShow: 'isFullDetails',
							primaryFields: [
								// extends dynamic inputs
								{
									hasPermissionToShow: 'isFullDetails',

									key: 'job_type',
									label: 'man_power_plan.job_type',
									value: false,
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.JOB_TYPES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									visibilityKey: 'jobType',
									answer: [`${this.jobPost?.extra_details?.job_type?._id || ''}`],
									validations: {
										exists: true,
									},
									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
										currentOption: {
											id: -1,
											key: this.jobPost?.extra_details?.job_type?._id,
											value: this.jobPost?.extra_details?.job_type?.job_seeker,
										},
									},
									actionChangedKey: 'jobTypeDropdownChanged',
								},
								{
									key: 'contract_period',
									hasPermissionToShow: 'contractPeriod',
									label: 'man_power_plan.contract_periods',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.CONTRACT_PERIODS,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									config: {
										classes: 'col-lg-4 col-xxl-3',
									},
									options: this.formatDropdownAnswer({
										condition: !!this.jobPost?.extra_details?.contract_period,
										answerId: this.jobPost?.extra_details?.contract_period?._id,
										answerLabel:
											this.jobPost?.extra_details?.contract_period?.translations?.[
												this.currentLang
											]?.job_post || this.jobPost?.extra_details?.contract_period?.name,
									}),
									answer: [`${this.jobPost?.extra_details?.contract_period?._id || ''}`],
								},
								{
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: 'jobStartDate',
									key: 'start_date',
									answer: [`${this.jobPost?.extra_details?.start_date || new Date() || ''}`],

									label: 'man_power_plan.job_start_date',
									type: INPUT_BUILDER_TYPES.DATE,
									validations: {
										exists: true,
									},
									config: {
										classes: 'col-lg-4 col-xxl-3',
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									answer: [
										`${
											this.jobPost?.extra_details?.expiry_date
												? new Date(this.jobPost.extra_details.expiry_date) <= new Date()
													? spacetime().add(1, 'day').toNativeDate()
													: this.jobPost.extra_details.expiry_date
												: ''
										}`,
									],
									visibilityKey: 'jobExpiryDate',
									key: 'expiry_date',
									label: 'man_power_plan.job_expiry_date',
									type: INPUT_BUILDER_TYPES.DATE,
									validations: {
										exists: true,
									},
									config: { defaultEmpty: true, classes: 'col-lg-4 col-xxl-3' },
								},
								{
									hasPermissionToShow: 'isFullDetails',
									answer: [
										`${
											this.jobPost?.extra_details?.job_country?._id ||
											this.websiteSettings.default_values?.job_post_country_of_residence?._id ||
											''
										}`,
									],
									// options:this.formatDropdownAnswer({condition:!!this.jobPost?.extra_details?.job_country ,answerId:this.jobPost?.extra_details?.job_country._id,answerLabel:this.jobPost?.extra_details?.job_country?.translations?.[this.currentLang]?.job_post || this.jobPost?.extra_details?.job_country?.name }),
									key: 'job_country',
									label: 'man_power_plan.country_of_the_job',
									visibilityKey: 'countryOfTheJob',
									value: false,
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

									validations: {
										exists: true,
									},
									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',

									key: 'job_city',
									visibilityKey: 'cityOfTheJob',
									label: 'man_power_plan.city_of_the_job',
									answer: this.jobPost?.extra_details?.job_city
										? this.jobPost?.extra_details?.job_city?.map(
												(city: City) => city._id || undefined,
										  )
										: this.websiteSettings.default_values?.job_post_city
										? [`${this.websiteSettings.default_values?.job_post_city?._id}`]
										: undefined,
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.CITIES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									validations: {
										exists: true,
									},
									config: {
										classes: 'col-lg-4 col-xxl-3',
										multiple: true,
										withDeleted: true,

										closeOnSelect: false,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									key: 'questionnaire',
									visibilityKey: 'jobQuestionsGroups',
									label: 'man_power_plan.job_question_groups',
									answer: this.jobPost?.questionnaires?.map(questionnaire => questionnaire._id),
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									dropdownListApiKey: {
										apiKey: apiPaths.admin.jobQuestions.getAll,
										lastPageScrolledTo: 1,
									},
									options:
										this.jobPost?.questionnaires?.map(questionnaire => {
											return {
												_id: questionnaire._id,
												option: questionnaire.name,
											};
										}) || [],
									config: {
										multiple: true,
										closeOnSelect: false,
										classes: 'col-lg-4 col-xxl-3',
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',

									key: 'sector',
									label: 'man_power_plan.sector',
									visibilityKey: 'sector',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.SECTORS,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									answer: [
										`${
											this.jobPost?.extra_details?.sector?._id ||
											this.websiteSettings.default_values?.job_post_sector?._id ||
											''
										}`,
									],
									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
									options: this.formatDropdownAnswer({
										condition: !!this.jobPost?.extra_details?.sector,
										answerId: this.jobPost?.extra_details?.sector?._id,
										answerLabel: this.jobPost?.extra_details?.sector?.translations?.[
											this.currentLang
										]?.jobPost,
									}),
								},
								{
									hasPermissionToShow: 'isFullDetails',

									key: 'functional_area',
									label: 'man_power_plan.functional_area',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									visibilityKey: 'functionalArea',
									answer: [`${this.jobPost?.extra_details?.functional_area?._id || ''}`],
									options: this.formatDropdownAnswer({
										condition: !!this.jobPost?.extra_details?.functional_area,
										answerId: this.jobPost?.extra_details?.functional_area?._id,
										answerLabel: this.jobPost?.extra_details?.functional_area?.translations?.[
											this.currentLang
										]?.jobPost,
									}),
									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
								},
								{
									key: 'minimum_education',
									label: 'man_power_plan.minimum_education',
									visibilityKey: 'minimumEducation',
									answer: [`${this.jobPost?.extra_details?.minimum_education?._id || ''}`],
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
									validations: {
										exists: true,
									},
								},
								{
									key: 'years_of_experience',
									label: 'man_power_plan.years_of_experience',
									hasVisibilityOption: true,
									type: 'custom',
									config: {
										classes: 'd-flex flex-column col-lg-4 col-xxl-3',
									},
									children: [
										{
											key: 'years_of_experience_from',
											label: '',
											placeholder: 'man_power_plan.from',
											answer: [`${this.jobPost?.extra_details?.years_of_experience_from || ''}`],
											visibilityKey: 'experienceLevel',
											type: INPUT_BUILDER_TYPES.TEXT_INPUT,
											config: {
												classes: ' col-lg-6',
												hideTopLabel: true,
											},
											validations: {
												isFloat: true,
												min: 0,
											},
										},
										{
											key: 'years_of_experience_to',
											label: '',
											visibilityKey: 'experienceLevel',
											answer: [`${this.jobPost?.extra_details?.years_of_experience_to || ''}`],
											placeholder: 'man_power_plan.to',
											type: INPUT_BUILDER_TYPES.TEXT_INPUT,
											config: {
												classes: 'col-lg-6',
												hideTopLabel: true,
											},
											validations: {
												isFloat: true,
												min: 1,
											},
											hasVisibilityOption: true,
										},
									],
								},
								{
									hasPermissionToShow: 'isFullDetails',

									key: 'experience_level',
									visibilityKey: 'experienceLevel',
									label: 'man_power_plan.experience_level',
									answer: [`${this.jobPost?.extra_details?.experience_level?._id || ''}`],
									options: this.formatDropdownAnswer({
										condition: !!this.jobPost?.extra_details?.experience_level,
										answerId: this.jobPost?.extra_details?.experience_level?._id,
										answerLabel: this.jobPost?.extra_details?.experience_level?.translations?.[
											this.currentLang
										]?.jobPost,
									}),
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.EXPERIENCE_LEVELS,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
								},
								{
									key: 'monthly_salary_range',
									label: 'man_power_plan.monthly_salary_range',
									hasVisibilityOption: true,
									type: 'custom',
									hasPermissionToShow: 'monthly_salary_range',
									visibilityKey: 'monthly_salary_range',
									config: {
										classes: 'd-flex flex-column',
									},
									children: [
										{
											key: 'expected_monthly_salary_from',
											label: 'man_power_plan.monthly_salary_range',
											placeholder: 'man_power_plan.from',
											visibilityKey: 'monthly_salary_range',
											answer: [
												`${this.jobPost?.extra_details?.expected_monthly_salary_from || ''}`,
											],
											type: INPUT_BUILDER_TYPES.TEXT_INPUT,
											validations: {
												min: 1,
												isFloat: true,
											},
											config: {
												classes: 'col-lg-6',
												hideTopLabel: true,
											},
										},
										{
											key: 'expected_monthly_salary_to',
											label: 'man_power_plan.salary_range_to',
											placeholder: 'man_power_plan.to',
											visibilityKey: 'monthly_salary_range',
											answer: [
												`${this.jobPost?.extra_details?.expected_monthly_salary_to || ''}`,
											],
											type: INPUT_BUILDER_TYPES.TEXT_INPUT,
											validations: {
												min: 1,
												isFloat: true,
											},
											config: {
												classes: 'col-lg-6',
												hideTopLabel: true,
											},
										},
									],
								},
								{
									hasPermissionToShow: 'isFullDetails',

									key: 'salary_currency',
									label: 'man_power_plan.salary_currency',
									visibilityKey: 'salaryCurrency',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

									answer: [
										`${
											this.jobPost?.extra_details?.salary_currency?._id ||
											this.websiteSettings.default_currency_obj?._id ||
											''
										}`,
									],
									options: this.jobPost?.extra_details?.salary_currency?._id
										? this.formatDropdownAnswer({
												condition: !!this.jobPost?.extra_details?.salary_currency,
												answerId: this.jobPost?.extra_details?.salary_currency?._id,
												answerLabel:
													this.jobPost?.extra_details?.salary_currency?.translations?.[
														this.currentLang
													]?.jobPost || this.jobPost?.extra_details?.salary_currency?.name,
										  })
										: this.formatDropdownAnswer({
												condition: !!this.websiteSettings.default_currency_obj,
												answerId: this.websiteSettings?.default_currency_obj?._id,
												answerLabel:
													this.websiteSettings.default_currency_obj?.translations?.[
														this.currentLang
													]?.jobPost || this.websiteSettings.default_currency_obj.name,
										  }),
									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									label: 'man_power_plan.joining_date',
									hasVisibilityOption: true,
									key: 'joining_date',
									children: [
										{
											key: 'joining_date',
											label: 'man_power_plan.joining_date',
											visibilityKey: 'joining_date',
											type: INPUT_BUILDER_TYPES.DATE,
											answer: [`${this.jobPost?.extra_details?.joining_date || new Date()}`],
											config: {
												classes: 'col-lg-6',
												hideTopLabel: true,
											},
											showWhen: {
												dependOn: 'specificFieldValue',
												affectingFieldKeyIs: 'immediately',
												affectingFieldValueInclude: ['', 'false'],
											},
											validations: {
												min: generateDateObject(
													this.jobPost?.extra_details?.joining_date || new Date(),
												),
											},
										},
										{
											key: 'immediately',
											visibilityKey: 'joining_date',
											label: 'man_power_plan.immediately',
											type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
											config: {
												hideTopLabel: true,
												classes: 'col-lg-6',
											},
										},
									],

									type: 'custom',
									config: {
										classes: 'd-flex flex-column col-lg-6',
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',

									key: 'skills',
									label: 'man_power_plan.skills',
									visibilityKey: 'skills',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									answer:
										this.jobPost?.preferable?.skills?.map(skill => skill._id || '') || undefined,
									dropdown_values_key: DROPDOWN_VALUES.SKILLS,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									config: {
										multiple: true,
										isSearchable: true,
										classes: 'col-lg-6',
										withDeleted: true,
										closeOnSelect: false,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: 'languagesKnown',
									key: 'languages',
									label: 'man_power_plan.languages_known',
									answer:
										this.jobPost?.preferable?.languages?.map(language => language._id || '') ||
										undefined,
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.LANGUAGES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									config: {
										multiple: true,
										isSearchable: true,
										classes: 'col-lg-6',
										closeOnSelect: false,
										withDeleted: true,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: 'visaStatus',
									key: 'visa_status',
									label: 'man_power_plan.visa_status',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									answer: [
										`${
											this.jobPost?.preferable?.visa_status?._id ||
											this.websiteSettings.default_values?.job_post_visa_status?._id ||
											''
										}`,
									],
									dropdown_values_key: DROPDOWN_VALUES.VISA_STATUSES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: 'nationalities',
									key: 'nationalities',
									label: 'man_power_plan.nationalities',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									answer:
										this.jobPost?.preferable?.nationalities?.map(
											nationality => nationality._id,
										) || [`${this.websiteSettings.default_values?.job_post_nationality?._id}`] ||
										undefined,
									dropdown_values_key: DROPDOWN_VALUES.NATIONALITIES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

									config: {
										classes: 'col-lg-4 col-xxl-3',
										multiple: true,
										withDeleted: true,

										closeOnSelect: false,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: 'country',
									key: 'country_of_residence',
									label: 'man_power_plan.country_of_residence',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									answer: [
										`${
											this.jobPost?.preferable?.country?._id ||
											this.websiteSettings.default_values?.job_post_country_of_residence?._id ||
											''
										}`,
									],
									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: 'gender',
									key: 'gender',
									hasVisibilityOption: true,
									label: 'man_power_plan.gender',
									answer: [`${this.jobPost?.preferable?.gender?._id || ''}`],
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.GENDERS,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

									config: {
										classes: 'col-lg-4 col-xxl-3',
										hideTopLabel: true,
										withDeleted: true,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: 'maritalStatus',
									key: 'marital_status',
									hasVisibilityOption: true,
									label: 'man_power_plan.marital_status',
									answer: [
										`${
											this.jobPost?.preferable?.marital_status?.translations?.[this.currentLang]
												?.job_post ||
											this.jobPost?.preferable?.marital_status?.name ||
											''
										}`,
									],
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.MARITAL_STATUSES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									options: [],
									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
										hideTopLabel: true,
									},
								},
								{
									hasPermissionToShow: 'isFullDetails',
									visibilityKey: 'drivingLicense',
									key: 'driving_license',
									label: 'man_power_plan.driving_license',
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
									value: this.jobPost?.preferable?.driving_license || false,
									config: {
										placeHolder: 'man_power_plan.i_have_driving_license',
										classes: 'col-lg-4 col-xxl-3',
									},
								},
								{
									hasPermissionToShow: 'contractType',
									visibilityKey: 'contract_type',
									key: 'contract_type',
									label: 'man_power_plan.contract_type',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.CONTRACT_TYPES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

									config: {
										classes: 'col-lg-4 col-xxl-3',
										withDeleted: true,
									},
								},
							],
						},
					],
				},
				{
					classes: 'col-lg-6',
					hasPermissionToShow: 'isFullDetails',
					primaryFieldsGroups: [
						{
							title: 'man_power_plan.visible_to_jobseeker',
							classes: '',

							primaryFields: [
								// extends dynamic inputs
								{
									key: 'visible_to_jobseeker',
									visibilityKey: 'visibleToJobseeker',
									label: 'man_power_plan.visible_to_jobseeker',
									type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
									answer: [`${this.jobPost?.visible_to_jobseeker}`],
									config: {
										translationsPrefix: 'man_power_plan',
										hideTopLabel: true,
										values: [
											{ value: 'true', label: 'yes' },
											{ value: 'false', label: 'no' },
										],
									},
									validations: {
										exists: true,
									},
								},
							],
						},
					],
				},
				{
					classes: 'col-lg-6',
					hasPermissionToShow: 'isFullDetails',
					primaryFieldsGroups: [
						{
							title: 'man_power_plan.internal_hiring',
							classes: '',
							hasPermissionToShow: 'internalHiring',

							primaryFields: [
								// extends dynamic inputs
								{
									key: 'internal_hiring',
									label: 'man_power_plan.internalHiring',
									value: false,
									visibilityKey: 'internalHiring',
									type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
									answer: [`${this.jobPost?.extra_details?.internal_hiring || 'both'}`],
									config: {
										classes: 'col-12',
										hideTopLabel: true,
										translationsPrefix: 'man_power_plan',
										values: [
											{
												value: 'yes',
												label: 'yes',
											},
											{
												value: 'no',
												label: 'no',
											},
											{
												value: 'both',
												label: 'both',
											},
										],
									},
									validations: {
										exists: true,
									},
								},
								{
									key: 'targeted_org_structures',
									label: '',
									placeholder: 'man_power_plan.targeted_org_structures',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									options:
										this.jobPost?.extra_details?.targeted_org_structures.map(org => {
											return {
												_id: org._id,
												option: org.name || '',
											};
										}) || [],
									answer: this.jobPost?.extra_details?.targeted_org_structures.map(org => {
										return org._id;
									}),
									showWhen: {
										dependOn: 'specificFieldValue',
										affectingFieldKeyIs: 'internal_hiring',
										affectingFieldValueInclude: ['yes'],
									},
									config: {
										hideTopLabel: true,
										multiple: true,
										classes: 'col-lg-6',
									},
									dropdownListApiKey: {
										apiKey: apiPaths.admin.orgStructure.getAll,
										lastPageScrolledTo: 1,
									},
								},
								{
									key: 'convertToBePublicDate',
									label: '',
									placeholder: 'man_power_plan.convert_to_be_public_date',
									type: INPUT_BUILDER_TYPES.DATE,
									showWhen: {
										dependOn: 'specificFieldValue',
										affectingFieldKeyIs: 'internal_hiring',
										affectingFieldValueInclude: ['yes'],
									},
									config: { hideTopLabel: true, classes: 'col-lg-6' },
								},
							],
						},
					],
				},
				{
					hasPermissionToShow: 'isFullDetails',
					title: 'man_power_plan.application_stages',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							primaryFields: [
								{
									key: 'stage_template',
									visibilityKey: 'stages',
									label: 'man_power_plan.stage_template',
									hasPermissionToEdit: 'stageTemplate',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									answer: this.jobPost?.stage_template
										? [`${this.jobPost?.stage_template?._id}`]
										: [],
									options: this.formatDropdownAnswer({
										condition: !!this.jobPost?.stage_template,
										answerId: this.jobPost?.stage_template?._id,
										answerLabel: this.jobPost?.stage_template?.translations?.[this.currentLang]
											.name,
									}),
									dropdownListApiKey: {
										apiKey: apiPaths.admin.stagesBuilder.templates.list,
										lastPageScrolledTo: 1,
									},
									showWhen: {
										dependOn: 'settings',
										affectingFieldKeyIs: 'stage_templates_enabled',
									},
									actionChangedKey: 'stageTemplateChanged',
									validations: {
										exists: true,
									},
									config: {
										classes: 'col-12',
									},
								},
								{
									key: 'stages',
									visibilityKey: 'stages',
									label: 'man_power_plan.select_the_stages_you_want_to_use',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									hasPermissionToEdit: 'stageTemplate',
									actionChangedKey: 'stagesChanged',
									options:
										this.jobPost?.stages_clone.map(stage => {
											return {
												_id: stage._id,
												option: stage?.translations?.[this.currentLang]?.name || stage.name,
												disabled: stage?.fixed,
											};
										}) || [],
									...(!this.websiteSettings?.stage_templates_enabled && {
										dropdownListApiKey: {
											apiKey: apiPaths.admin.jobPosting.getStages,
											patchValueByDefault: !this.jobPost?.stages_clone.length,
											lastPageScrolledTo: 1,
										},
									}),
									validations: {
										exists: true,
									},
									answer:
										this.jobPost?.stages_clone.map(stage => {
											return stage._id;
										}) || undefined,
									config: {
										classes: 'col-12',
										multiple: true,
										closeOnSelect: false,
										withCheckboxes: true,
									},
								},
							],
						},
					],
				},
				{
					title: 'settings.sorting_criteria.sorting_criteria',
					hasPermissionToShow: 'isFullDetails',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							primaryFields: [
								{
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									key: 'similar_job_titles',
									visibilityKey: 'similar_job_titles',
									label: 'settings.sorting_criteria.similar_job_titles',
									placeholder: 'others.select',
									options: [],
									config: {
										canClearAll: false,
										isSearchable: true,
										multiple: true,
										addTag: true,
										classes: 'col-lg-6',
									},
								},
								{
									key: 'similar_majors',
									visibilityKey: 'similar_majors',
									label: 'settings.sorting_criteria.similar_majors',
									placeholder: 'others.select',
									options: [],
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,

									config: {
										canClearAll: false,
										isSearchable: true,
										multiple: true,
										addTag: true,
										classes: 'col-lg-6',
									},
								},
							],
						},
					],
				},
				{
					title: 'inviews.choose_target_profile',
					hasPermissionToShow: 'isFullDetails',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							showWhen: {
								dependOn: 'anyFieldValue',
								affectingFieldKeyIs: 'org_structure',
							},
							key: SECTION_KEYS.INVIEWS,
							primaryFields: [],
						},
					],
				},
				{
					title: 'man_power_plan.additional_information',
					hasPermissionToShow: 'isFullDetails',
					classes: 'col-lg-6',
					primaryFieldsGroups: [
						{
							primaryFields: [
								{
									key: 'jobseeker_registration_form',
									visibilityKey: 'jobseeker_registration_form',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									label: 'man_power_plan.targeted_jobseeker_registration_forms',
									placeholder: 'others.select',
									dropdownListApiKey: {
										apiKey: `${apiPaths.jobSeeker.getRegistrationFormsList}?selected=true`,
										lastPageScrolledTo: 1,
									},
									options: [],
									config: {
										isSearchable: true,
										multiple: true,
										classes: 'col-12',
									},
								},
								{
									key: 'age_group',
									placeholder: '',
									visibilityKey: 'criteriaAgeGroup',
									label: 'man_power_plan.age_group',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.AGE_GROUPS,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									validations: {
										exists: false,
									},
									config: {
										classes: 'col-12',
										withDeleted: true,
									},
									options: [],
								},
								{
									key: 'certificates',
									placeholder: '',
									visibilityKey: 'certificates',
									label: 'settings.dropdown_values.certificates',
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									dropdown_values_key: DROPDOWN_VALUES.CERTIFICATES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
									validations: {
										exists: false,
									},
									config: {
										multiple: true,
										withDeleted: true,
										classes: 'col-12',
									},
									options: [],
								},
							],
						},
					],
				},
				{
					title: 'man_power_plan.requisition_type',
					hasPermissionToShow: 'isFullDetails',
					classes: 'col-lg-6',
					primaryFieldsGroups: [
						{
							primaryFields: [
								{
									hasPermissionToEdit: 'requisitionForm',
									visibilityKey: 'requisition_type',
									key: 'requisition_type',
									label: '',
									type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
									validations: {
										exists: false,
									},
									config: {
										classes: 'col-12',
										hideTopLabel: true,
										translationsPrefix: 'man_power_plan',
										values: Object.values(REQUISITION_TYPES).map((requisitionType: string) => {
											return {
												value: requisitionType,
												label: requisitionType,
											};
										}),
									},
									answer: [
										`${
											this.jobPost?.basic_details?.requisition_type ||
											REQUISITION_TYPES.NEW_VACANCY
										}`,
									],
									options: [],
								},
								{
									key: 'number_of_applicants',
									hasPermissionToEdit: 'requisitionForm',
									label: '',
									showWhen: {
										dependOn: 'specificFieldValue',
										affectingFieldKeyIs: 'requisition_type',
										affectingFieldValueInclude: [`${REQUISITION_TYPES.REPLACEMENT}`],
									},
									type: INPUT_BUILDER_TYPES.COUNTER,
									config: {
										hideTopLabel: true,
										classes: 'col-12',
									},
									validations: {
										exists: true,
										min: 1,
									},
									answer: [`${this.jobPost?.basic_details.applicants_names?.length || 1}`],
									actionChangedKey: 'numberOfVacanciesChanged',
								},
								{
									key: 'applicants_names',
									type: 'composite',
									label: '',
									answer: this.jobPost?.basic_details?.applicants_names || [''],
									config: {
										classes: 'd-flex flex-wrap col-12 row-gap-2',
										hideAddMoreButton: true,
										ignoreBorderBetweenCompositeFields: true,
									},
									children: [
										{
											key: 'applicants_names',
											type: INPUT_BUILDER_TYPES.TEXT_INPUT,
											label: 'man_power_plan.candidate_name',
											showWhen: {
												dependOn: 'specificFieldValue',
												affectingFieldKeyIs: 'requisition_type',
												affectingFieldValueInclude: [`${REQUISITION_TYPES.REPLACEMENT}`],
											},
											config: {
												classes: 'col-lg-6 px-lg-2',
											},
											validations: {
												exists: true,
											},
											answer: [''],
										},
									],
								},
							],
						},
					],
				},
				{
					title: 'man_power_plan.job_description',
					hasPermissionToShow: 'isFullDetails',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							classes: 'col-12',
							primaryFields: [
								{
									label: '',
									key: 'job_description',
									visibilityKey: 'jobDescription',
									type: 'editor',
									answer: [`${this.jobPost?.extra_details?.job_description || ''}`],
									actionChangedKey: 'jobDescriptionChanged',
								},
							],
						},
					],
				},
				{
					title: 'man_power_plan.job_requirements',
					hasPermissionToShow: 'isFullDetails',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							classes: 'col-12',
							title: '',
							primaryFields: [
								{
									label: '',
									key: 'job_requirements',
									visibilityKey: 'jobRequirements',
									type: 'editor',
									answer: [`${this.jobPost?.extra_details?.job_requirements || ''}`],
									actionChangedKey: 'jobRequirementsChanged',
								},
							],
						},
					],
				},
				{
					title: 'man_power_plan.benefits',
					hasPermissionToShow: 'benefitsSection',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							classes: 'col-12',

							title: '',
							primaryFields: [
								{
									label: '',
									key: 'benefits',
									visibilityKey: 'benefits_section',
									answer:
										this.jobPost?.extra_details?.benefits?.map(benefit => {
											return benefit._id;
										}) ?? [],
									type: 'benefits',
								},
							],
						},
					],
				},
				{
					title: 'man_power_plan.selection_criteria',
					hasPermissionToShow: 'isFullDetails',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							classes: 'col-12',
							primaryFields: [
								{
									key: 'applicant_location',
									label: 'man_power_plan.criteriaApplicantLocation',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									showWhen: {
										dependOn: 'anyFieldValue',
										affectingFieldKeyIs: 'job_country',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									key: 'applicant_city',
									label: 'man_power_plan.criteriaApplicantCity',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									showWhen: {
										dependOn: 'anyFieldValue',
										affectingFieldKeyIs: 'job_city',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									key: 'applicant_years_of_experience',
									label: 'man_power_plan.criteriaYearOfExperience',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									showWhen: {
										dependOn: 'anyFieldValue',
										affectingFieldKeyIs: 'years_of_experience_from',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									showWhen: { affectingFieldKeyIs: 'nationalities', dependOn: 'anyFieldValue' },
									key: 'applicant_nationality',
									visibilityKey: 'selection_criteria',
									label: 'man_power_plan.criteriaApplicantNationality',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									showWhen: {
										dependOn: 'anyFieldValue',
										affectingFieldKeyIs: 'experience_level',
									},
									key: 'applicant_experience_level',
									label: 'man_power_plan.criteriaExperienceLevel',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									showWhen: { affectingFieldKeyIs: 'gender', dependOn: 'anyFieldValue' },
									key: 'applicant_gender',
									label: 'man_power_plan.criteriaGender',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									showWhen: {
										dependOn: 'anyFieldValue',
										affectingFieldKeyIs: 'languages',
									},
									key: 'applicant_language',
									label: 'man_power_plan.criteriaLanguage',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									showWhen: {
										dependOn: 'anyFieldValue',
										affectingFieldKeyIs: 'jobseeker_registration_form',
									},
									key: 'applicant_jobseeker_registration_form',
									visibilityKey: 'selection_criteria',
									label: 'man_power_plan.criteriaJobseekerRegistrationForm',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									showWhen: { dependOn: 'anyFieldValue', affectingFieldKeyIs: 'age_group' },
									key: 'applicant_age_group',
									label: 'man_power_plan.criteriaAgeGroup',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									showWhen: { dependOn: 'anyFieldValue', affectingFieldKeyIs: 'minimum_education' },
									key: 'applicant_education_level',
									label: 'man_power_plan.criteriaEducationLevel',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
								{
									showWhen: { dependOn: 'anyFieldValue', affectingFieldKeyIs: 'sector' },
									label: 'man_power_plan.criteriaSector',
									visibilityKey: 'selection_criteria',
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
									key: 'applicant_sector',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
								},
								{
									key: 'applicant_functional_area',
									label: 'man_power_plan.criteriaFunctionArea',
									visibilityKey: 'selection_criteria',
									config: {
										hideTopLabel: true,
										classes: 'col-lg-6',
									},
									showWhen: {
										dependOn: 'anyFieldValue',
										affectingFieldKeyIs: 'functional_area',
									},
									type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								},
							],
						},
					],
				},
				{
					title: 'man_power_plan.add_nominee_optional',
					hasPermissionToShow: 'nominee',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							primaryFields: [
								{
									key: 'nominated_candidates',
									type: 'composite',
									visibilityKey: 'nominated_candidates',
									label: '',
									config: {
										classes: 'd-flex flex-wrap col-12',
										answerTemplate: 'nominated_candidates',
									},
									children: [
										{
											key: 'nominated_candidates',
											type: 'composite',
											label: '',
											config: {
												classes: 'col-lg-6 d-flex flex-wrap px-0 fit-height-content row-gap-2',
											},
											children: [
												{
													key: 'first_name',
													type: INPUT_BUILDER_TYPES.TEXT_INPUT,
													label: 'man_power_plan.first_name',
													validations: {
														exists: true,
														min: 2,
														max: 50,
														pattern: NAME_REGEX,
													},
													config: {
														classes: 'col-lg-6 px-0 ',
													},
												},
												{
													key: 'last_name',
													type: INPUT_BUILDER_TYPES.TEXT_INPUT,
													label: 'man_power_plan.last_name',
													validations: {
														exists: true,
														min: 2,
														max: 50,
														pattern: NAME_REGEX,
													},
													config: {
														classes: 'col-lg-6 px-0 ',
													},
												},
												{
													key: 'email',
													type: INPUT_BUILDER_TYPES.TEXT_INPUT,
													label: 'man_power_plan.email',
													validations: { exists: true, isEmail: true },
													config: {
														classes: 'col-lg-6 px-0 ',
													},
												},
												{
													key: 'phone_number',
													type: INPUT_BUILDER_TYPES.PHONE,
													label: 'man_power_plan.phone_number_v1',
													value: '',
													validations: { exists: true },
													config: {
														classes: 'col-lg-6 px-0 ',
													},
												},
											],
										},
										{
											key: 'cv',
											label: 'man_power_plan.upload_cv',
											config: {
												hideTopLabel: true,
												accept: '.pdf,.doc,.docx',
												extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
												icon: 'ri-file-pdf-line',
												classes: 'text-primary col-lg-5',
												mainHint: 'man_power_plan.upload_cv',
												fileMaxSize: '3',
												showPreviewContainer: true,
											},
											type: INPUT_BUILDER_TYPES.UPLOAD,
										},
									],
								},
							],
						},
					],
				},
				{
					title: 'man_power_plan.extra_fields',
					hasPermissionToShow: 'isFullDetails',
					classes: 'col-12',
					primaryFieldsGroups: [
						{
							...(!this.jobPost?.job_extra_fields?.length && {
								dynamicFieldsApi: {
									apiKey: apiPaths.admin.jobExtraFields.getAll,
									params: { limit: '100' },
									storeResponseInLocalKey: 'jobExtraFields',
								},
							}),
							primaryFields:
								this.jobPost?.job_extra_fields?.map((jobExtraFields: JobSubmitField) => {
									this.jobExtraFields.push(jobExtraFields);
									return {
										...jobExtraFields,
										config: {
											...jobExtraFields.config,
											classes: 'col-lg-3',
											fieldClasses: 'd-block p-3 border h-100',
										},
									};
								}) || [],
						},
					],
				},
			],
		};
		return this.schema;
	}

	formatDropdownAnswer({
		condition,
		answerId,
		answerLabel,
	}: {
		condition: boolean;
		answerId?: string;
		answerLabel?: string;
	}): Option[] | [] {
		return condition ? [{ _id: answerId || '', option: answerLabel || '' }] : [];
	}

	hideFieldsOnLanguageChange({ key }: { key: string }): boolean {
		return (
			this.selectedLanguage !== this.defaultLanguage &&
			!['title', 'job_requirements', 'job_description'].includes(key)
		);
	}
	hideSectionOnLanguageChange({ mainSection }: { mainSection: JobSubmitPrimarySection }): boolean {
		const canShowSection: boolean[] = [];
		mainSection.primaryFieldsGroups.forEach(fieldGroup => {
			canShowSection.push(
				fieldGroup.primaryFields
					.map(jobSubmitFields => {
						return this.hideFieldsOnLanguageChange({ key: jobSubmitFields.key });
					})
					.every(bool => {
						return bool;
					}),
			);
		});
		return canShowSection.every(sectionBooleanValue => {
			return sectionBooleanValue;
		});
	}

	hideFileGroupOnLanguageChange({ fieldGroup }: { fieldGroup: PrimaryFieldsGroups }): boolean {
		const canShowSection: boolean[] = [];
		fieldGroup.primaryFields.map(primaryField => {
			if (primaryField.children?.length) {
				canShowSection.push(
					primaryField.children.every(child => {
						return this.hideFieldsOnLanguageChange({ key: child.key });
					}),
				);
			} else {
				canShowSection.push(this.hideFieldsOnLanguageChange({ key: primaryField.key }));
			}
		});
		return canShowSection.every(section => {
			return section;
		});
	}

	generateInviewsPrimaryFields({ stage }: { stage: Stage }): JobSubmitField[] {
		return [
			{
				key: `inviews_target_profile${stage._id}`,
				label: stage.translations?.[this.currentLang].name || stage.name,
				answer: [
					`${
						(this.selectedInviewsData?.[
							`inviews_target_profile${stage._id}`
						] as InviewsTargetedProfileGetModel)?._id || ''
					}`,
				],
				actionChangedKey: 'updateInviewsFields',
				hasPermissionToEdit: 'inviews',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				...(!this.inviewsJobs.length
					? {
							dropdownListApiKey: {
								apiKey: apiPaths.integrations.inviews.getAllTargetedProfiles,
								params: {},
								storeResponseInLocalKey: 'inviewsJobs',
								lastPageScrolledTo: 1,
							},
					  }
					: {}),
				options: this.inviewsJobs.length ? this.formatDynamicInputOptions({ list: this.inviewsJobs }) : [],
				config: {
					classes: 'col-lg-6',
				},
			},
			{
				key: `inviews_language${stage._id}`,
				answer: [`${this.form.value?.[`inviews_language${stage._id}`] || ''}`],
				hasPermissionToEdit: 'inviews',
				label: 'inviews.interview_language',
				...(!this.inviewsLanguages.length
					? {
							dropdownListApiKey: {
								apiKey: `${apiPaths.integrations.inviews.getLanguages.replace(
									'{api}',
									this.websiteSettings?.inviews_settings?.required_fields?.api_link,
								)}`,
								storeResponseInLocalKey: 'inviewsLanguages',
								lastPageScrolledTo: 1,
							},
					  }
					: {}),
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: this.inviewsLanguages.length
					? this.formatDynamicInputOptions({ list: this.inviewsLanguages })
					: [],
				config: {
					classes: 'col-lg-6',
				},
				validations: {
					exists: !!(this.selectedInviewsData?.[
						`inviews_target_profile${stage._id}`
					] as InviewsTargetedProfileGetModel)?._id,
				},
			},
		];
	}
	loadJobTemplateFields(): void {
		this.visibilityFormStatusType =
			(this.jobPost?.suggested_by?._id &&
				!this.jobPost?.created_by?._id &&
				!this.requestJob &&
				this.suggestedJob !== JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB) ||
			this.suggestedJob === JOB_SUGGESTION_ACTION.SUGGEST_JOB
				? FIELD_CUSTOMIZATION_TYPES['suggest-job']
				: FIELD_CUSTOMIZATION_TYPES['add-job'];
		this.technicalSettingsService
			.getListOfIncludedAndExcludedFieldsTemplate({ type: this.visibilityFormStatusType })
			.subscribe(data => {
				this.visibilityFormStatus = data;
			});
	}

	loadButtonObject(): void {
		this.buttonInfoObject = { label: '', actionName: '' };
		if (this.buttonInfoObject) {
			if (!this.isCopy && this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION) {
				this.buttonInfoObject.label = this.requestJob
					? 'man_power_plan.save_and_request_job'
					: this.isPublish
					? 'man_power_plan.save_and_publish_job'
					: 'man_power_plan.save_job';
				this.buttonInfoObject.actionName = 'checkForCommentAndSubmitJobForm';
			} else if (this.isCopy) {
				this.buttonInfoObject.label = 'man_power_plan.copy_job_button';
				this.buttonInfoObject.actionName = 'submitJobForm';
			} else if (this.suggestedJob !== JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION) {
				this.buttonInfoObject.label =
					this.suggestedJob !== JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB
						? 'man_power_plan.suggest_job'
						: 'man_power_plan.convert_suggested_job';
				this.buttonInfoObject.actionName = 'submitJobForm';
			}
		}
	}
	checkForCommentAndSubmitJobForm(): void {
		if (this.websiteSettings?.comment_on_request_job && !this.isHiringManagerComment && this.requestJob) {
			const reasonModal = this.modalService.open(ReasonInputModalComponent);
			reasonModal.componentInstance.config.labels.modalTitle = 'man_power_plan.comment';
			reasonModal.componentInstance.config.labels.textAreaLabel = 'man_power_plan.comment';
			reasonModal.componentInstance.config.labels.confirmButtonLabel = 'man_power_plan.save_and_request_job';
			reasonModal.componentInstance.config.labels.cancelButtonLabel = 'talent_acquisition.cancel';
			reasonModal.result.then((data: { comment: string }) => {
				this.submitJobForm({ comment: data.comment });
			});
		} else {
			this.submitJobForm();
		}
	}

	submitJobForm(extraData?: { comment: string }): void {
		if (this.inProgressFileUploads) {
			this.toastService.show(this.translateService.instant('man_power_plan.you_have_file_upload_in_progress'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		this.form.markAllAsTouched();
		scrollToFirstInvalidControl();
		// && this.allNominatedCandidatesEmailsUnique()
		if (this.form.valid) {
			const formData = this.form.getRawValue();
			if (this.isFullDetails && this.websiteSettings.multi_employer_enabled) {
				formData.internalHiring = 'both';
			}
			this.generateTranslations();

			if (extraData?.comment) {
				formData.comment = extraData.comment;
			}
			const orgStructure = this.orgStructureList?.find((org: OrgStructure) => {
				return formData.orgStructure === org._id;
			});
			const levelsApprovers: UnitApprover[] = [];
			const hiringManagers: any[] = [];
			if (orgStructure) {
				orgStructure.levels.forEach((level: any) => {
					const levelHiringManagersControlName = `${ORG_STRUCTURE_PREFIX.HIRING_MANAGERS}_${level.name}`;
					const levelApproversControlName = `${ORG_STRUCTURE_PREFIX.APPROVERS}_${level.name}`;
					const levelControlName = `${ORG_STRUCTURE_PREFIX.HIRING_MANAGERS}_${level.name}`;
					const levelSelectedUnitId = formData?.[levelControlName];
					if (levelSelectedUnitId) {
						if (
							formData.orgStructureLevelApprovers &&
							formData.orgStructureLevelApprovers[levelApproversControlName]?.length
						) {
							levelsApprovers.push({
								unit_id: levelSelectedUnitId,
								admins: formData.orgStructureLevelApprovers[levelApproversControlName],
							});
						}
						if (formData?.[levelHiringManagersControlName]?.length) {
							hiringManagers.push({
								admins: formData?.[levelHiringManagersControlName],
								unit_id: levelSelectedUnitId,
							});
						}
					}
				});
			}

			this.isLoading = true;
			if (
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_INVIEWS_JOBS) &&
				this.websiteSettings?.inviews_settings?.enabled &&
				formData?.stages
			) {
				this.createInviewsJobs(formData, levelsApprovers, hiringManagers);
			} else {
				this.hitJobPostApi(formData, levelsApprovers, hiringManagers);
			}
		}
	}

	hitJobPostApi(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		if (this.jobId) {
			this.fillExtraFieldsValuesFromForm();
			if (!this.isCopy) {
				if (this.isPublish) {
					this.isLoading = false;
					this.openConfirmationModal('man_power_plan.publish_job_post_confirmation').subscribe(() => {
						this.isLoading = true;
						this.updateJobPost(
							formData,
							levelsApprovers,
							hiringManagers,
							this.jobExtraFields,
							this.translations,
						);
					});
				} else if (this.suggestedJob === JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB) {
					formData.id = this.jobId;
					!this.isFullDetails
						? this.createWithBasicDetails(formData, levelsApprovers, hiringManagers, this.translations)
						: (this.fillExtraFieldsValuesFromForm(),
						  this.createWithFullDetails(
								formData,
								levelsApprovers,
								hiringManagers,
								this.jobExtraFields,
								this.translations,
						  ));
				} else {
					this.visibilityFormStatusType === FIELD_CUSTOMIZATION_TYPES['suggest-job']
						? (formData.suggested = true)
						: '';
					this.updateJobPost(
						formData,
						levelsApprovers,
						hiringManagers,
						this.jobExtraFields,
						this.translations,
					);
				}
			} else {
				this.createWithFullDetails(
					formData,
					levelsApprovers,
					hiringManagers,
					this.jobExtraFields,
					this.translations,
				);
			}
		} else {
			if (this.suggestedJob !== JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION) {
				formData.suggested = true;
			}
			if (this.isFullDetails) {
				this.fillExtraFieldsValuesFromForm();
				this.createWithFullDetails(
					formData,
					levelsApprovers,
					hiringManagers,
					this.jobExtraFields,
					this.translations,
				);
			} else {
				this.createWithBasicDetails(formData, levelsApprovers, hiringManagers, this.translations);
			}
		}
	}

	createInviewsJobs(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		const inviewsStages: string[] = formData?.stages?.filter((stage: string) => {
			return !!this.selectedInviewsData?.[`inviews_target_profile${stage}`];
		}) as string[];
		if (inviewsStages?.length && this.isInviewsInActive) {
			this.inviewsService.showInActiveToastMessage();
			this.isLoading = false;
			return;
		}
		this.inviewsService.getBigFiveMapping(this.websiteSettings.inviews_settings.required_fields.api_link).subscribe(
			(bigFive: BigFiveMapper) => {
				const inviewsJobsCreation: InviewsJob[] = inviewsStages.map(stage => {
					const tagetedProfile = this.selectedInviewsData?.[
						`inviews_target_profile${stage}`
					] as InviewsTargetedProfileGetModel;
					const data = this.inviewsService.calculateCultureFits(
						tagetedProfile.agreeableness,
						tagetedProfile.conscientiousness,
						tagetedProfile.neuroticism,
						tagetedProfile.extroversion,
						tagetedProfile.openness,
						bigFive,
					);
					return {
						...(!!!this.isCopy && { _id: this.selectedInviewsData?.[`inviews${stage}`] as string }),
						title: formData.title,
						country: this.selectedInviewsData.country,
						city: this.selectedInviewsData.city,
						sector: this.selectedInviewsData.sector,
						interview_lang: this.inviewsLanguages.find(
							language => language._id === formData?.[`inviews_language${stage}`],
						)?.key,
						target_profile: {
							agreeableness: +tagetedProfile.agreeableness / 100,
							conscientiousness: +tagetedProfile.conscientiousness / 100,
							extroversion: +tagetedProfile.extroversion / 100,
							neuroticism: +tagetedProfile.neuroticism / 100,
							openness: +tagetedProfile.openness / 100,
						},
						culture_fit: {
							competition: data.competition / 100,
							attention_for_detail: data.attention_for_detail / 100,
							innovation: data.innovation / 100,
							outcome_orientation: data.outcome_orientation / 100,
							stability: data.stability / 100,
							supportiveness: data.supportiveness / 100,
							team_orientation: data.team_orientation / 100,
						},
					};
				});
				if (inviewsJobsCreation.length) {
					if (this.isInviewsExpired || this.isInviewsSuspended) {
						this.toastService.show(
							this.translateService.instant('inviews.your_account_is') +
								(this.isInviewsExpired ? this.translateService.instant('inviews.expired') : '') +
								(this.isInviewsExpired && this.isInviewsSuspended
									? this.translateService.instant('inviews.and')
									: '') +
								(this.isInviewsSuspended ? this.translateService.instant('inviews.suspended') : ''),
							{
								classname: 'bg-danger text-light',
							},
						);
						this.isLoading = false;
						return;
					}
					const inviewsJobCreate = inviewsJobsCreation.filter(inviewsJob => {
						return !!!inviewsJob._id;
					});
					const inviewsJobUpdate = inviewsJobsCreation.filter(inviewsJob => {
						return !!inviewsJob._id;
					});
					const inviewsSubscriptions = [];
					if (inviewsJobCreate.length) {
						inviewsSubscriptions.push(this.inviewsService.createJob(inviewsJobCreate));
					}
					if (inviewsJobUpdate.length) {
						inviewsSubscriptions.push(this.inviewsService.updateJob({ body: inviewsJobUpdate }));
					}

					combineLatest(inviewsSubscriptions).subscribe(
						([createdInviews]) => {
							inviewsStages
								.filter(stage => {
									return !!!this.selectedInviewsData[`inviews${stage}`] || this.isCopy;
								})
								.forEach((stage, index) => {
									this.selectedInviewsData[`inviews${stage}`] = createdInviews[index]._id;
								});
							this.toastService.show(this.translateService.instant('inviews.inviews_data_saved'), {
								classname: 'bg-success text-light',
							});
							this.hitJobPostApi(formData, levelsApprovers, hiringManagers);
						},
						() => {
							this.toastService.show(
								this.translateService.instant('inviews.failed_to_save_inviews_jobs'),
								{
									classname: 'bg-danger text-light',
								},
							);
							this.isLoading = false;
						},
					);
				} else {
					this.hitJobPostApi(formData, levelsApprovers, hiringManagers);
				}
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	fillExtraFieldsValuesFromForm(): void {
		if (!this.jobExtraFields.length) {
			return;
		}
		const fields: JobExtraFieldInput[] = [];
		const formInputValue: any = this.form.getRawValue();
		this.jobExtraFields.forEach(field => {
			// get controlInputValues from form values
			let controlInputValues = formInputValue?.[field.key];
			if (controlInputValues) {
				if (field.type === INPUT_BUILDER_TYPES.DATE) {
					// change date object to String
					controlInputValues = yearMonthDay(controlInputValues);
				}
				// get comments if exists
				const controlCommentInputValue = formInputValue?.[`${field.label}_comment`];
				if (controlCommentInputValue) {
					field.comment = controlCommentInputValue;
				} else {
					field.comment = '';
				}
				// store answer must be Array.
				field.answer = Array.isArray(controlInputValues) ? controlInputValues : [controlInputValues];
				if (fields.findIndex(alreadyPushedField => field.label === alreadyPushedField.label) === -1) {
					fields.push(field);
				}
			}
		});
		this.jobExtraFields = fields;
	}

	openConfirmationModal(title: string): Observable<void> {
		return new Observable(subscribe => {
			const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
			modalReference.componentInstance.body = this.translateService.instant(title);
			modalReference.componentInstance.header = this.translateService.instant(
				'man_power_plan.publish_job_post_confirmation_title_v2',
			);
			modalReference.componentInstance.confirmationType = 'submit';
			modalReference.result
				.then(() => {
					subscribe.next();
				})
				.catch(() => {
					subscribe.error();
				});
		});
	}
	updateJobPost(
		formData: any,
		levelsApprovers: UnitApprover[],
		hiringManagers: any[],
		jobExtraFields: JobExtraFieldInput[],
		translations: FieldsTranslations,
	): void {
		formData.stages = formData.stages?.filter((stage: string) => this.fixedStages.indexOf(stage) === -1);
		this.isLoading = true;
		const updateFunction = this.isFullDetails ? 'update' : 'updateBasicDetails';
		const payload = this.fromFormModelToAPIModel(
			formData,
			levelsApprovers,
			hiringManagers,
			jobExtraFields,
			translations,
			!!!this.isFullDetails,
			this.websiteSettings?.inviews_settings?.enabled,
			this.selectedInviewsData,
		) as JobPost;

		if (this.jobPost?.publishing_date && this.websiteSettings?.inviews_settings?.enabled) {
			this.clearEmptyInviewsStages(formData, payload);
		}

		this.jobPostListService[updateFunction](this.jobId, payload).subscribe(
			() => {
				this.toastService.show(this.translateService.instant('man_power_plan.updated_successfully'), {
					classname: 'bg-success text-light',
				});
				this.doExtraActions({ comment: formData.comment }).then(() => {
					this.activeModal.close();
				});
			},
			_ => {
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}
	createWithBasicDetails(
		formData: any,
		levelsApprovers: UnitApprover[],
		hiringManagers: any[],
		translations: FieldsTranslations,
	): void {
		this.isLoading = true;
		const jobExtraFields: JobExtraFieldInput[] = [];
		this.jobPostListService
			.createWithBasicDetails(
				this.fromFormModelToAPIModel(
					formData,
					levelsApprovers,
					hiringManagers,
					jobExtraFields,
					translations,
					true,
				),
			)
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('man_power_plan.create_successful'), {
						classname: 'bg-success text-light',
					});
					this.activeModal.close();
					setTimeout(() => {
						this.router.navigate(['admin/man-power-plan'], {
							queryParams: {
								...this.activatedRoute.snapshot.queryParams,
								page: '1',
								scrollTop: true,
							},
						});
					}, REDIRECT_AFTER_TIME);
				},
				_ => {
					this.isLoading = false;
				},
			);
	}
	createWithFullDetails(
		formData: any,
		levelsApprovers: UnitApprover[],
		hiringManagers: any[],
		jobExtraFields: JobExtraFieldInput[],
		translations: FieldsTranslations,
	): void {
		formData.stages = formData?.stages?.filter((stage: string) => this.fixedStages.indexOf(stage) === -1);
		if (this.websiteSettings.inviews_settings?.enabled) {
		}
		let data = this.fromFormModelToAPIModel(
			formData,
			levelsApprovers,
			hiringManagers,
			jobExtraFields,
			translations,
			false,
			this.websiteSettings?.inviews_settings?.enabled,
			this.selectedInviewsData,
		) as JobPost;
		const copyJobObject = this.activatedRoute?.snapshot?.queryParams || {};
		data = {
			...data,
			...copyJobObject,
		};
		this.isLoading = true;
		this.jobPostListService.createWithFullDetails(data).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant(
						this.isCopy ? 'man_power_plan.copy_job_success' : 'man_power_plan.create_successful',
					),
					{
						classname: 'bg-success text-light',
					},
				);
				this.doExtraActions().then(() => {
					this.activeModal.close();
				});
			},
			_ => {
				this.isLoading = false;
			},
		);
	}

	fromFormModelToAPIModel(
		formData: any,
		levelsApprovers: any[],
		hiringManagers: any[],
		jobExtraFields: JobExtraFieldInput[],
		translations: FieldsTranslations,
		basicDetailsOnly?: boolean,
		isInviewsEnabled?: boolean,
		selectedInviewsData?: SelectedInviewsData,
	): JobPost {
		const jobRequestLimited = formData.isJobRequestLimited;
		if (basicDetailsOnly) {
			return {
				id: formData?.id,
				suggested: formData?.suggested,
				job_code: formData.job_code,
				job_template: formData.job_template,
				basic_details: {
					org_structure_units: this.selectedOrgStructure?.levels?.length
						? this.selectedOrgStructure.levels.map(
								(level: Level) => formData[`${ORG_STRUCTURE_PREFIX.ORG_STRUCTURE}_${level.name}`],
						  )
						: [],
					title: formData.title,
					org_structure: formData.org_structure,
					recruiters: formData.recruiters || [],
					budgeted: !!formData.budgeted,
					number_of_vacancies: formData.number_of_vacancies,
					approvers: levelsApprovers?.length ? levelsApprovers : undefined,
					hiring_managers: hiringManagers?.length ? hiringManagers : undefined,
					...(jobRequestLimited && {
						job_request_limited: {
							from: yearMonthDay(formData.jobRequestStartDate),
							to: yearMonthDay(formData.jobRequestEndDate),
						},
					}),
				},
				hidden_fields: {
					gender: formData.isGenderVisible ? formData.isGenderVisible : false,
					monthly_salary_range: formData.isMonthlySalaryVisible ? formData.isMonthlySalaryVisible : false,
					marital_status: formData.isMaritalStatusVisible ? formData.isMaritalStatusVisible : false,
					joining_date: formData.isJoiningDateVisible ? formData.isJoiningDateVisible : false,
					org_structure_units: formData.orgStructureVisibilityLevels
						? this.convertVisibilityObjectToIDArray(formData)
						: [],
				},
				translations: objectWithoutNullableDataV2(translations),
			};
		}
		const benefits = Object.keys(formData.benefitsFormGroup || {}).filter(key => formData.benefitsFormGroup[key]);
		return {
			id: formData?.id,
			suggested: formData?.suggested,
			job_code: formData.job_code,
			job_template: formData.job_template,
			questionnaires: formData.questionnaire ? formData.questionnaire : undefined,
			basic_details: {
				org_structure_units: this.selectedOrgStructure?.levels?.length
					? this.selectedOrgStructure.levels
							.map((level: Level) => formData[`${ORG_STRUCTURE_PREFIX.ORG_STRUCTURE}_${level.name}`])
							.filter((item: unknown) => item)
					: [],
				title: formData.title,
				org_structure: formData.org_structure,
				recruiters: formData.recruiters || [],
				approvers: levelsApprovers?.length ? levelsApprovers : undefined,
				budgeted: !!formData.budgeted,
				number_of_vacancies: formData.number_of_vacancies,
				hiring_managers: hiringManagers?.length ? hiringManagers : undefined,
				...(jobRequestLimited && {
					job_request_limited: {
						from: yearMonthDay(formData.jobRequestStartDate),
						to: yearMonthDay(formData.jobRequestEndDate),
					},
				}),
				requisition_type: formData.requisition_type,
				applicants_names: formData.applicants_names?.map((item: { [key: string]: string }) => {
					return Object.values(item)?.[0];
				}),
			},
			extra_details: {
				...(isNotNullable(formData.convertToBePublicDate) && {
					targeted_date_internal_hiring: yearMonthDay(formData.convertToBePublicDate),
				}),
				job_type: formData.job_type,
				contract_period: formData.contract_period,
				similar_job_titles: formData.similar_job_titles || [],
				similar_majors: formData.similar_majors || [],
				job_country: formData.job_country,
				job_city: formData.job_city,
				sector: formData.sector,
				functional_area: formData.functional_area,
				minimum_education: formData.minimum_education,
				experience_level: formData.experience_level,
				...(benefits.length && { benefits }),
				start_date: yearMonthDay(formData.start_date),
				expiry_date: yearMonthDay(formData.expiry_date),
				years_of_experience_from: formData.years_of_experience_from,
				years_of_experience_to: formData.years_of_experience_to,
				expected_monthly_salary_from: formData.expected_monthly_salary_from
					? formData.expected_monthly_salary_from
					: undefined,
				expected_monthly_salary_to: formData.expected_monthly_salary_to
					? formData.expected_monthly_salary_to
					: undefined,
				...(isNotNullable(formData.salary_currency) && { salary_currency: formData.salaryCurrency }),
				internal_hiring: formData.internal_hiring,
				targeted_org_structures: formData.targeted_org_structures,
				job_description: formData.job_description,
				job_requirements: formData.job_requirements,
				joining_date: formData.immediately
					? yearMonthDay(formData.jobStartDate)
					: yearMonthDay(formData.joining_date),
				immediately: !!formData.immediately,
				salary_scale_units: this.salaryScaleLevel
					?.map(salaryScale => {
						return formData?.[`${salaryScale.name}_${salaryScale.order}`];
					})
					.filter(value => value),
				...(formData.jobseeker_registration_form && {
					jobseeker_registration_form: formData.jobseeker_registration_form,
				}),
				...(formData.certificates && { certifications: formData.certificates }),
				...(formData.age_group && { age_group: formData.age_group }),
				...(formData.contract_type && { contract_type: formData.contract_type }),
			},
			hidden_fields: {
				gender: formData.isGenderVisible ? formData.isGenderVisible : false,
				monthly_salary_range: formData.isMonthlySalaryVisible ? formData.isMonthlySalaryVisible : false,
				marital_status: formData.isMaritalStatusVisible ? formData.isMaritalStatusVisible : false,
				joining_date: formData.isJoiningDateVisible ? formData.isJoiningDateVisible : false,
				org_structure_units: formData.orgStructureVisibilityLevels
					? this.convertVisibilityObjectToIDArray(formData)
					: [],
			},
			preferable: {
				skills: formData.skills,
				languages: formData.languagesKnown,
				nationalities: formData.nationalities,
				visa_status: formData.visa_status,
				driving_license: !!formData.driving_license,
				country: formData.country,
				...(formData.gender && { gender: formData.gender }),
				...(formData.marital_status && { marital_status: formData.marital_status }),
			},
			selection_criteria: {
				applicant_location: !!formData.applicant_location,
				age: !!formData.applicant_age_group,
				applicant_city: !!formData.applicant_city,
				years_of_experience: !!formData.applicant_years_of_experience,
				applicant_nationality: !!formData.applicant_nationality,
				experience_level: !!formData.applicant_experience_level,
				gender: !!formData.applicant_gender,
				language: !!formData.applicant_language,
				age_group: formData.age_group ? !!formData.applicant_age_group : false,
				education_level: !!formData.applicant_education_level,
				jobseeker_registration_form: !!formData.applicant_jobseeker_registration_form,
				sector: !!formData.applicant_sector,
				functional_area: !!formData.applicant_functional_area,
			},
			nominated_candidates: (this.jobPost?.nominated_candidates.length
				? [...formData.nominated_candidates, ...this.jobPost?.nominated_candidates]
				: formData.nominated_candidates || []
			).map((candidate: NominatedCandidate) => {
				return {
					first_name: candidate.first_name,
					last_name: candidate.last_name,
					phone_number: candidate.phone_number,
					email: candidate.email,
					...(isNotNullable(candidate.cv) && { cv: candidate.cv }),
				};
			}),

			visible_to_jobseeker: formData.visible_to_jobseeker,
			stages_clone: formData.stages,
			stage_template: formData.stage_template,
			...(!!isInviewsEnabled &&
				selectedInviewsData && { inviews_job: this.generateInviewsJobsData(formData, selectedInviewsData) }),
			job_extra_fields: jobExtraFields?.length ? jobExtraFields : undefined,
			translations: objectWithoutNullableDataV2(translations),
		} as JobPost;
	}
	convertVisibilityObjectToIDArray(formData: any): string[] {
		const orgStructureLevels = Object.values(formData?.orgStructureLevels);
		return Object.values(formData?.orgStructureVisibilityLevels)
			.map((value, index) => {
				return value ? orgStructureLevels[index] : '';
			})
			.filter(value => value) as string[];
	}
	doExtraActions(passedDataFromForm?: { comment: string }): Promise<any> {
		return new Promise(resolve => {
			// here we need to check if there is additional actions to be done, like approving
			if (this.requestJob) {
				// request job approval
				this.jobPostListService
					.performAction(this.jobId, JOB_POST_ITEM_ACTIONS.REQUEST_JOB, {
						comment: passedDataFromForm?.comment,
					})
					.subscribe(_ => {
						resolve({});
						this.toastService.show(this.translateService.instant('man_power_plan.request_successfully'), {
							classname: 'bg-success text-light',
						});

						setTimeout(() => {
							this.router.navigate(['admin/man-power-plan/budget-vacancies'], {
								queryParams: {
									...this.activatedRoute.snapshot.queryParams,
									page: '1',
									scrollTop: true,
								},
							});
						}, REDIRECT_AFTER_TIME);
					});
			} else if (this.isPublish) {
				this.jobPostListService.performAction(this.jobId, JOB_POST_ITEM_ACTIONS.PUBLISH_JOB).subscribe(_ => {
					resolve({});
					this.toastService.show(
						this.translateService.instant('man_power_plan.job_post_published_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);

					setTimeout(() => {
						this.router.navigate(['admin/man-power-plan/jobs-requisitions'], {
							queryParams: {
								...this.activatedRoute.snapshot.queryParams,
								page: '1',
								scrollTop: true,
							},
						});
					}, REDIRECT_AFTER_TIME);
				});
			} else {
				resolve({});
				setTimeout(() => {
					const routeToRedirect = this.localStorageService.getLocalStorageItem('path');
					if (routeToRedirect) {
						const queryParams = JSON.parse(this.localStorageService.getLocalStorageItem('queryParams'));
						this.localStorageService.removeLocalStorageItem('path');
						this.localStorageService.removeLocalStorageItem('queryParams');
						this.router.navigate([removeAlpha(routeToRedirect)], {
							queryParams: {
								...queryParams,
								scrollTop: true,
							},
						});
					} else {
						const redirectTo = this.jobPost?.requisition_date ? 'jobs-requisitions' : 'budget-vacancies';
						this.router.navigate([`admin/man-power-plan/${redirectTo}`], {
							queryParams: {
								...this.activatedRoute.snapshot.queryParams,
								page: '1',
								scrollTop: true,
							},
						});
					}
				}, REDIRECT_AFTER_TIME);
			}
		});
	}

	clearEmptyInviewsStages(formData: any, payload: JobPost): void {
		payload.stages_clone = payload?.stages_clone?.filter(stage => {
			return !!!(`inviews${stage}` in formData) || formData[`inviews${stage}`];
		});
	}
	generateTranslations(): void {
		const formData = this.form.getRawValue();
		this.translations[this.selectedLanguage] = {
			...(formData.title && { title: formData.title }),
			...(formData.job_description && { job_description: formData.job_description }),
			...(formData.job_requirements && { job_requirements: formData.job_requirements }),
		};
	}
	generateInviewsJobsData(
		formData: any,
		selectedInviewsData: SelectedInviewsData,
	): { stage_id: string; inviews_job_post: string; target_profile: string }[] {
		const inviewsStages: string[] = formData.stages?.filter((stage: string) => {
			return (
				selectedInviewsData?.[`inviews${stage}`] &&
				(selectedInviewsData?.[`inviews_target_profile${stage}`] as string)
			);
		});
		return inviewsStages?.map(inviewsStage => {
			return {
				stage_id: inviewsStage,
				inviews_job_post: selectedInviewsData?.[`inviews${inviewsStage}`] as string,
				target_profile: selectedInviewsData[`inviews_target_profile${inviewsStage}`] as string,
				interview_language: formData[`inviews_language${inviewsStage}`] as string,
			};
		});
	}

	checkInviewsSubscription(subscription: InviewsSubscription): void {
		const currentDate = new Date();
		currentDate.setHours(3, 0, 0, 0);
		this.isInviewsExpired = !!!(
			!subscription.end_date ||
			(subscription.end_date && new Date(subscription.end_date) >= currentDate)
		);
		this.isInviewsSuspended = !!subscription.suspend;
	}
	checkIfCantEditBeforePublish(): boolean {
		return (
			this.currentUserService.isRecruiter() &&
			!this.isSuperAdmin &&
			!this.isSiteEmployer &&
			this.isPublish &&
			!this.websiteSettings.edit_job_on_publish &&
			!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) &&
			this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION
		);
	}
	removeNominatedCandidateForm({
		index,
		jobPostNomination,
	}: {
		index: number;
		jobPostNomination?: NominatedCandidate[];
	}): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant('man_power_plan.remove_nominee_confirmation');
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		modal.result
			.then(
				() => {
					if (jobPostNomination) {
						jobPostNomination = jobPostNomination.splice(index, jobPostNomination.length);
					}
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	createVisibilitySchema({ schema }: { schema: JobSubmitField }) {
		return {
			key: `is${schema.key}Visible`,
			label: 'man_power_plan.visibility',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: false,
			config: {
				labelClasses: 'mx-0 ',
				hideTopLabel: true,
				isSwitch: true,
				switchSize: 'sm',
			},
		};
	}
}
