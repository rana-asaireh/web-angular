import { Component, OnDestroy, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { JobPostSubmitService } from '../../man-power-plan/job-posts-list/job-submit/job-post-submit.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { SuggestedCandidates } from '@shared/models/suggested-candidates.model';
import { BULK_SHORTLIST_PAGES_TYPE, JobSeeker, SelectionAction } from '@shared/models/applicant';
import { CandidateSearchService } from '../candidate-search/services/candidate-search.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FormGroup } from '@angular/forms';
import { BULK_ACTIONS } from '@shared/constants/stages';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-suggested-candidates',
	templateUrl: './suggested-candidates.component.html',
	styleUrls: ['./suggested-candidates.component.scss'],
})
export class SuggestedCandidatesComponent implements OnInit, OnDestroy {
	jobId = '';
	jobTitle = '';
	isPageSelected = false;
	isAllPagesSelected = false;
	formGroup = new FormGroup({});
	numberOfSelectedCandidates = 0;
	allCandidatesIds: string[] = [];
	showSelectFirstPage = false;
	showSelectAllPages = false;
	canApplyCandidateToJob = false;
	currency = '';
	suggestedCandidates!: SuggestedCandidates;
	currentUserLanguage = '';
	websiteSettings!: WebsiteSettings;
	selectionActions: SelectionAction[] = [];
	filterOptions = [
		{ id: 1, key: 'not_looking', value: 'not_looking' },
		{ id: 2, key: 'casually_looking', value: 'casually_looking' },
		{ id: 3, key: 'actively_looking', value: 'actively_looking' },
	];
	selectedFilter = '';

	constructor(
		private location: Location,
		private route: ActivatedRoute,
		private jobPostSubmitService: JobPostSubmitService,
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionService: TalentAcquisitionService,
		private candidateSearchService: CandidateSearchService,
		private toastService: ToastService,
		public modalService: NgbModal,
		private tagsService: TagsService,
		public paginationService: PaginationService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.generateBulkCandidateInvitationButton();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.selectedFilter = params.get('filter') || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.route.paramMap.subscribe((param: ParamMap) => {
				this.jobId = param.get('jobId') as string;
				this.jobPostSubmitService.getJobPost(this.jobId).subscribe(response => {
					this.jobTitle =
						response?.basic_details?.title || response?.translations?.[this.currentUserLanguage]?.title;
				});
				this.getSuggestedCandidates(this.jobId, this.paginationService.pagination.page);
			});
		});

		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.currency = this.websiteSettings.default_currency;
		this.canApplyCandidateToJob = this.websiteSettings.can_apply_candidate_to_job;
		this.selectionActions = [this.generateBulkCandidateInvitationButton()];
	}

	generateBulkCandidateInvitationButton(): SelectionAction {
		return {
			key: BULK_ACTIONS.JOB_INVITE_CANDIDATES,
			label: this.canApplyCandidateToJob
				? 'talent_acquisition.bulk_shortlist'
				: 'talent_acquisition.send_invite_to_selected',
			roles: [FIXED_ROLES.recruiter.key],
			permissions: [ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT],
		};
	}

	getCandidatesIds(): string[] {
		return this.suggestedCandidates?.docs?.map(({ jobseekers }) => jobseekers?._id) || [];
	}

	openBulkInviteCandidates(): void {
		const selectedApplicantsIds = this.formGroup.value.selectedCandidatesIds;
		this.talentAcquisitionService.openBulkInviteCandidates({
			currentJobId: this.jobId,
			canApplyCandidatesToJob: this.canApplyCandidateToJob,
			selectedApplicantsIds: this.isAllPagesSelected
				? this.getNonSelectedSeekers({ selectedApplicantsIds })
				: selectedApplicantsIds,
			allPagesSelected: this.isAllPagesSelected,
			search_query: { job_post: this.jobId },
			type: BULK_SHORTLIST_PAGES_TYPE.SUGGESTED_CANDIDATES,
		});
	}

	getNonSelectedSeekers({ selectedApplicantsIds }: { selectedApplicantsIds: string[] }): string[] {
		return (
			this.suggestedCandidates?.docs
				?.map(({ jobseekers }) => jobseekers?._id)
				?.filter(id => !selectedApplicantsIds?.includes(id)) || []
		);
	}

	goBack(): void {
		this.location.back();
	}

	getSuggestedCandidates(jobId: string, page = 1): void {
		this.talentAcquisitionService.getSuggestedCandidates(jobId, this.selectedFilter, page).subscribe(response => {
			this.suggestedCandidates = response;
			this.allCandidatesIds = this.getCandidatesIds();
			this.showSelectFirstPage = (this.suggestedCandidates?.docs?.length || 0) > 0;
			this.showSelectAllPages = (this.suggestedCandidates?.totalPages || 1) > 1;
			this.resetSelectors();
			this.paginationService.setPagination(response.page || 1, response.totalDocs || 0, response.limit || 10);
		});
		this.modalService.dismissAll();
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	addTags(event: any, jobseeker: JobSeeker): void {
		const tags = this.tagsService.concatenateTags(event, jobseeker);
		this.submitTags(tags, jobseeker._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
			});
		});
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	onSelectPage({ checked, isSelectAllPagesEvent }: { checked: boolean; isSelectAllPagesEvent: boolean }): void {
		this.isPageSelected = checked;
		this.isAllPagesSelected = isSelectAllPagesEvent && checked;
		this.numberOfSelectedCandidates = this.isPageSelected ? this.allCandidatesIds?.length : 0;
	}

	updateNumberOfCandidates(): void {
		this.numberOfSelectedCandidates = this.formGroup?.value?.selectedCandidatesIds?.length || 0;
	}

	resetSelectors(): void {
		this.isPageSelected = false;
		this.numberOfSelectedCandidates = 0;
	}

	ngOnDestroy(): void {
		this.modalService.dismissAll();
	}
}
