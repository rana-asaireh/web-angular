import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { JOBS_TABS, JOB_STATUS } from '@shared/constants/jobs';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { EditJobPostEvent, JobPost, JobPostList } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/org-structure';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isNotNullable } from '@shared/utilities/object';
import { getJobsBudgetVacanciesApprovalSchema } from '@v2/search/schemas/jobs-budget-vacancies-approval-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { Observable } from 'rxjs';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';

@Component({
	selector: 'hyr-jobs-budget-vacancy-approval-v2',
	templateUrl: './jobs-budget-vacancy-approval-v2.component.html',
	styleUrls: ['./jobs-budget-vacancy-approval-v2.component.scss'],
})
export class JobsBudgetVacancyApprovalV2Component implements OnInit {
	userOrgStructures: OrgStructure[] = [];
	websiteSettings!: WebsiteSettings;
	jobPostList?: JobPostList;
	form: FormGroup = new FormGroup({});
	postsFormGroup = new FormGroup({});
	selectedOrgStructId = '';
	params: { [key: string]: boolean | string } = {};
	selectedJobs: string[] = [];
	selectAllJobs = false;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	budgetVacanciesApprovalSchema: FiltersSchema[] = [];
	type = JOBS_TABS.BUDGETED_VACANCY_APPROVAL;
	currentUserLanguage = '';
	jobPermissions: { [key: string]: boolean } = {};
	VACANCY_REQUESTED_REJECTED = JOB_STATUS.VACANCY_REQUESTED_REJECTED;

	constructor(
		private currentUserService: CurrentUserService,
		private jobSeekerJobsService: JobSeekerJobsService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private jobPostListService: JobPostListService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.budgetVacanciesApprovalSchema = getJobsBudgetVacanciesApprovalSchema();
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.initRoles();
		this.queryParamsListener();
	}

	queryParamsListener(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.selectedOrgStructId = this.activatedRoute.snapshot.queryParams?.org;
			this.form.controls?.orgStructDropdown?.setValue(this.selectedOrgStructId || null);
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadPosts();
		});
	}

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.loadPosts();
		}
	}

	initRoles(): void {
		this.jobPermissions = this.jobPostListService.initRoles({ websiteSettings: this.websiteSettings });
	}

	loadPosts(): void {
		this.params = {
			...(isNotNullable(this.selectedOrgStructId) && { org_structure: this.selectedOrgStructId }),
			...this.activatedRoute?.snapshot?.queryParams,
			vacancy_approval: true,
		};
		this.jobSeekerJobsService
			.getPublicJobsList({
				...this.params,
				page: this.paginationService.pagination.page,
				sort: JOB_POST_GENERAL.CREATED_AT,
			})
			.subscribe((data: ElasticResponse) => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.jobPostList = this.filtersV2Service.formatElasticHits(data.hits);
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);
				if (this.activatedRoute.snapshot.queryParams?.scrollTop) {
					scrollTo();
					this.filtersV2Service.deleteQueryParamWithRemoveFromBrowserHistory('scrollTop');
				}
			});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}

	deleteJobPostItem(jobPostId: string): void {
		this.jobPostListService.deleteJobPostItem({ jobPostId }).subscribe(() => {
			this.loadPosts();
		});
	}

	jobPostUpdated(): void {
		this.loadPosts();
	}

	jobPostActionClicked({
		action,
		jobPost,
		requestJob,
	}: {
		action: string;
		jobPost?: JobPost;
		requestJob?: boolean;
	}): void {
		if (action === 'update') {
			this.jobPostUpdated();
		} else {
			const result = this.jobPostListService.jobPostActionClicked({ action, jobPost, requestJob });
			if (result instanceof Observable) {
				result.subscribe(() => {
					this.jobPostUpdated();
				});
			}
		}
	}

	openDetails(jobPost: JobPost): void {
		this.jobPostListService.openJobDetails({ jobPostId: jobPost._id });
	}

	openJobPostSubmit({ jobPost, requestJob }: EditJobPostEvent): void {
		this.jobPostListService.openJobPostSubmit({ jobPostId: jobPost._id, requestJob });
	}
}
