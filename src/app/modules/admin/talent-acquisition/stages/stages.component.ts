import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import {
	BULK_FEEDBACK_SELECTION_CRITERIA,
	getPaginationInitials,
	LANGUAGE,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Applicant, Applicants } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PermissionsService } from '../services/permissions.service';
import { Admin } from '@shared/models/admin.model';
import { APPLICATION_STAGES } from '@shared/constants';
import { Stage } from '@shared/models/stages.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { Filters, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { Location } from '@angular/common';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { JobQuestionsFilterResult } from '@shared/models/job-questions.model';

@Component({
	selector: 'hyr-stages',
	templateUrl: './stages.component.html',
	styleUrls: ['./stages.component.scss'],
})
export class StagesComponent implements OnInit {
	stagesList: Stage[] = [];
	actions: string[] = [];
	applicantsList!: Applicants;
	applicantsSelectionFormGroups: FormGroup[] = [];
	jobId = '';
	jobDetails!: JobPost;
	jobRecruiters: Admin[] = [];
	formGroup: FormGroup = new FormGroup({});
	pagination: Pagination = getPaginationInitials();
	activeStage: Stage = {
		_id: '',
		name: APPLICATION_STAGES.APPLICATION,
		total_job_applications: 0,
		actions: [],
		order: 0,
		fixed_name: '',
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	defaultCurrency = '';
	selectedApplicantsIds: string[] = [];
	filters: Filters | null = null;
	searchQuery: { page?: number; job_post?: string; stage?: string; questionnaire_filters?: string } = {};
	websiteSettings!: WebsiteSettings;
	questionnaireFilters: JobQuestionsFilterResult | undefined;
	leftSideFilterFormValue: any = {};
	filterSchema: FilterValueSchema[] = [];
	urlParams: any = {};
	isLoading = false;
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		public modalService: NgbModal,
		private processFilterService: ProcessFiltersService,
		private permissionsService: PermissionsService,
		private location: Location,
		private currentUserService: CurrentUserService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('jobId') as string;
			this.getJobDetails(this.jobId, true);
		});
		this.getWebsiteSettings();
	}

	getJobDetails(jobId: string, isOnLoad = false): void {
		this.talentAcquisitionService.getJobPostById(jobId).subscribe(data => {
			this.jobDetails = data;
			this.setupStagesList(data.stages_clone);
			this.loadJobRecruiters(data.basic_details.recruiters);
			this.urlParams = this.processFilterService.processFilters([], isOnLoad);
		});
	}

	loadJobRecruiters(jobRecruiters: Admin[]): void {
		this.jobRecruiters = jobRecruiters;
		/* here job recruiters are passed to the service to avoid reloading the job post each time the check is needed
		   the recruiters are used to make sure that when the admin is a hiring manager and a recruiter, the admin is given
		   access correctly */
		if (!this.permissionsService.hasAccessToAllStages(this.jobRecruiters)) {
			// this means this is the hiring manager of the job
			// show only the download cv action
			this.actions.push('show_applicant_cv');
		} else {
			this.actions = [];
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
			this.websiteSettings = settings;
		});
	}

	setupStagesList(stages: any): void {
		let totalCount = 0;
		// always add new static stage at the beginning applications
		stages?.forEach((stage: any) => {
			totalCount += stage.applications_count;
		});

		stages?.unshift({
			name: 'Applications',
			applications_count: totalCount,
			fixed_name: APPLICATION_STAGES.APPLICATION,
		});

		this.stagesList = stages;
		this.getApplicantsList(this.jobId, undefined, undefined, this.urlParams);
	}

	getStage(actionName: string): Stage | null {
		for (const stageObj of this.stagesList) {
			if (stageObj.actions) {
				for (const action of stageObj.actions) {
					if (action.name === actionName) {
						return stageObj;
					}
				}
			}
		}
		return null;
	}

	isSharedStage(stage: Stage): boolean {
		// TODO: remove test code
		console.log('stage', stage);
		return true;
		/* 	if (stage.actions) {
			return !!stage.actions.find(action => action.name === 'shared');
		}
		return false; */
	}

	stageSelected(stage: Stage): void {
		this.urlParams = this.processFilterService.processFilters([], true);
		if (!this.permissionsService.hasAccessToAllStages(this.jobRecruiters) && !this.isSharedStage(stage)) {
			// this means this is the hiring manager of the job so show only the shared stage
			this.toastService.show(
				this.translateService.instant('talent_acquisition.not_allowed_to_access_this_stage'),
				{
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return;
		}
		this.selectedApplicantsIds = [];
		this.activeStage = stage;
		this.getApplicantsList(this.jobId, this.activeStage._id, 1, this.urlParams);
	}

	getApplicantsList(
		jobId: string,
		stageId: string = '',
		page: number = 1,
		params: { lang: string } = { lang: LANGUAGE.EN },
	): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}

		this.searchQuery = {
			page: page || 1,
			job_post: jobId || '',
			...(this.questionnaireFilters?.filters.length && {
				questionnaire_filters: JSON.stringify(this.questionnaireFilters),
			}),
			...params,
		};
		if (stageId) {
			this.searchQuery = {
				...this.searchQuery,
				stage: stageId,
			};
		}

		this.talentAcquisitionService.getApplicantsList({ ...this.searchQuery }).subscribe((data: any) => {
			const response = this.processFilterService.parseResponse({ data, page });
			this.filters = response.filters;
			this.applicantsSelectionFormGroups = response.responseData.docs?.map(() => new FormGroup({}));
			this.applicantsList = response.responseData;
			this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
			this.ref.detectChanges();
			this.formGroup.patchValue({
				selectFirstPage: this.formGroup.value.selectAllPages,
			});
			this.firstPageSelected(this.formGroup.value.selectAllPages);
			scrollTo();
		});
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.getApplicantsList(this.jobId, this.activeStage._id, page, this.urlParams);
	}

	cvUploaded(formData: any): void {
		if (this.jobId) {
			const candidateCvData = {
				jobseeker: formData,
				job_post: this.jobId,
			};
			this.isLoading = true;
			this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(
				() => {
					this.isLoading = false;
					this.toastService.show(
						this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);

					this.closeModal();
					this.getApplicantsList(this.jobId, this.activeStage._id, 1, this.urlParams);
				},
				_ => (this.isLoading = false),
			);
		}
	}

	questionnaireFilterSubmitted(questionnaireFilters: JobQuestionsFilterResult): void {
		this.questionnaireFilters = questionnaireFilters;
		if (this.leftSideFilterFormValue) {
			this.leftSideFilterFormValue.isOnLoad = false;
		}
		this.filter(this.leftSideFilterFormValue);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	applicantToggled(applicantData: Applicant): void {
		const selectedApplicationIndex = this.selectedApplicantsIds.findIndex((id: string) => {
			return applicantData._id === id;
		});

		if (selectedApplicationIndex < 0) {
			this.selectedApplicantsIds.push(applicantData._id);
		} else {
			this.selectedApplicantsIds.splice(selectedApplicationIndex, 1);
		}

		const allPageSelected = this.selectedApplicantsIds?.length === this.applicantsList?.docs?.length;
		this.formGroup.patchValue({
			selectFirstPage: allPageSelected,
		});

		// If user unselects an applicant and select all pages is selected
		// Unselect all pages
		if (!allPageSelected && this.formGroup.value.selectAllPages) {
			this.formGroup.patchValue({
				selectAllPages: false,
			});
		}
	}

	bulkFeedbackSubmitted($event: {
		filter: string;
		selectedStage: string;
		selectionCriteria: string;
		range: { from: number; to: number };
	}): void {
		const params = {};
		if ($event.filter) {
			params[`${$event.filter}_from`] = $event.range.from;
			params[`${$event.filter}_to`] = $event.range.to;
		}

		if (
			$event.selectionCriteria === BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES &&
			!this.selectedApplicantsIds?.length
		) {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.please_select_applications_first'),
				{
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return;
		}

		const bulkFeedbackData = {
			new_application_stage: $event.selectedStage,
			current_application_stage: this.activeStage._id,
			job_post: this.jobId,
			selection_criteria: $event.selectionCriteria,
			selected_applications: this.selectedApplicantsIds,
			all_applications: !!this.formGroup.value.selectAllPages,
			search_query: this.searchQuery,
		};
		this.closeModal();
		this.talentAcquisitionService.submitBulkFeedback(params, bulkFeedbackData).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.candidate_s_moved_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			// refresh the stages
			this.getJobDetails(this.jobId);
			this.formGroup.patchValue({
				selectFirstPage: false,
				selectAllPages: false,
			});
			this.getApplicantsList(this.jobId, this.activeStage._id, 1, this.urlParams);
		});
	}

	filter(formGroupValue: any): void {
		if (formGroupValue?.isOnLoad) {
			return;
		}
		formGroupValue = formGroupValue?.formValue;
		this.leftSideFilterFormValue = formGroupValue;
		this.filterSchema = [
			{
				name: 'agency',
				control: formGroupValue?.agency,
			},
			{
				name: 'registration_form',
				control: formGroupValue?.registration_form,
			},
			{
				name: 'country',
				control: formGroupValue?.location?.country,
			},
			{
				name: 'city',
				control: formGroupValue?.location?.city,
			},
			{
				name: 'functional_area',
				control: formGroupValue?.professionalInformation?.functionalAreas,
			},
			{
				name: 'sector',
				control: formGroupValue?.professionalInformation?.sectors,
			},
			{
				name: 'highest_education',
				control: formGroupValue?.educationalInformation?.highestEducation,
			},
			{
				name: 'current_job_type',
				control: formGroupValue?.professionalInformation?.jobTypes,
			},
			{
				name: 'experience_level',
				control: formGroupValue?.professionalInformation?.experienceLevels,
			},
			{
				name: 'notice_period',
				control: formGroupValue?.professionalInformation?.notice_period,
			},
			{
				name: 'study_field',
				control: formGroupValue?.educationalInformation?.studyMajorsList,
			},
			{
				name: 'languages',
				control: formGroupValue?.educationalInformation?.languages,
			},
			{
				name: 'nationality',
				control: formGroupValue?.demographicallyInformation?.nationalities,
			},
			{
				name: 'visa_status',
				control: formGroupValue?.demographicallyInformation?.visaStatuses,
			},
			{
				name: 'gender',
				control: formGroupValue?.demographicallyInformation?.gender,
			},
			{
				name: 'marital_status',
				control: formGroupValue?.demographicallyInformation?.maritalStatuses,
			},
			{
				name: 'years_of_experience_from',
				control: formGroupValue?.professionalInformation?.yearsOfExperience?.from,
				single: true,
			},
			{
				name: 'years_of_experience_to',
				control: formGroupValue?.professionalInformation?.yearsOfExperience?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.yearsOfExperience?.toEqualsMax,
			},
			{
				name: 'matching_score_from',
				control: formGroupValue?.professionalInformation?.matching_score?.from,
				single: true,
			},
			{
				name: 'matching_score_to',
				control: formGroupValue?.professionalInformation?.matching_score?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.matching_score?.toEqualsMax,
			},
			{
				name: 'salary_from',
				control: formGroupValue?.professionalInformation?.currentlyMonthlySalary?.from,
				single: true,
			},
			{
				name: 'salary_to',
				control: formGroupValue?.professionalInformation?.currentlyMonthlySalary?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.currentlyMonthlySalary?.toEqualsMax,
			},
			{
				name: 'expected_salary_from',
				control: formGroupValue?.professionalInformation?.expectedMonthlySalary?.from,
				single: true,
			},
			{
				name: 'expected_salary_to',
				control: formGroupValue?.professionalInformation?.expectedMonthlySalary?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.expectedMonthlySalary?.toEqualsMax,
			},
			{
				name: 'company_name',
				control: formGroupValue?.professionalInformation?.companyName,
				single: true,
			},
			{
				name: 'university',
				control: formGroupValue?.educationalInformation?.university,
				single: true,
			},
			{
				name: 'age_from',
				control: formGroupValue?.demographicallyInformation?.ageRange?.from,
				single: true,
			},
			{
				name: 'age_to',
				control: formGroupValue?.demographicallyInformation?.ageRange?.to,
				single: true,
				limit: formGroupValue?.demographicallyInformation?.ageRange?.toEqualsMax,
			},
			{
				name: 'name',
				control: formGroupValue?.personalInformation?.name,
				single: true,
			},
			{
				name: 'mobile',
				control: formGroupValue?.personalInformation?.mobileNumber,
				single: true,
			},
			{
				name: 'email',
				control: formGroupValue?.personalInformation?.email,
				single: true,
			},
			{
				name: 'national_id',
				control: formGroupValue?.personalInformation?.nationalNumber,
				single: true,
			},
			{
				name: 'reference_id',
				control: formGroupValue?.personalInformation?.referenceIdNumber,
				single: true,
			},
			{
				name: 'driving_license',
				control: formGroupValue?.otherInformation?.drivingLicense,
				single: true,
			},
			{
				name: 'elevator_pitch',
				control: formGroupValue?.otherInformation?.elevatorPitch,
				single: true,
			},
			{
				name: 'profile_pic',
				control: formGroupValue?.otherInformation?.profilePicture,
				single: true,
			},
			{
				name: 'last_active_in_days',
				control: formGroupValue?.otherInformation?.lastActive,
				single: true,
			},
			{
				name: 'agency',
				control: formGroupValue?.agency,
			},
			{
				name: 'term',
				control: formGroupValue?.query,
				single: true,
			},
			{
				name: 'active_complete',
				control: formGroupValue?.status?.active_complete,
				single: true,
			},
			{
				name: 'active_incomplete',
				control: formGroupValue?.status?.active_incomplete,
				single: true,
			},
			{
				name: 'inactive',
				control: formGroupValue?.status?.inactive,
				single: true,
			},
			{
				name: 'from_internal_database',
				control: formGroupValue?.status?.from_internal_database,
				single: true,
			},
		];
		const params = this.processFilterService.processFilters(this.filterSchema);
		this.urlParams = this.processFilterService.processFilters([], true);
		this.getApplicantsList(this.jobId, this.activeStage._id, 1, params);
	}

	reset(): void {
		this.processFilterService.resetUrlFilters(this.filterSchema);
		this.getApplicantsList(this.jobId, this.activeStage._id);
	}

	goBack(): void {
		this.location.back();
	}

	firstPageSelected(value: boolean): void {
		this.applicantsSelectionFormGroups.forEach((formGroup: FormGroup) => {
			formGroup.patchValue({
				selectApplicant: value,
			});
		});

		if (value) {
			this.selectedApplicantsIds = this.applicantsList.docs.map((applicant: Applicant) => applicant._id);
		} else {
			this.selectedApplicantsIds = [];
		}
	}
}
