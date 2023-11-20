import { Component, OnInit, ViewChild } from '@angular/core';
import { JobPosts } from '@shared/models/job-post.model';
import { FormGroup } from '@angular/forms';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { allJobsSchema } from '@v2/search/schemas/all-jobs-schema';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';

@Component({
	selector: 'hyr-all-jobs-v2',
	templateUrl: './all-jobs-v2.component.html',
	styleUrls: ['./all-jobs-v2.component.scss'],
})
export class AllJobsV2Component implements OnInit {
	@ViewChild('allJobsFilterBuilder') allJobsFilterBuilder!: SearchSchemaBuilderComponent;
	jobPosts!: JobPosts;
	params = {};
	webSiteSettings!: WebsiteSettings;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	allJobsSchema = [...allJobsSchema];
	isLoading = true;
	searchInputValue = '';

	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((webSiteSettings: WebsiteSettings) => {
			this.webSiteSettings = webSiteSettings;
		});
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get('term') || '';
			this.getJobsList(this.paginationService.pagination.page);
		});
	}

	getJobsList(page: number): any {
		this.params = {
			...this.activatedRoute.snapshot.queryParams,
			page,
			lang: this.currentUserService.getCurrentLanguage(),
			public_jobs: true,
		};
		this.jobSeekerJobsService.getPublicJobsList(this.params).subscribe(
			(data: any) => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.jobPosts = this.filtersV2Service.formatElasticHits(data.hits);
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.router.navigate([], { queryParams: {} });
	}
}
