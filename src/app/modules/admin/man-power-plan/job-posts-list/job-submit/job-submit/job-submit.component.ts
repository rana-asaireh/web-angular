import { Approver } from '@shared/models/approver.model';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { OrgStructure } from '@shared/models/org-structure';
import { AdminsList } from '@shared/models/admin.model';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobPostListService } from '../../job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { OrgStructureService } from '../../../../org-structure/service/org-structure.service';
import { OrgStructureUnitsService } from '../../../../org-structure/org-structure-units/services/org-structure-units.service';
import { SalaryScaleService } from '../../../../offer-settings/salary-scale/service/salary-scale.service';
import { TranslateService } from '@ngx-translate/core';
import { combineLatest, Observable } from 'rxjs';
import {
	FieldsTranslations,
	FinalApprovers,
	HiringManager,
	JobPost,
	JobPostFormModel,
	JobPostGETModel,
	UnitApprover,
} from '@shared/models/job-post.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { JobPostSubmitService } from '../job-post-submit.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { JobExtraFieldsService } from 'src/app/modules/admin/job-extra-fields/service/job-extra-fields.service';
import { yearMonthDay } from '@shared/utilities/dates';
import {
	INACTIVE_INVIEWS_ACCOUNT,
	FIELD_CUSTOMIZATION_TYPES,
	JOB_SUGGESTION_ACTION,
	REDIRECT_AFTER_TIME,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JOB_POST_ITEM_ACTIONS } from '@shared/constants/jobs';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobTemplate, LanguageWithLevel } from '@shared/models/job-template.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import {
	BigFiveMapper,
	InviewsJob,
	InviewsSubscription,
	InviewsTargetedProfileGetModel,
	SelectedInviewsData,
} from '@shared/models/inviews.model';
import { InviewsService } from '@v2/inviews/services/inviews.service';
import { HttpErrorResponse } from '@angular/common/http';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { removeAlpha } from '@shared/utilities/url';
import { TechnicalSettingsService } from '../../../../../technical-settings/services/technical-settings.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { ExtraField, ExtraFieldsList } from '@shared/models/extra-field.model';
import { UpdateRequisitionApproversModalComponent } from '@v2/requisition-settings-v2/components/update-requisition-approvers-modal/update-requisition-approvers-modal.component';

@Component({
	selector: 'hyr-job-submit',
	templateUrl: './job-submit.component.html',
	styleUrls: ['./job-submit.component.scss'],
})
export class JobSubmitComponent implements OnInit, OnDestroy {
	@Input() id = '';
	@Input() formInitialValue: any = null;
	@Input() isEdit = false;
	suggestedJob = JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION;
	requestJob = false;
	isFullDetails = false;
	form: FormGroup = new FormGroup({});
	orgStructureList: OrgStructure[] = [];
	loading = false;
	admins: AdminsList | null = null;
	recruitersList: AdminsList | null = null;
	hiringManagersList: AdminsList | null = null;
	salaryScaleLevels: SalaryScaleLevel[] = [];
	nominatedCandidatesCVsUploaded: boolean[] = [];
	nominatedCandidatesEmailsUnique: boolean[] = [];
	jobHiringManagers: HiringManager[] | undefined;
	jobApprovers: Approver[] | undefined;
	websiteSettings!: WebsiteSettings;
	isCopy = false;
	numberOfApplications = 0;
	fixedStages: string[] = [];
	jobExtraFields: ExtraField[];
	isHiringManagerComment?: boolean;
	hideSaveButton = false;
	isPublish = false;
	canEditOnPublish = true;
	jobPost!: JobPostGETModel;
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
	haveOtherThanBasicKeys = false;
	languagesKnownData: LanguageWithLevel[] | undefined;
	redirectRequestPagePath = 'budget-vacancies';

	constructor(
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private jobPostSubmitService: JobPostSubmitService,
		private orgStructureService: OrgStructureService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private salaryScaleService: SalaryScaleService,
		private translateService: TranslateService,
		private activatedRoute: ActivatedRoute,
		private location: Location,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private jobExtraFieldsService: JobExtraFieldsService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		private localStorageService: LocalStorageService,
		private inviewsService: InviewsService,
		public mainNavService: MainNavMenuService,
		private technicalSettingsService: TechnicalSettingsService,
	) {
		this.jobExtraFields = [];
	}

	ngOnInit(): void {
		this.mainNavService.hideSlider = true;
		this.getDictionaryDefaultLanguage();
		this.jobPostSubmitService.initPermissions();
		this.isCopy = this.activatedRoute?.snapshot?.queryParams?.requisition_type;
		this.suggestedJob =
			this.activatedRoute?.snapshot?.url[0]?.path === 'suggest-vacancy'
				? this.activatedRoute?.snapshot?.params.id
					? JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB
					: JOB_SUGGESTION_ACTION.SUGGEST_JOB
				: JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION;

		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('id') as string;
			if (this.id) {
				this.activatedRoute.queryParams.subscribe(queryStrings => {
					this.jobPostSubmitService.isEditOnBudgetedVacancies = queryStrings.requestJob !== undefined;
					this.requestJob = queryStrings.requestJob !== 'false' && queryStrings.requestJob !== undefined;
					this.isPublish = queryStrings.publish === 'true';
				});
			} else {
				this.jobPostSubmitService.isCreate = true;
				this.isDisabled = false;
			}
		});
		this.loadData();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		if (websiteSettings?.inviews_settings?.enabled) {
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
		this.setRedirectRequestPagePath(websiteSettings);
	}

	setRedirectRequestPagePath(websiteSettings: WebsiteSettings): void {
		if (websiteSettings.job_vacancy_approver_cycle_enabled) {
			this.redirectRequestPagePath = 'budget-vacancy-approval';
		}
	}

	getDictionaryDefaultLanguage(): void {
		this.dictionaryLanguagesService.getDictionaryDefaultLanguage().subscribe((lang: SystemLanguage) => {
			this.defaultLanguage = lang.abbreviation.toUpperCase();
			this.selectedLanguage = lang.abbreviation.toUpperCase();
		});
	}

	loadData(): void {
		this.isLoading = true;

		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		combineLatest([
			this.orgStructureService.getCurrentUserOrgStructures({ deleted: false }),
			this.orgStructureUnitsService.getAdmins({ status: 'active' }),
			// here we need to load salary scale levels
			this.salaryScaleService.getSalaryScaleLevels(),
			this.jobExtraFieldsService.getAll({ limit: this.extraFieldsLimit }),
		]).subscribe(
			([currentUserOrgStructures, admins, salaryScaleStructure, jobExtraFieldsList]) => {
				this.orgStructureList = currentUserOrgStructures.docs;
				this.admins = admins;
				// if id passed, then we are editing job post
				this.salaryScaleLevels = salaryScaleStructure;
				if (!this.id) {
					this.isLoading = false;
					this.loadJobTemplateFields({ jobExtraFieldsList: undefined });
					return;
				}
				// here we need to load job post data
				this.jobPostSubmitService.getJobPost(this.id).subscribe(
					(response: JobPostGETModel) => {
						this.jobPost = response;
						this.loadJobTemplateFields({ jobExtraFieldsList });

						if (response?.basic_details?.org_structure?._id) {
							this.orgStructureService
								.getItem(response?.basic_details?.org_structure?._id, true)
								.subscribe(
									(orgStructure: OrgStructure) => {
										const orgExists = this.orgStructureList.some(
											org => org._id === orgStructure._id,
										);
										if (!orgExists) {
											this.orgStructureList = [orgStructure, ...this.orgStructureList];
										}
										this.loadFormInitialValue();

										setTimeout(() => {
											this.isLoading = false;
										}, 2000);
									},
									() => {
										this.isLoading = false;
									},
								);
						}
						this.isHiringManagerComment = !!response.comment;
						this.languagesKnownData = this.jobPost?.preferable?.languages?.map(({ language, level }) => ({
							...language,
							level,
						}));
					},
					() => {
						this.isLoading = false;
					},
				);
			},
			() => {
				this.isLoading = false;
			},
		);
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

	canEditOnPublishChanged($event: boolean): void {
		this.canEditOnPublish = $event;
	}

	checkForCommentAndSubmitJobForm(): void {
		if (this.websiteSettings?.comment_on_request_job && !this.isHiringManagerComment && this.requestJob) {
			const reasonModal = this.modalService.open(ReasonInputModalComponent, { centered: true });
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

		if ((this.isDisabled ? !this.form.errors : this.form.valid) && this.allNominatedCandidatesEmailsUnique()) {
			const formData = this.form.getRawValue();
			if (this.isFullDetails && this.websiteSettings.multi_employer_enabled) {
				formData.internalHiring = 'both';
			}
			this.generateTranslations();

			if (extraData?.comment) {
				formData.comment = extraData.comment;
			}
			const orgStructure = this.orgStructureList?.find(org => {
				return formData.orgStructure === org._id;
			});
			const levelsApprovers: UnitApprover[] = [];
			const hiringManagers: any[] = [];
			if (orgStructure) {
				orgStructure.levels.forEach(level => {
					const levelHiringManagersControlName = this.jobPostSubmitService.getLevelControlName(
						'orgStructureLevelHiringManagers',
						level,
					);
					const levelApproversControlName = this.jobPostSubmitService.getLevelControlName(
						'orgStructureLevelApprovers',
						level,
					);
					const levelControlName = this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level);
					const levelSelectedUnitId = formData.orgStructureLevels[levelControlName];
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
						if (
							formData.orgStructureLevelHiringManagers &&
							formData.orgStructureLevelHiringManagers[levelHiringManagersControlName]?.length
						) {
							hiringManagers.push({
								admins: formData.orgStructureLevelHiringManagers[levelHiringManagersControlName],
								unit_id: levelSelectedUnitId,
							});
						}
					}
				});
			}

			const isCreate = this.isCurrentProcessCreateJob();

			if (
				this.websiteSettings?.job_vacancy_approver_cycle_enabled &&
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE_VACANCY_APPROVERS) &&
				isCreate
			) {
				this.updateVacancyApprovers({ formData, levelsApprovers, hiringManagers });
			} else {
				this.checkInviewsIntegration(formData, levelsApprovers, hiringManagers);
			}
		}
	}

	updateVacancyApprovers({
		formData,
		levelsApprovers,
		hiringManagers,
	}: {
		formData: JobPostFormModel;
		levelsApprovers: UnitApprover[];
		hiringManagers: UnitApprover[];
	}): void {
		const orgStructureUnits = Object.values(formData.orgStructureLevels || {}).filter(value => value);
		this.jobPostListService.getVacancyApprovers({ orgStructureUnits }).subscribe(approvers => {
			const modal = this.modalService.open(UpdateRequisitionApproversModalComponent);
			modal.componentInstance.approvers = approvers;
			modal.result
				.then((newApprovers: FinalApprovers[]) => {
					formData.job_vacancy_approvers = newApprovers;
					this.checkInviewsIntegration(formData, levelsApprovers, hiringManagers);
				})
				.catch(() => {});
		});
	}

	checkInviewsIntegration(
		formData: JobPostFormModel,
		levelsApprovers: UnitApprover[],
		hiringManagers: UnitApprover[],
	): void {
		this.loading = true;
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

	hitJobPostApi(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		if (this.id) {
			this.fillExtraFieldsValuesFromForm();
			if (!this.isCopy) {
				if (this.isPublish) {
					this.loading = false;
					this.openConfirmationModal('man_power_plan.publish_job_post_confirmation').subscribe(() => {
						this.loading = true;
						this.updateJobPost(
							formData,
							levelsApprovers,
							hiringManagers,
							this.jobExtraFields,
							this.translations,
						);
					});
				} else if (this.suggestedJob === JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB) {
					formData.id = this.id;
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
			this.loading = false;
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
						interview_lang: formData?.[`inviews_language${stage}`],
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
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loading = false;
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
								delay: TOAST_DEFAULT_DELAY,
							});
							this.hitJobPostApi(formData, levelsApprovers, hiringManagers);
						},
						() => {
							this.toastService.show(
								this.translateService.instant('inviews.failed_to_save_inviews_jobs'),
								{
									classname: 'bg-danger text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							this.loading = false;
						},
					);
				} else {
					this.hitJobPostApi(formData, levelsApprovers, hiringManagers);
				}
			},
			() => {
				this.loading = false;
			},
		);
	}

	allNominatedCandidatesCVsUploaded(): boolean {
		return this.nominatedCandidatesCVsUploaded.every(cvUploaded => cvUploaded);
	}

	allNominatedCandidatesEmailsUnique(): boolean {
		return this.nominatedCandidatesEmailsUnique.every(emailUnique => emailUnique);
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
		let data = this.jobPostSubmitService.fromFormModelToAPIModel(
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
		this.loading = true;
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
				this.loading = false;
			},
		);
	}

	createWithBasicDetails(
		formData: any,
		levelsApprovers: UnitApprover[],
		hiringManagers: any[],
		translations: FieldsTranslations,
	): void {
		this.loading = true;
		const jobExtraFields: ExtraField[] = [];
		this.jobPostListService
			.createWithBasicDetails(
				this.jobPostSubmitService.fromFormModelToAPIModel(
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
					this.loading = false;
				},
			);
	}

	updateJobPost(
		formData: any,
		levelsApprovers: UnitApprover[],
		hiringManagers: any[],
		jobExtraFields: ExtraField[],
		translations: FieldsTranslations,
	): void {
		formData.stages = formData.stages?.filter((stage: string) => this.fixedStages.indexOf(stage) === -1);
		this.loading = true;
		const updateFunction = this.isFullDetails ? 'update' : 'updateBasicDetails';
		const payload = this.jobPostSubmitService.fromFormModelToAPIModel(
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
		this.jobPostListService[updateFunction](this.id, payload).subscribe(
			() => {
				this.toastService.show(this.translateService.instant('man_power_plan.updated_successfully'), {
					classname: 'bg-success text-light',
				});
				this.doExtraActions({ comment: formData.comment }).then(() => {
					this.activeModal.close();
				});
			},
			_ => {
				this.loading = false;
			},
			() => {
				this.loading = false;
			},
		);
	}

	clearEmptyInviewsStages(formData: any, payload: JobPost): void {
		payload.stages_clone = payload?.stages_clone?.filter(stage => {
			return !!!(`inviews${stage}` in formData) || formData[`inviews${stage}`];
		});
	}

	seeFullDetails(): void {
		this.isFullDetails = true;
		// when full details button is clicked => new job post => load website settings
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		if (!this.jobExtraFields.length) {
			this.jobExtraFieldsService.getAll({ limit: this.extraFieldsLimit }).subscribe((data: ExtraFieldsList) => {
				this.jobExtraFields = data?.docs || [];
			});
		}
	}

	doExtraActions(passedDataFromForm?: { comment: string }): Promise<any> {
		return new Promise(resolve => {
			// here we need to check if there is additional actions to be done, like approving
			if (this.requestJob) {
				// request job approval
				this.jobPostListService
					.performAction(this.id, JOB_POST_ITEM_ACTIONS.REQUEST_JOB, { comment: passedDataFromForm?.comment })
					.subscribe(_ => {
						resolve({});
						this.toastService.show(this.translateService.instant('man_power_plan.request_successfully'), {
							classname: 'bg-success text-light',
						});

						setTimeout(() => {
							this.router.navigate([`admin/man-power-plan/${this.redirectRequestPagePath}`], {
								queryParams: {
									...this.activatedRoute.snapshot.queryParams,
									page: '1',
									scrollTop: true,
								},
							});
						}, REDIRECT_AFTER_TIME);
					});
			} else if (this.isPublish) {
				this.jobPostListService.performAction(this.id, JOB_POST_ITEM_ACTIONS.PUBLISH_JOB).subscribe(_ => {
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
						const redirectTo = this.jobPost?.requisition_date
							? 'jobs-requisitions'
							: this.redirectRequestPagePath;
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

	goBack(): void {
		this.location.back();
	}

	isFullDetailsChanged(isFullDetails: boolean): void {
		if (isFullDetails) {
			this.seeFullDetails();
		} else {
			this.isFullDetails = isFullDetails;
		}
	}

	fillExtraFieldsValuesFromForm(): void {
		if (!this.jobExtraFields.length) {
			return;
		}
		const fields: ExtraField[] = [];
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
				fields.push(field);
			}
		});
		this.jobExtraFields = fields;
	}

	fillExtraFieldsValuesFromResponse(
		jobExtraFieldsSource: ExtraField[],
		jobExtraFieldsFromJobPost: ExtraField[],
	): void {
		if (!jobExtraFieldsSource?.length) {
			// TBDiscuss: if the extra fields are deleted, it remove the old one.
			this.jobExtraFields = [];
			return;
		}
		// keeps the old extra fields if the extra fields are deleted
		this.jobExtraFields = jobExtraFieldsFromJobPost;
		jobExtraFieldsSource.forEach((field: ExtraField) => {
			// find index from JobPostExtraFields, if field from JobExtraFields is exists
			const index = jobExtraFieldsFromJobPost.findIndex(currentField => currentField.label === field.label);
			if (
				index === -1 &&
				!this.router.url.includes('requestJob') &&
				!this.router.url.includes('publish') &&
				!this.router.url.includes('edit-vacancy')
			) {
				this.jobExtraFields.push(field);
			}
		});
	}

	updateOrgStructureList(orgStructureList: OrgStructure[]): void {
		this.orgStructureList = orgStructureList;
	}

	formDisabled($event: { value: boolean }): void {
		if (this.requestJob) {
			this.hideSaveButton = false;
		} else {
			this.hideSaveButton = $event.value;
		}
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

	// TODO:unify the code with job template and handle duplicates
	generateTranslations(): void {
		const formData = this.form.getRawValue();
		this.translations[this.selectedLanguage] = {
			...(formData.title && { title: formData.title }),
			...(formData.jobDescription && { job_description: formData.jobDescription }),
			...(formData.jobRequirements && { job_requirements: formData.jobRequirements }),
		};
	}

	fillTranslations(): void {
		this.form.get('title')?.patchValue(this.translations[this.selectedLanguage]?.title);
		this.form.get('jobDescription')?.patchValue(this.translations[this.selectedLanguage]?.job_description);
		this.form.get('jobRequirements')?.patchValue(this.translations[this.selectedLanguage]?.job_requirements);
	}

	changeLanguage(language: string): void {
		if (language !== this.defaultLanguage) {
			this.form.get('title')?.setValidators(Validators.maxLength(256));
		} else {
			this.form.get('title')?.setValidators([Validators.required, Validators.maxLength(256)]);
		}
		this.form.get('title')?.updateValueAndValidity();
		this.generateTranslations();
		this.selectedLanguage = language?.toUpperCase();
		this.fillTranslations();
		this.formInitialValue.title = this.translations[this.selectedLanguage]?.title;
		this.formInitialValue.job_description = this.translations[this.selectedLanguage]?.job_description;
		this.formInitialValue.job_requirements = this.translations[this.selectedLanguage]?.job_requirements;
	}

	templateChanged(template: JobTemplate): void {
		Object.keys(template.translations).forEach((lang: string) => {
			this.translations[lang] = {
				title: template.translations[lang].job_title,
				job_description: template.translations[lang].job_description,
				job_requirements: template.translations[lang].job_requirements,
			};
		});
		this.generateTranslations();
	}

	loadFormInitialValue(): void {
		if (this.jobPost) {
			this.formInitialValue = this.jobPostSubmitService.fromAPIModelToFormModel(
				this.jobPost,
				this.websiteSettings,
				this.activatedRoute?.snapshot?.queryParams,
				this.defaultLanguage,
				this.selectedInviewsData,
			);
		}
	}

	loadJobTemplateFields({ jobExtraFieldsList }: { jobExtraFieldsList?: ExtraFieldsList }): void {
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
				this.checkHaveOtherThanBasicKeys();
				this.loadFormInitialValue();
				if (jobExtraFieldsList !== undefined) {
					this.translations = this.jobPost.translations || {};
					this.isFullDetails =
						!!this.jobPost.extra_details || this.activatedRoute?.snapshot?.queryParams?.publish === 'true';
					this.isDisabled = !!(
						this.currentUserService.isHiringManager() &&
						!this.currentUserService.isSuperAdmin() &&
						!this.currentUserService.isSiteEmployer() &&
						!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) &&
						(!this.websiteSettings?.edit_job_on_request ||
							this.jobPost?.latest_status?.status?.name?.includes('Published')) &&
						this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION &&
						((this.jobPostSubmitService.isEditOnBudgetedVacancies &&
							!this.currentUserService.isRecruiter()) ||
							this.requestJob ||
							(!this.isPublish && this.jobPost?.latest_status))
					);
					this.isPublish = this.activatedRoute?.snapshot?.queryParams?.publish === 'true';
					this.jobHiringManagers = this.jobPost.basic_details.hiring_managers;
					this.jobApprovers = this.jobPost.basic_details.approvers;
					this.numberOfApplications = this.jobPost.applicants_count;
					if (this.isFullDetails) {
						if (this.jobPost?.job_extra_fields?.length) {
							this.fillExtraFieldsValuesFromResponse(
								jobExtraFieldsList.docs,
								this.jobPost?.job_extra_fields,
							);
						} else {
							this.jobExtraFields = jobExtraFieldsList?.docs || [];
						}
					}
				}
			});
	}

	checkHaveOtherThanBasicKeys() {
		const basicKeys = {
			job_template: true,
			job_code: true,
			title: true,
			org_structure: true,
			number_of_vacancies: true,
			budgeted: true,
			jobRequestLimited: true,
		};
		this.haveOtherThanBasicKeys = Object.keys(this.visibilityFormStatus).some(
			key => !basicKeys[key] && this.visibilityFormStatus[key],
		);
	}

	/**
	 *	Checks if the current process is to create a job
	 *  That includes Creating a job (not suggested), Converting suggested job, Copying job
	 */
	isCurrentProcessCreateJob(): boolean {
		return (
			(this.id && (this.suggestedJob === JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB || this.isCopy)) ||
			(!this.id && this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION)
		);
	}

	ngOnDestroy(): void {
		this.jobPostSubmitService.isEditOnBudgetedVacancies = false;
		this.mainNavService.hideSlider = false;
	}
}
