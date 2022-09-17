import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { ActivatedRoute, Router } from '@angular/router';
import { getPaginationInitials } from '@shared/constants/general';
import { LIMIT_10 } from '@shared/constants/inputs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { candidateSearchSchema } from '../../schemas/candidate-search-schema';
import { DynamicFiltersV2Service } from '../../services/dynamic-filters-v2.service';

@Component({
	selector: 'hyr-candidate-search-v2',
	templateUrl: './candidate-search-v2.component.html',
	styleUrls: ['./candidate-search-v2.component.scss'],
})
export class CandidateSearchV2Component implements OnInit {
	pagination: Pagination = getPaginationInitials();
	searchQuery = { page: 1, term: '', lang: LANGUAGE.EN, limit: 10 };
	candidates!: JobSeekers | undefined;
	filters: Filters | null = null;
	customParams = {};
	selectedCheckboxes: any = {};
	searchData!: ElasticResponse;
	numberOfCardsToShow = LIMIT_10;
	candidateSearchSchema = candidateSearchSchema;
	resetFlag = false;

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		private dynamicFilterService: DynamicFiltersV2Service,
		public route: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(p => {
			this.route.snapshot.queryParams = p;
			Object.keys(p).length > 0 ? this.loadCandidates(true) : this.loadCandidates(false);
		});
	}

	resetEventHandle(value: boolean) {
		this.resetFlag = value;
	}

	loadCandidates(listCandidates: boolean): any {
		const activeCheckboxes = listCandidates ? this.route.snapshot.queryParams : {};
		this.searchQuery.page = this.pagination?.page;
		Object.keys(this.searchQuery).forEach((prop: string) => {
			if (!activeCheckboxes[prop] && prop !== 'lang' && prop !== 'page') {
				delete this.searchQuery[prop];
			}
		});

		this.searchQuery = {
			...this.searchQuery,
			...activeCheckboxes,
			limit: this.numberOfCardsToShow,
			...this.customParams,
		};
		return this.candidateSearchService
			.get({ ...this.searchQuery, ...this.route.snapshot.queryParams })
			.subscribe((data: ElasticResponse) => {
				this.searchData = JSON.parse(JSON.stringify(data));
				const response = this.processFilterService.parseResponse({
					data,
					page: this.pagination.page,
					customFields: this.customParams,
				});

				this.dynamicFilterService.setCachedAggregations(data?.all_aggregations);

				if (this.router.url.includes('?')) {
					listCandidates = true;
				}
				if (listCandidates || this.resetFlag) {
					this.candidates = response.responseData;
					this.resetFlag = false;
				}
				this.filters = response.filters;
			});
	}
}
