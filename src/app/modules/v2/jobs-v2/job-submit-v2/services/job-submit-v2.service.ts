import { Injectable } from '@angular/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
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
import { Observable, of } from 'rxjs';
import { JOB_POST_ITEM_ACTIONS, REQUISITION_TYPES } from '@shared/constants/jobs';
import { map, mergeMap, tap } from 'rxjs/operators';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { Level } from '@shared/models/org-structure';
import { DynamicInput, DynamicInputConfigs, Option } from '@shared/models/dynamic-input.model';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { JobTemplate } from '@shared/models/job-template.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { isNotNullable, objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { Stage, StagesList } from '@shared/models/stages.model';
import { fromNgbDateToDate, generateDateObject, yearMonthDay } from '@shared/utilities/dates';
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
import { InviewsSubscription, InviewsTargetedProfileGetModel, SelectedInviewsData } from '@shared/models/inviews.model';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { TechnicalSettingsService } from '../../../../technical-settings/services/technical-settings.service';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { NgbActiveModal, NgbDate, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { InviewsService } from '@v2/inviews/services/inviews.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { removeAlpha } from '@shared/utilities/url';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { loadJobFormSchema } from '@v2/jobs-v2/job-submit-v2/schemas/job-submit-form-schema';
import { pascalCase } from '@shared/utilities/string';
import { ExtraField } from '@shared/models/extra-field.model';
@Injectable({
	providedIn: 'root',
})
export class JobSubmitV2Service {
	websiteSettings!: WebsiteSettings;
	currentLang!: string;
	canEditHiringManagers = false;
	jobSubmitForm = new FormGroup({});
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
	isPublished = false;
	canEditOnPublish = true;
	jobPost?: JobPostGETModel;
	selectedLanguage = '';
	currentUserLanguage = '';
	defaultLanguage = '';
	translations: FieldsTranslations = {};
	isFormFieldsDisabled = false;
	// This will store the number of in progress uploads (for extra fields)
	inProgressFileUploads = 0;
	isLoading = false;
	selectedInviewsData: SelectedInviewsData = { country: '', city: '', sector: '' };
	isInviewsExpired = false;
	isInviewsSuspended = false;
	isInviewsInActive = false;
	inviewsStages: JobSubmitField[] = [];
	inviewsLanguages: any[] = [];
	inviewsJobs: InviewsTargetedProfileGetModel[] = [];
	canEditInviewsJobs = false;
	visibilityFormStatusType?: string;
	visibilityFormStatus: { [key: string]: boolean } = {};
	requestJob = false;
	jobId = '';
	stages: Stage[] = [];
	mainButtonInfoObject?: { label: string; actionName: string };
	jobExtraFields: ExtraField[] = [];
	salaryScaleLevel: any[] = [];
	isSuperAdmin = false;
	isSiteEmployer = false;
	filterByOrg = false;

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
	utils: JobSubmitUtils = this.getJobSubmitUtils();

	getJobSubmitUtils(): JobSubmitUtils {
		return {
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
										[key]: data?.docs?.map((doc: { _id: string }) => {
											return doc?._id;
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
										[key]: data?.map((doc: { _id: string }) => {
											return doc?._id;
										}),
									});
								}

								return { list: this.formatDynamicInputOptions({ list: data }), nextPage: undefined };
							}
							return [];
						}),
					);
			},

			loadFieldsDynamically: ({
				apiKey,
				params,
				visibilityKey,
				storeResponseInLocalKey,
			}): Observable<unknown> => {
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
									scaleLevel.units.forEach((unit, index) => {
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
					this.loadOrgDependantFields();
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
				}: {
					$event: { event: { id: string; input: InputBase<Dropdown> }; input: DynamicInput };
				}) => {
					const formValues: { [key: string]: string | string[] } = {};
					const ignoreList = ['_v', 'created_by', 'updated_at', 'title'];
					this.utils.actionHandler.ShowFullDetails();
					this.http
						.get<JobTemplate>(`${apiPaths.admin.jobTemplates.get}/${$event.event.id}`)
						.subscribe(data => {
							Object.keys(data.translations).forEach((lang: string) => {
								const translation = data.translations[lang];
								this.translations[lang] = {
									title: translation.job_title,
									job_description: translation.job_description,
									job_requirements: translation.job_requirements,
								};
							});

							Object.entries(data).forEach(([key, value]) => {
								if (!ignoreList.includes(key)) {
									formValues[key] = '';
									if (Array.isArray(value)) {
										formValues[key] = [];
										const fieldSchema = this.getField({ fieldKey: key });
										if (fieldSchema) {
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
							const orgStructureIndex = this.getFieldIndex({ targetFieldKey: 'org_structure' });
							// 3 represents main Section index , primaryFieldsGroups index and primaryField index.
							const isOrgStructureIndicesEqualTo3 = orgStructureIndex?.length === 3;
							if (isOrgStructureIndicesEqualTo3) {
								const orgStructure = this.schema?.mainSection?.[orgStructureIndex[0]]
									?.primaryFieldsGroups?.[orgStructureIndex[1]]?.primaryFields?.[
									orgStructureIndex[2]
								];
								const isOrgOptionExist = orgStructure?.options?.some(
									org => org._id === data.org_structure,
								);
								if (orgStructure && data.org_structure && !isOrgOptionExist) {
									this.loadMissingOrgStructureAndPatchFormValue({
										data,
										orgStructure,
										orgStructureIndex,
										isOrgStructureIndices: isOrgStructureIndicesEqualTo3,
										formValues,
									});
								} else {
									this.patchJobSubmitFormValue({ formValues });
								}
							}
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
				jobCountryChanged: () => {
					const citySchemaIndex = this.getFieldIndex({ targetFieldKey: 'job_city' });
					if (
						citySchemaIndex?.length &&
						this.schema?.mainSection?.[citySchemaIndex[0]].primaryFieldsGroups?.[citySchemaIndex[1]]
							.primaryFields?.[citySchemaIndex[2]]
					) {
						this.schema.mainSection[citySchemaIndex[0]].primaryFieldsGroups[
							citySchemaIndex[1]
						].primaryFields[citySchemaIndex[2]].answer = [];
						this.schema.mainSection[citySchemaIndex[0]].primaryFieldsGroups[
							citySchemaIndex[1]
						].primaryFields[citySchemaIndex[2]] = {
							...this.schema.mainSection[citySchemaIndex[0]].primaryFieldsGroups[citySchemaIndex[1]]
								.primaryFields[citySchemaIndex[2]],
						};
					}
				},
				jobRequestStartDateChanged: $event => {
					this.updateDateEndValidation({
						targetFieldKey: 'jobRequestEndDate',
						date: $event.$event.event.date,
					});
				},
				jobStartDateChanged: $event => {
					this.updateDateEndValidation({ targetFieldKey: 'expiry_date', date: $event.$event.event.date });
					this.updateDateEndValidation({
						targetFieldKey: 'joining_date',
						date: $event.$event.event.date,
						isChildInput: true,
					});
				},
				orgUnitDropdownChanged: ({ $event }) => {
					const index = this.orgStructureLevels?.findIndex((levels: any) => {
						return levels.name === $event.input.label;
					});
					if (index !== undefined && index >= 0) {
						const unitSchema = this.getField({
							fieldKey: `${ORG_STRUCTURE_PREFIX.ORG_STRUCTURE}_${
								this.orgStructureLevels?.[index + 1]?.name
							}`,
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
						this.jobSubmitForm.get('title')?.setValidators(Validators.maxLength(256));
					} else {
						this.jobSubmitForm
							.get('title')
							?.setValidators([Validators.required, Validators.maxLength(256)]);
					}
					this.jobSubmitForm.get('title')?.updateValueAndValidity();
					this.generateTranslations();
					this.selectedLanguage = language?.toUpperCase();
					this.jobSubmitForm.patchValue({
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
				requisitionTypeChanged: ({ $event, form }) => {
					const schema = this.getField({ fieldKey: 'applicants_names' });
					if (schema) {
						if (
							$event.event.value === REQUISITION_TYPES.REPLACEMENT &&
							!schema.compositeFieldAnswer?.length
						) {
							form.addControl('applicants_names', new FormArray([]));
							this.utils.composite.addControlToFormArray({
								schema,
								form: form?.controls?.applicants_names as FormArray,
							});
						} else {
							form.removeControl('applicants_names');
						}
					}
				},
			},
			hasPermissionHandler: {
				showJobSubmitButtons: () => {
					return (
						!(
							this.isFormFieldsDisabled && this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION
						) && this.selectedLanguage === this.defaultLanguage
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
					return this.isFormFieldsDisabled || (this.isPublished && !this.canEditOnPublish);
				},
				jobCode: ({ form }) => {
					return form?.value.job_template && this.websiteSettings.template_job_code_immutable;
				},
				inviews: () => {
					return (
						!this.canEditInviewsJobs ||
						(!!this.numberOfApplications && !!!this.isCopy) ||
						this.isFormFieldsDisabled ||
						(this.isPublished && !this.canEditOnPublish)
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
									answer?.[subChild.key] || '',
									subChild.validations?.exists ? Validators.required : '',
								];
							});
						} else {
							formArrayControls[child.key] = [
								answer?.[child.key] || '',
								child.validations?.exists ? Validators.required : '',
							];
						}
					});
					form.push(this.fb.group(formArrayControls));
				},
				removeControlToFormArray: ({ form, index }) => {
					form.removeAt(index || index === 0 ? index : form.length - 1);
				},
			},
			actionCleared: {
				stageTemplateChanged: () => {
					this.jobSubmitForm.controls?.stages?.reset();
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
								this.jobSubmitForm.patchValue({
									[unitSchema?.key]: null,
								});
							}
							const hiringManagerSchema = this.getField({
								fieldKey: `${ORG_STRUCTURE_PREFIX.HIRING_MANAGERS}_${this.orgStructureLevels?.[index]?.name}`,
							});
							if (hiringManagerSchema) {
								hiringManagerSchema.config = { ...hiringManagerSchema.config, isDisabled: true };
								this.jobSubmitForm.patchValue({
									[hiringManagerSchema?.key]: null,
								});
							}
							const approverSchema = this.getField({
								fieldKey: `${ORG_STRUCTURE_PREFIX.APPROVERS}_${this.orgStructureLevels?.[index]?.name}`,
							});

							if (approverSchema) {
								approverSchema.config = { ...approverSchema.config, isDisabled: true };
								this.jobSubmitForm.patchValue({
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
	}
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
								formatDynamicInputOptions: this.formatDynamicInputOptions,
							}),
						);
					});
				}
			});
		});
	}

	getItems({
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
		formatDynamicInputOptions,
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
		formatDynamicInputOptions: Function;
	}) {
		const schema: JobSubmitField = {
			key: `${prefix}_${level.name}`,
			showAs,
			_id: level._id,
			label: level.name,
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: options ?? formatDynamicInputOptions({ list: level.units }),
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

	getField({ fieldKey }: { fieldKey: string }): JobSubmitField | undefined {
		let wantedField: JobSubmitField | undefined;
		if (this.schema?.mainSection) {
			for (let mainSectionIndex = 0; mainSectionIndex < this.schema?.mainSection?.length; mainSectionIndex++) {
				const section = this.schema?.mainSection[mainSectionIndex];

				for (const primaryFieldGroup of section?.primaryFieldsGroups) {
					for (const primaryField of primaryFieldGroup.primaryFields) {
						if (fieldKey === primaryField.key) {
							return (wantedField = primaryField);
						}
					}
				}
			}
		}

		return wantedField;
	}

	getFieldIndex({ targetFieldKey }: { targetFieldKey: string }) {
		let fieldIndexInObject: number[] | undefined;
		if (this.schema?.mainSection) {
			for (let mainSectionIndex = 0; mainSectionIndex < this.schema?.mainSection?.length; mainSectionIndex++) {
				const section = this.schema?.mainSection[mainSectionIndex];

				for (
					let primaryFieldSIndex = 0;
					primaryFieldSIndex < section?.primaryFieldsGroups.length;
					primaryFieldSIndex++
				) {
					const fieldGroup = section?.primaryFieldsGroups?.[primaryFieldSIndex];
					for (let fieldIndex = 0; fieldIndex < fieldGroup.primaryFields?.length; fieldIndex++) {
						const field = fieldGroup.primaryFields[fieldIndex];
						if (targetFieldKey === field.key) {
							return (fieldIndexInObject = [mainSectionIndex, primaryFieldSIndex, fieldIndex]);
						}

						if (field.children?.length) {
							for (let childFieldIndex = 0; childFieldIndex < field.children?.length; childFieldIndex++) {
								const childField = field.children[childFieldIndex];
								if (targetFieldKey === childField.key) {
									return (fieldIndexInObject = [
										mainSectionIndex,
										primaryFieldSIndex,
										fieldIndex,
										childFieldIndex,
									]);
								}
							}
						}
					}
				}
			}
		}
		return fieldIndexInObject;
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

	checkJobCreationSource({ queryStrings }: { queryStrings?: Params }) {
		this.isCopy = queryStrings?.requisition_type;
		if (this.jobId && queryStrings) {
			const isRequestJob = queryStrings.requestJob;
			this.isEditOnBudgetedVacancies = isRequestJob !== undefined;
			this.requestJob = isRequestJob !== 'false' && isRequestJob !== undefined;
			this.isPublished = queryStrings.publish === 'true';
		} else {
			this.isCreate = true;
			// Used for hiring manger case when Enable Edit Job Request hiring manager should be able to create job.
			this.isFormFieldsDisabled = false;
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
								this.loadJobFormSchema();
								this.addJobDescriptionAndJobRequirementsToForm();
							}),
						);
				} else {
					this.loadJobFormSchema();
					this.addJobDescriptionAndJobRequirementsToForm();
					return of(response);
				}
			}),
		);
	}
	addJobDescriptionAndJobRequirementsToForm() {
		this.jobSubmitForm.addControl('job_requirements', this.jobRequirements);
		this.jobSubmitForm.addControl('job_description', this.JobDescription);
		this.jobSubmitForm.patchValue({
			job_requirements: this.jobPost?.extra_details?.job_requirements,
			job_description: this.jobPost?.extra_details?.job_description,
		});
	}

	setJobId({ jobId }: { jobId: string }) {
		this.jobId = jobId;
	}

	loadPermissionsAndValuesDependantOnJobPostResponse({ queryParams }: { queryParams: Params }) {
		this.translations = this.jobPost?.translations || {};
		this.isFormFieldsDisabled = !!this.checkIsFormFieldsDisabled();
		this.isPublished = queryParams?.publish === 'true';
	}

	private checkIsFormFieldsDisabled() {
		return (
			this.currentUserService.isHiringManager() &&
			!this.currentUserService.isSuperAdmin() &&
			!this.currentUserService.isSiteEmployer() &&
			!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) &&
			(!this.websiteSettings?.edit_job_on_request ||
				this.jobPost?.latest_status?.status?.name?.includes('Published')) &&
			this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION &&
			((this.isEditOnBudgetedVacancies && !this.currentUserService.isRecruiter()) ||
				this.requestJob ||
				(!this.isPublished && this.jobPost?.latest_status))
		);
	}

	getApproversPrimaryFieldsAnswer({
		selectedOrgStructure,
		canEditApprovers,
		jobPost,
		getItems,
		formatDynamicInputOptions,
	}: {
		selectedOrgStructure: any;
		canEditApprovers: boolean;
		jobPost: JobPostGETModel;
		getItems: Function;
		formatDynamicInputOptions: Function;
	}) {
		return selectedOrgStructure?.levels?.map((level: Level, index: number) => {
			return getItems({
				prefix: ORG_STRUCTURE_PREFIX.APPROVERS,
				level,
				showAs: canEditApprovers ? 'input' : 'info',
				options: jobPost?.basic_details?.approvers?.[index]?.admins?.map(approver => {
					return {
						_id: approver._id,
						option: approver.full_name,
					};
				}),
				exists: false,
				isDisabled: !jobPost?.basic_details?.org_structure_units?.[index]?._id,
				answer:
					jobPost?.basic_details?.approvers?.[index]?.admins?.map(admin => {
						return canEditApprovers ? admin._id : admin.full_name;
					}) || [],
				config: { multiple: true },
				formatDynamicInputOptions,
			});
		});
	}

	getHiringManagerPrimaryFieldsAnswer({
		selectedOrgStructure,
		canEditHiringManagers,
		jobPost,
		getItems,
		formatDynamicInputOptions,
	}: {
		selectedOrgStructure: any;
		canEditHiringManagers: boolean;
		jobPost: JobPostGETModel;
		getItems: Function;
		formatDynamicInputOptions: Function;
	}) {
		return selectedOrgStructure?.levels?.map((level: Level, index: number) => {
			return getItems({
				prefix: ORG_STRUCTURE_PREFIX.HIRING_MANAGERS,
				level,
				showAs: canEditHiringManagers ? 'input' : 'info',
				options: jobPost?.basic_details?.hiring_managers?.[index]?.admins?.map(hiringManager => {
					return {
						_id: hiringManager._id,
						option: hiringManager.full_name,
					};
				}),
				exists: false,
				isDisabled: !jobPost?.basic_details?.org_structure_units?.[index]?._id,
				answer:
					jobPost?.basic_details?.hiring_managers?.[index]?.admins?.map(admin => {
						return canEditHiringManagers ? admin._id : admin.full_name;
					}) || [],
				config: { multiple: true },
				formatDynamicInputOptions,
			});
		});
	}

	getOrgStructurePrimaryFieldsAnswer({
		selectedOrgStructure,
		formatDropdownAnswer,
		jobPost,
		websiteSettings,
		getItems,
		currentLang,
	}: {
		selectedOrgStructure: any;
		formatDropdownAnswer: Function;
		jobPost?: JobPostGETModel;
		websiteSettings: WebsiteSettings;
		getItems: Function;
		currentLang: string;
	}) {
		return selectedOrgStructure?.levels?.map((level: Level, index: number) => {
			return getItems({
				prefix: ORG_STRUCTURE_PREFIX.ORG_STRUCTURE,
				level,
				showAs: 'input',
				options: formatDropdownAnswer({
					condition: !!jobPost?.basic_details?.org_structure_units?.[index],
					answerId: jobPost?.basic_details?.org_structure_units?.[index]?._id,
					answerLabel:
						jobPost?.basic_details?.org_structure_units?.[index]?.translations?.[currentLang]?.name ||
						jobPost?.basic_details?.org_structure_units?.[index]?.name,
				}),
				exists: index === 0,
				isDisabled: !jobPost?.basic_details?.org_structure_units?.[index]?._id,
				hasVisibilityOption: websiteSettings.show_org_structure_unit,
				answer: [`${jobPost?.basic_details?.org_structure_units?.[index]?._id || ''}`],

				actionChangedKey: 'orgUnitDropdownChanged',
			});
		});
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
				answer: [`${this.jobSubmitForm.value?.[`inviews_language${stage._id}`] || ''}`],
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
	getExcludedIncludedFields(): void {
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

	loadMainFormButtonInfo(): void {
		this.mainButtonInfoObject = { label: '', actionName: '' };
		if (!this.isCopy && this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION) {
			this.mainButtonInfoObject.label = this.requestJob
				? 'man_power_plan.save_and_request_job'
				: this.isPublished
				? 'man_power_plan.save_and_publish_job'
				: 'man_power_plan.save_job';
			this.mainButtonInfoObject.actionName = 'checkForCommentAndSubmitJobForm';
		} else if (this.isCopy) {
			this.mainButtonInfoObject.label = 'man_power_plan.copy_job_button';
			this.mainButtonInfoObject.actionName = 'submitJobForm';
		} else if (this.suggestedJob !== JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION) {
			this.mainButtonInfoObject.label =
				this.suggestedJob !== JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB
					? 'man_power_plan.suggest_job'
					: 'man_power_plan.convert_suggested_job';
			this.mainButtonInfoObject.actionName = 'submitJobForm';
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
		this.jobSubmitForm.markAllAsTouched();
		scrollToFirstInvalidControl();
		// && this.allNominatedCandidatesEmailsUnique()
		if (this.jobSubmitForm.valid) {
			const formData = this.jobSubmitForm.getRawValue();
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
				// this.createInviewsJobs(formData, levelsApprovers, hiringManagers);
			} else {
				this.hitJobPostApi(formData, levelsApprovers, hiringManagers);
			}
		}
	}

	hitJobPostApi(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		if (this.jobId) {
			this.fillExtraFieldsValuesFromForm();
			if (!this.isCopy) {
				if (this.isPublished) {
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

	// createInviewsJobs(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
	// 	const inviewsStages: string[] = formData?.stages?.filter((stage: string) => {
	// 		return !!this.selectedInviewsData?.[`inviews_target_profile${stage}`];
	// 	}) as string[];
	// 	if (inviewsStages?.length && this.isInviewsInActive) {
	// 		this.inviewsService.showInActiveToastMessage();
	// 		this.isLoading = false;
	// 		return;
	// 	}
	// 	this.inviewsService.getBigFiveMapping(this.websiteSettings.inviews_settings.required_fields.api_link).subscribe(
	// 		(bigFive: BigFiveMapper) => {
	// 			const inviewsJobsCreation: InviewsJob[] = inviewsStages.map(stage => {
	// 				const tagetedProfile = this.selectedInviewsData?.[
	// 					`inviews_target_profile${stage}`
	// 				] as InviewsTargetedProfileGetModel;
	// 				const data = this.inviewsService.calculateCultureFits(
	// 					tagetedProfile.agreeableness,
	// 					tagetedProfile.conscientiousness,
	// 					tagetedProfile.neuroticism,
	// 					tagetedProfile.extroversion,
	// 					tagetedProfile.openness,
	// 					bigFive,
	// 				);
	// 				return {
	// 					...(!!!this.isCopy && { _id: this.selectedInviewsData?.[`inviews${stage}`] as string }),
	// 					title: formData.title,
	// 					country: this.selectedInviewsData.country,
	// 					city: this.selectedInviewsData.city,
	// 					sector: this.selectedInviewsData.sector,
	// 					interview_lang: this.inviewsLanguages.find(
	// 						language => language._id === formData?.[`inviews_language${stage}`],
	// 					)?.key,
	// 					target_profile: {
	// 						agreeableness: +tagetedProfile.agreeableness / 100,
	// 						conscientiousness: +tagetedProfile.conscientiousness / 100,
	// 						extroversion: +tagetedProfile.extroversion / 100,
	// 						neuroticism: +tagetedProfile.neuroticism / 100,
	// 						openness: +tagetedProfile.openness / 100,
	// 					},
	// 					culture_fit: {
	// 						competition: data.competition / 100,
	// 						attention_for_detail: data.attention_for_detail / 100,
	// 						innovation: data.innovation / 100,
	// 						outcome_orientation: data.outcome_orientation / 100,
	// 						stability: data.stability / 100,
	// 						supportiveness: data.supportiveness / 100,
	// 						team_orientation: data.team_orientation / 100,
	// 					},
	// 				};
	// 			});
	// 			if (inviewsJobsCreation.length) {
	// 				if (this.isInviewsExpired || this.isInviewsSuspended) {
	// 					this.toastService.show(
	// 						this.translateService.instant('inviews.your_account_is') +
	// 							(this.isInviewsExpired ? this.translateService.instant('inviews.expired') : '') +
	// 							(this.isInviewsExpired && this.isInviewsSuspended
	// 								? this.translateService.instant('inviews.and')
	// 								: '') +
	// 							(this.isInviewsSuspended ? this.translateService.instant('inviews.suspended') : ''),
	// 						{
	// 							classname: 'bg-danger text-light',
	// 						},
	// 					);
	// 					this.isLoading = false;
	// 					return;
	// 				}
	// 				const inviewsJobCreate = inviewsJobsCreation.filter(inviewsJob => {
	// 					return !!!inviewsJob._id;
	// 				});
	// 				const inviewsJobUpdate = inviewsJobsCreation.filter(inviewsJob => {
	// 					return !!inviewsJob._id;
	// 				});
	// 				const inviewsSubscriptions = [];
	// 				if (inviewsJobCreate.length) {
	// 					inviewsSubscriptions.push(this.inviewsService.createJob(inviewsJobCreate));
	// 				}
	// 				if (inviewsJobUpdate.length) {
	// 					inviewsSubscriptions.push(this.inviewsService.updateJob({ body: inviewsJobUpdate }));
	// 				}

	// 				combineLatest(inviewsSubscriptions).subscribe(
	// 					([createdInviews]) => {
	// 						inviewsStages
	// 							.filter(stage => {
	// 								return !!!this.selectedInviewsData[`inviews${stage}`] || this.isCopy;
	// 							})
	// 							.forEach((stage, index) => {
	// 								this.selectedInviewsData[`inviews${stage}`] = createdInviews[index]._id;
	// 							});
	// 						this.toastService.show(this.translateService.instant('inviews.inviews_data_saved'), {
	// 							classname: 'bg-success text-light',
	// 						});
	// 						this.hitJobPostApi(formData, levelsApprovers, hiringManagers);
	// 					},
	// 					() => {
	// 						this.toastService.show(
	// 							this.translateService.instant('inviews.failed_to_save_inviews_jobs'),
	// 							{
	// 								classname: 'bg-danger text-light',
	// 							},
	// 						);
	// 						this.isLoading = false;
	// 					},
	// 				);
	// 			} else {
	// 				this.hitJobPostApi(formData, levelsApprovers, hiringManagers);
	// 			}
	// 		},
	// 		() => {
	// 			this.isLoading = false;
	// 		},
	// 	);
	// }

	fillExtraFieldsValuesFromForm(): void {
		if (!this.jobExtraFields.length) {
			return;
		}
		const fields: ExtraField[] = [];
		const formInputValue: any = this.jobSubmitForm.getRawValue();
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
		jobExtraFields: ExtraField[],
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
		const jobExtraFields: ExtraField[] = [];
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
		jobExtraFields: ExtraField[],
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
		jobExtraFields: ExtraField[],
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
					gender: formData.isGenderVisible ?? false,
					monthly_salary_range: formData.isMonthlySalaryRangeVisible ?? false,
					marital_status: formData.isMaritalStatusVisible ?? false,
					joining_date: formData.isJoiningDateVisible ?? false,
					org_structure_units:
						this.websiteSettings.show_org_structure_unit && this.orgStructureLevels?.length
							? this.convertVisibilityObjectToIDArray(formData)
							: [],
					sector: !!formData.isSectorVisible,
					expiry_date: !!formData.isJobExpiryDateVisible,
				} as any,
				translations: objectWithoutNullableDataV2(translations),
			};
		}
		const benefits = Object.keys(formData.benefitsFormGroup || {}).filter(key => formData.benefitsFormGroup[key]);
		return ({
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
				applicants_names:
					formData.requisition_type === REQUISITION_TYPES.REPLACEMENT
						? formData.applicants_names?.map((item: { [key: string]: string }) => {
								return Object.values(item)?.[0];
						  })
						: [],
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
				...(isNotNullable(formData.salary_currency) && { salary_currency: formData.salary_currency }),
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
				monthly_salary_range: formData.isMonthlySalaryRangeVisible
					? formData.isMonthlySalaryRangeVisible
					: false,
				marital_status: formData.isMaritalStatusVisible ? formData.isMaritalStatusVisible : false,
				joining_date: formData.isJoiningDateVisible ? formData.isJoiningDateVisible : false,
				org_structure_units:
					this.websiteSettings.show_org_structure_unit && this.orgStructureLevels?.length
						? this.convertVisibilityObjectToIDArray(formData)
						: [],
				sector: !!formData.isSectorVisible,
				expiry_date: !!formData.isJobExpiryDateVisible,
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
		} as unknown) as JobPost;
	}
	convertVisibilityObjectToIDArray(formData: any): string[] {
		return this.orgStructureLevels
			?.map(orgLevel => {
				return formData?.[
					this.createVisibilitySchemaKey({ key: `${ORG_STRUCTURE_PREFIX.ORG_STRUCTURE}_${orgLevel.name}` })
				]
					? orgLevel._id
					: '';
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
			} else if (this.isPublished) {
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
		const formData = this.jobSubmitForm.getRawValue();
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
			this.isPublished &&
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
			key: this.createVisibilitySchemaKey({ key: schema.key }),
			label: 'man_power_plan.visibility',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value:
				this.jobPost?.hidden_fields?.[schema.key] ||
				(schema._id &&
					this.jobPost?.hidden_fields?.org_structure_units.some(org => {
						return org === schema._id;
					})) ||
				false,
			config: {
				labelClasses: 'mx-0 ',
				hideTopLabel: true,
				isSwitch: true,
				switchSize: 'sm',
			},
		};
	}
	createVisibilitySchemaKey({ key }: { key: string }) {
		return `is${pascalCase(key)}Visible`.trim();
	}

	loadJobFormSchema() {
		this.schema = loadJobFormSchema({
			jobPost: this.jobPost,
			websiteSettings: this.websiteSettings,
			jobExtraFields: this.jobExtraFields,
			selectedOrgStructure: this.selectedOrgStructure,
			currentLang: this.currentLang,
			getApproversPrimaryFieldsAnswer: this.getApproversPrimaryFieldsAnswer,
			getOrgStructurePrimaryFieldsAnswer: this.getOrgStructurePrimaryFieldsAnswer,
			getHiringManagerPrimaryFieldsAnswer: this.getHiringManagerPrimaryFieldsAnswer,
			filterByOrg: this.filterByOrg,
			formatDropdownAnswer: this.formatDropdownAnswer,
			canEditRecruiters: this.canEditRecruiters,
			canEditApprovers: this.canEditApprovers,
			canEditHiringManagers: this.canEditHiringManagers,
			getItems: this.getItems,
			formatDynamicInputOptions: this.formatDynamicInputOptions,
			isCopy: this.isCopy,
			canEditOnPublish: this.canEditOnPublish,
		});
		return this.schema;
	}

	loadOrgDependantFields() {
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
	}

	loadMissingOrgStructureAndPatchFormValue({
		data,
		orgStructure,
		orgStructureIndex,
		isOrgStructureIndices,
		formValues,
	}: {
		data: JobTemplate;
		orgStructure: JobSubmitField;
		orgStructureIndex: number[];
		isOrgStructureIndices: boolean;
		formValues: { [key: string]: any };
	}) {
		this.http
			.get(apiPaths.admin.orgStructure.getItem.replace('{id}', data.org_structure as string))
			.subscribe(org_structure => {
				if (orgStructure) {
					this.selectedOrgStructure = org_structure;
					this.orgStructureLevels = this.selectedOrgStructure.levels;
					if (
						isOrgStructureIndices &&
						this.schema?.mainSection?.[orgStructureIndex[0]]?.primaryFieldsGroups?.[orgStructureIndex[1]]
							?.primaryFields?.[orgStructureIndex[2]]?.options?.length
					) {
						this.schema?.mainSection?.[orgStructureIndex[0]]?.primaryFieldsGroups?.[
							orgStructureIndex[1]
						]?.primaryFields?.[orgStructureIndex[2]].options?.unshift({
							_id: (org_structure as OrgStructure)._id,
							option: (org_structure as OrgStructure).name || '',
						});
						this.schema.mainSection[orgStructureIndex[0]].primaryFieldsGroups[
							orgStructureIndex[1]
						].primaryFields[orgStructureIndex[2]] = {
							...this.schema.mainSection[orgStructureIndex[0]].primaryFieldsGroups[orgStructureIndex[1]]
								.primaryFields[orgStructureIndex[2]],
						};
						this.schema.mainSection[orgStructureIndex[0]].primaryFieldsGroups[
							orgStructureIndex[1]
						].primaryFields[orgStructureIndex[2]].answer = this.selectedOrgStructure._id;
					}
					this.loadOrgDependantFields();
					this.patchJobSubmitFormValue({ formValues });
				}
			});
	}

	patchJobSubmitFormValue({ formValues }: { formValues: { [key: string]: any } }) {
		this.jobSubmitForm.patchValue(formValues);
	}

	updateDateEndValidation({
		targetFieldKey,
		date,
		isChildInput = false,
	}: {
		targetFieldKey: string;
		date: NgbDate;
		isChildInput?: boolean;
	}) {
		const targetFieldIndex = this.getFieldIndex({ targetFieldKey });
		if (targetFieldIndex?.length && this.schema) {
			const minDate = fromNgbDateToDate(date);
			minDate.setDate(minDate.getDate() + 2);
			const minGenerateDateObject = generateDateObject(minDate);
			const [
				mainSectionIndex,
				primaryFieldsGroupsIndex,
				primaryFieldsIndex,
				primaryFieldsChildIndex,
			] = targetFieldIndex;

			const input = this.schema?.mainSection?.[mainSectionIndex]?.primaryFieldsGroups?.[primaryFieldsGroupsIndex]
				?.primaryFields?.[primaryFieldsIndex];

			if (isChildInput) {
				input.children?.forEach((child, index) => {
					if (index === primaryFieldsChildIndex) {
						child.validations = {
							...child.validations,
							min: minGenerateDateObject,
						};
					}
				});
			} else {
				input.validations = {
					...input.validations,
					min: minGenerateDateObject,
				};
			}
			this.schema.mainSection[mainSectionIndex].primaryFieldsGroups[primaryFieldsGroupsIndex].primaryFields[
				primaryFieldsIndex
			] = {
				...input,
			};
		}
	}
}
