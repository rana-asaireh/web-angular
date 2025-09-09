import { Component, OnInit } from '@angular/core';
import { JobPosts } from '@shared/models/job-post.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { allJobsSchema } from '@v2/search/schemas/all-jobs-schema';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { TechnicalSettingsService } from '../../../technical-settings/services/technical-settings.service';
import { FIELD_CUSTOMIZATION_TYPES, JOB_POST_GENERAL } from '@shared/constants/general';
import { FormControl, FormGroup } from '@angular/forms';
import { isMobileView } from '@shared/utilities/mobile-utils';

@Component({
	selector: 'hyr-all-jobs-v2',
	templateUrl: './all-jobs-v2.component.html',
	styleUrls: ['./all-jobs-v2.component.scss'],
})
export class AllJobsV2Component implements OnInit {
	jobPosts!: JobPosts;
	params = {};
	websiteSettings!: WebsiteSettings;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	allJobsSchema = [...allJobsSchema];
	isLoading = true;
	searchInputValue = '';
	listOfCustomizedFilters?: { [key: string]: boolean };
	isCurrentUserLoggedIn = false;
	searchInputAndSchemaBuilderFormGroup = new FormGroup({ term: new FormControl('') });
	isfilterSectionCollapsed = true;
	canShowFilterForloggedInUser = false;
	canShowFilterForNonLoggedInUser = false;

	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
		private technicalSettingsService: TechnicalSettingsService,
	) {}

	ngOnInit(): void {
		this.isfilterSectionCollapsed = isMobileView();
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.checkFilterViewPermissions();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get('term') || '';
			this.getJobsList(this.paginationService.pagination.page);
		});
		this.getListOfExcludedAndIncludedFields();
	}

	getJobsList(page: number): any {
		this.params = {
			...this.activatedRoute.snapshot.queryParams,
			page,
			lang: this.currentUserService.getCurrentLanguage(),
			public_jobs: true,
			activity_status: JOB_POST_GENERAL.PUBLISHED,
		};
		this.jobSeekerJobsService.getPublicJobsList(this.params).subscribe(
			data => {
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

	checkFilterViewPermissions(): void {
		const canShowJobsFilterFromCandidateSide = !this.websiteSettings.hide_jobs_filter_from_candidate_side;
		this.canShowFilterForloggedInUser = canShowJobsFilterFromCandidateSide && this.isCurrentUserLoggedIn;
		this.canShowFilterForNonLoggedInUser = canShowJobsFilterFromCandidateSide && !this.isCurrentUserLoggedIn;
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}

	getListOfExcludedAndIncludedFields(): void {
		this.technicalSettingsService
			.getListOfIncludedAndExcludedFieldsTemplate({ type: FIELD_CUSTOMIZATION_TYPES['all-job'] })
			.subscribe(data => {
				this.listOfCustomizedFilters = data;
			});
	}
}
