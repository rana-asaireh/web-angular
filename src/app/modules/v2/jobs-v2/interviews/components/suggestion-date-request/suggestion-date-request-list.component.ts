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
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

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
	formGroup = new FormGroup({});
	applicationTypeInput?: DynamicInput;
	applicationType = '';
	currentLanguage = '';
	LANGUAGE = LANGUAGE;
	constructor(
		public talentAcquisitionService: TalentAcquisitionService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
		if (this.talentAcquisitionService.isApplicationTypeFilterVisible) {
			this.applicationTypeInput = this.talentAcquisitionService.initializeApplicationTypeInput({
				value:
					this.route.snapshot.queryParams.type ||
					this.talentAcquisitionService.getDefaultApplicationType({ isPostType: true }),
				isFromJobTypes: true,
			});
		}
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.applicationType =
				params.get('type') || this.talentAcquisitionService.getDefaultApplicationType({ isPostType: true });
			this.loadSuggestionDateRequestList();
		});
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	applicationTypeChanged({ value }: { value: string }): void {
		this.filtersV2Service.submitSearch({ key: 'type', value });
	}

	loadSuggestionDateRequestList(): void {
		this.isLoading = true;
		this.talentAcquisitionService
			.getInterviewersSuggestedDatesList(
				objectWithoutNullableDataV2({
					type: this.applicationType,
					...this.route.snapshot.queryParams,
				}),
			)
			.subscribe(data => {
				this.suggestionDateRequestList = data;
				this.noResultsFound = !data.docs.length;
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					data.totalDocs,
					data.limit,
				);
			});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}
}
