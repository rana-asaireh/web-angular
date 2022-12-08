import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Applicants } from '@shared/models/applicant';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { myJobsSchema } from '@v2/search/schemas/my-jobs-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { JobsService } from 'src/app/modules/job-seeker/jobs/services/jobs.service';

@Component({
	selector: 'hyr-my-jobs-v2',
	templateUrl: './my-jobs-v2.component.html',
	styleUrls: ['./my-jobs-v2.component.scss'],
})
export class MyJobsV2Component implements OnInit {
	myJobsList: Applicants = {
		docs: [],
		page: 1,
		limit: 10,
		totalDocs: 0,
		totalPages: 0,
	};
	params: any = {};
	websiteSettings!: WebsiteSettings;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	myJobsSchema = myJobsSchema;

	constructor(
		private jobsService: JobsService,
		private userService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		public filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.websiteSettings = websiteSettings;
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
				this.loadMyJobs(this.filtersV2Service.pagination.page);
			});
		});
	}

	loadMyJobs(page: number): void {
		this.params = {
			...this.activatedRoute.snapshot.queryParams,
			page,
			lang: this.userService.getCurrentLanguage(),
		};
		this.jobsService.getMyJobs(this.userService.getUserData().user._id, this.params).subscribe(data => {
			this.searchData = data;
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.myJobsList = this.filtersV2Service.formatElasticHits(data.hits);
			this.filtersV2Service.setPagination(
				this.filtersV2Service.pagination?.page,
				data?.hits?.total?.value,
				this.filtersV2Service.pagination.pageSize,
			);
		});
	}

	changePage(page: number): void {
		this.filtersV2Service.changePage(page);
		this.loadMyJobs(page);
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadMyJobs(1);
		}
	}
}
