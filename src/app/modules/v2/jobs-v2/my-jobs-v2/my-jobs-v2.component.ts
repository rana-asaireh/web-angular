import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { Applicants } from '@shared/models/applicant';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';
import { myJobsSchema } from '@v2/search/schemas/my-jobs-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { JobsService } from 'src/app/modules/job-seeker/jobs/services/jobs.service';

@Component({
	selector: 'hyr-my-jobs-v2',
	templateUrl: './my-jobs-v2.component.html',
	styleUrls: ['./my-jobs-v2.component.scss'],
})
export class MyJobsV2Component implements OnInit {
	@ViewChild('myJobsFilterBuilder') myJobsFilterBuilder!: SearchSchemaBuilderComponent;
	myJobsList!: Applicants;
	params: any = {};
	websiteSettings!: WebsiteSettings;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	myJobsSchema = [...myJobsSchema];

	constructor(
		private jobsService: JobsService,
		private userService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.websiteSettings = websiteSettings;
		});
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadMyJobs(this.paginationService.pagination.page);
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
			this.paginationService.setPagination(
				this.paginationService.pagination?.page,
				data?.hits?.total?.value,
				this.paginationService.pagination.pageSize,
			);
		});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
		scrollTo();
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.myJobsFilterBuilder.reset();
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadMyJobs(1);
		}
	}
}
