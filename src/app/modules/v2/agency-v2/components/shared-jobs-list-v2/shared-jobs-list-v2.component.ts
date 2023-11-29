import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { AgencySharedJobsGetModel } from '@shared/models/agency-shared-jobs.model';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';

import { ElasticResponse } from '@shared/models/elastic.model';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { agencySharedJobsSchema } from '@v2/search/schemas/agency-shared-jobs-schema';
import { scrollTo } from '@shared/utilities/scroll-to';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';

@Component({
	selector: 'hyr-shared-jobs-list-v2',
	templateUrl: './shared-jobs-list-v2.component.html',
	styleUrls: ['./shared-jobs-list-v2.component.scss'],
})
export class SharedJobsListV2Component implements OnInit {
	@ViewChild('sharedJobsFilterBuilder') sharedJobsFilterBuilder!: SearchSchemaBuilderComponent;
	agencyId = '';
	sharedJobsList!: AgencySharedJobsGetModel;
	noResultsFound = false;
	params: any = {};
	USER_TYPES = USER_TYPES;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	agencySharedJobsSchema = [...agencySharedJobsSchema];
	websiteSettings!: WebsiteSettings;
	offcanvasSchema = { title: 'others.side_filter_new' };
	isFilterShown = false;
	constructor(
		private agencyService: AgencyService,
		public currentUserService: CurrentUserService,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.agencyId = this.activatedRoute.parent?.snapshot.params?.id;
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadSharedJobs(this.paginationService.pagination.page);
		});
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSetting: WebsiteSettings) => {
			this.websiteSettings = websiteSetting;
		});
	}

	downloadBulkCvTemplate(): void {
		this.agencyService
			.getBulkCvTemplate(!!this.websiteSettings.apply_new_agency_work_flow)
			.subscribe((fileData: { file_key: string }) => {
				downloadFile(
					apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileData.file_key)),
					fileData.file_key,
				);
			});
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.sharedJobsFilterBuilder.reset();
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
			this.paginationService.setPagination(
				this.paginationService.pagination?.page,
				data?.hits?.total?.value,
				this.paginationService.pagination.pageSize,
			);
			this.noResultsFound = !data?.hits?.hits?.length;
			scrollTo();
		});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}
}
