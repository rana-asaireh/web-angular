import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { JOBS_TABS } from '@shared/constants/jobs';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { JobPost, JobPostList } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/org-structure';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isNotNullable } from '@shared/utilities/object';
import { getJobsBudgetVacanciesApprovalSchema } from '@v2/search/schemas/jobs-budget-vacancies-approval-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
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
	params: any = {};
	selectedJobs: string[] = [];
	selectAllJobs = false;
	canUpdate = false;
	canDelete = false;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	budgetVacanciesApprovalSchema: FiltersSchema[] = [];
	type = JOBS_TABS.BUDGETED_VACANCY_APPROVAL;
	currentUserLanguage = '';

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
		let subscriptionGotData = false;
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.initRoles();
		// To not call listener twice.
		if (Object.keys(this.websiteSettings).length && !subscriptionGotData) {
			subscriptionGotData = true;
			this.queryParamsListener();
		}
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
		const isSuperAdmin = this.currentUserService.isSuperAdmin();
		const isSiteManager = this.currentUserService.isSiteManager();

		this.canUpdate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			isSuperAdmin ||
			isSiteManager;

		this.canDelete =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_DELETE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			isSuperAdmin ||
			isSiteManager;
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

	resetFormData(): void {
		this.params = [];
		this.paginationService.pagination.page = 1;
		this.selectAllJobs = false;
	}

	deleteJobPostItem(jobPostId: string): void {
		this.jobPostListService.deleteJobPostItem(jobPostId).subscribe(() => {
			this.loadPosts();
		});
	}

	jobPostUpdated(): void {
		this.loadPosts();
	}

	clickedAction(result: { action: string; jobPost?: JobPost; requestJob?: boolean }): void {
		if (result?.action === 'update') {
			this.jobPostUpdated();
		} else {
			this.jobPostListService.clickedAction(result);
		}
	}

	openDetails(jobPost: JobPost): void {
		this.jobPostListService.openJobDetails(jobPost._id);
	}
}
