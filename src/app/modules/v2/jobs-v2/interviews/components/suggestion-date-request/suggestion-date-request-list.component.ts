import { Component, OnInit } from '@angular/core';
import { InterviewGETModelPaginated } from '@shared/models/interview.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { suggestionDateRequestListSchema } from '@v2/search/schemas/suggestion-date-request-List-schema';

@Component({
	selector: 'hyr-suggestion-date-request-list',
	templateUrl: './suggestion-date-request-list.component.html',
	styleUrls: ['./suggestion-date-request-list.component.scss'],
})
export class SuggestionDateRequestListComponent implements OnInit {
	suggestionDateRequestList!: InterviewGETModelPaginated;
	noResultsFound = false;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	suggestionDateRequestListSchema = [...suggestionDateRequestListSchema];
	websiteSettings!: WebsiteSettings;
	searchInputValue = '';
	isLoading = false;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.loadSuggestionDateRequestList();
		});

		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	loadSuggestionDateRequestList(): void {
		this.isLoading = true;
		this.talentAcquisitionService
			.getInterviews({
				...this.route.snapshot.queryParams,
				status: 'scheduled',
			})
			.subscribe((data: any) => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.suggestionDateRequestList = this.filtersV2Service.formatElasticHits(data.hits);
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);
				this.noResultsFound = !data?.hits?.hits?.length;
			});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}
}
