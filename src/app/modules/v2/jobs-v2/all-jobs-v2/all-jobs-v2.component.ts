import { Component, OnInit } from '@angular/core';
import { JobPosts } from '@shared/models/job-post.model';
import { FormGroup } from '@angular/forms';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { allJobsSchema } from '@v2/search/schemas/all-jobs-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { ActivatedRoute, ParamMap } from '@angular/router';

@Component({
	selector: 'hyr-all-jobs-v2',
	templateUrl: './all-jobs-v2.component.html',
	styleUrls: ['./all-jobs-v2.component.scss'],
})
export class AllJobsV2Component implements OnInit {
	jobPosts: JobPosts = {
		docs: [],
		totalDocs: 0,
		totalPages: 0,
		limit: 0,
	};
	params = {};
	webSiteSettings!: WebsiteSettings;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	allJobsSchema = allJobsSchema;

	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		public filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((webSiteSettings: WebsiteSettings) => {
			this.webSiteSettings = webSiteSettings;
		});
		this.activatedRoute.queryParams.subscribe(_ => {
			this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
				const pageNum = Number(params?.get('page'));
				if (this.filtersV2Service.submitClicked) {
					this.filtersV2Service.pagination.page = 1;
					this.filtersV2Service.changePageInUrl(pageNum, 1);
					this.filtersV2Service.submitClicked = false;
				} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
					this.filtersV2Service.pagination.page = pageNum;
				}
				this.getJobsList(this.filtersV2Service.pagination.page);
			});
		});
	}

	getJobsList(page: number): any {
		this.params = {
			...this.activatedRoute.snapshot.queryParams,
			page,
			lang: this.currentUserService.getCurrentLanguage(),
			public_jobs: true,
		};
		this.jobSeekerJobsService.getPublicJobsList(this.params).subscribe((data: any) => {
			this.searchData = data;
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.jobPosts = this.filtersV2Service.formatElasticHits(data.hits);
			this.filtersV2Service.setPagination(
				this.filtersV2Service.pagination?.page,
				data?.hits?.total?.value,
				this.filtersV2Service.pagination.pageSize,
			);
		});
	}

	changePage(page: number): void {
		this.filtersV2Service.changePage(page);
		this.getJobsList(page);
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.getJobsList(1);
		}
	}
}
