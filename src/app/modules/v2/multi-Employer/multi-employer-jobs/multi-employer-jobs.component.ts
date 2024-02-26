import { Component, OnInit, ViewChild } from '@angular/core';
import { MultiEmployerService } from '../service/multi-employer.service';
import { FormGroup } from '@angular/forms';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { employerJobsSchema } from '@v2/search/schemas/employer-jobs-schema';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';

@Component({
	selector: 'hyr-multi-employer-jobs',
	templateUrl: './multi-employer-jobs.component.html',
	styleUrls: ['./multi-employer-jobs.component.scss'],
})
export class MultiEmployerJobsComponent implements OnInit {
	@ViewChild('multiEmployerJobsFilterBuilder') multiEmployerJobsFilterBuilder!: SearchSchemaBuilderComponent;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	employerJobsSchema = [...employerJobsSchema];
	websiteSettings!: WebsiteSettings;
	jobPostList: any = {};
	postCount = 0;
	currentUserLanguage = '';
	stats: { count: number; label: string; icon: string; isExpiredJobs?: boolean }[] = [];
	isLoading = false;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	searchInputValue = '';

	constructor(
		private multiEmployerService: MultiEmployerService,
		private websiteSettingsService: WebsiteSettingsService,
		private filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
		private jobSeekerJobsService: JobSeekerJobsService,
		public paginationService: PaginationService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.getJobsList();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.getJobsList();
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(data => (this.websiteSettings = data));
	}

	getJobsList(): void {
		this.isLoading = true;
		this.jobSeekerJobsService
			.getPublicJobsList({
				page: this.paginationService.pagination.page,
				...this.activatedRoute?.snapshot?.queryParams,
				sort: JOB_POST_GENERAL.CREATED_AT,
				requested: true,
				sent: true,
			})
			.subscribe(
				data => {
					this.searchData = data;
					this.filtersV2Service.allAggregations = data?.all_aggregations;
					this.jobPostList = this.filtersV2Service.formatElasticHits(data.hits);
					this.postCount = data?.hits?.total?.value;
					this.paginationService.setPagination(
						this.paginationService.pagination?.page,
						data?.hits?.total?.value,
						this.paginationService.pagination.pageSize,
					);

					this.stats = [
						{
							count: data.multi_employer_module_total_number_of_jobs || 0,
							label: 'multi_employer.total_number_jobs',
							icon: 'ri-briefcase-fill',
						},
						{
							count: data.multi_employer_module_total_number_of_published_jobs || 0,
							label: 'multi_employer.total_number_published_jobs',
							icon: 'ri-checkbox-circle-fill',
						},
						{
							count: data.multi_employer_module_total_number_of_pending_jobs || 0,
							label: 'multi_employer.total_number_pending_jobs',
							icon: 'ri-file-warning-fill',
						},
						{
							count: data.total_expired_count || 0,
							label: 'multi_employer.total_number_expired_jobs',
							icon: 'ri-close-circle-fill',
							isExpiredJobs: true,
						},
						{
							count: data.total_job_applications || 0,
							label: 'multi_employer.total_number_applications',
							icon: 'ri-file-list-fill',
						},
					];
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	takeAction({ jobId, action, reason }: { jobId: string; action: string; reason?: string }): void {
		this.multiEmployerService.jobsAction({ jobId, action, reason }).subscribe(() => {
			this.getJobsList();
		});
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.multiEmployerJobsFilterBuilder.reset();
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.getJobsList();
		}
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		this.paginationService.updateURL();
		scrollTo();
	}
}
