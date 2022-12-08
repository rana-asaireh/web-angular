import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Component, OnInit } from '@angular/core';
import { AgencySharedJobsGetModel } from '@shared/models/agency-shared-jobs.model';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { agencySharedJobsSchema } from '@v2/search/schemas/agency-shared-jobs-schema';
import { scrollTo } from '@shared/utilities/scroll-to';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-shared-jobs-list-v2',
	templateUrl: './shared-jobs-list-v2.component.html',
	styleUrls: ['./shared-jobs-list-v2.component.scss'],
})
export class SharedJobsListV2Component implements OnInit {
	agencyId = '';
	sharedJobsList!: AgencySharedJobsGetModel;
	noResultsFound = false;
	params: any = {};
	USER_TYPES = USER_TYPES;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	agencySharedJobsSchema = agencySharedJobsSchema;
	websiteSettings!: WebsiteSettings;

	constructor(
		private agencyService: AgencyService,
		public currentUserService: CurrentUserService,
		public filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.agencyId = this.activatedRoute.parent?.snapshot.params?.id;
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
				this.loadSharedJobs(this.filtersV2Service.pagination.page);
			});
		});
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSetting: WebsiteSettings) => {
			this.websiteSettings = websiteSetting;
		});
	}

	downloadBulkCvTemplate(): void {
		this.agencyService.getBulkCvTemplate().subscribe((fileData: { file_key: string }) => {
			downloadFile(
				apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileData.file_key)),
				fileData.file_key,
			);
		});
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
	}

	loadSharedJobs(page: number = 1): void {
		if (this.agencyId) {
			this.params = {
				...this.activatedRoute.snapshot.queryParams,
				agency: this.agencyId,
			};
		}
		this.agencyService.getSharedJobs({ page, ...this.params }).subscribe((data: any) => {
			this.sharedJobsList = this.filtersV2Service.formatElasticHits(data.hits);
			this.searchData = data;
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.filtersV2Service.setPagination(
				this.filtersV2Service.pagination?.page,
				data?.hits?.total?.value,
				this.filtersV2Service.pagination.pageSize,
			);
			this.noResultsFound = !data?.hits?.hits?.length;
			scrollTo();
		});
	}

	changePage(event: number): void {
		this.filtersV2Service.changePage(event);
		this.loadSharedJobs(this.filtersV2Service.pagination.page);
	}
}
