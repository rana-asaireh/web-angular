import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LIMIT_10 } from '@shared/constants/inputs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { candidateSearchSchema } from '@v2/search/schemas/candidate-search-schema';
import { DynamicFiltersV2Service } from '@v2/search/services/dynamic-filters-v2.service';
import { SharedV2Service } from '@v2/search/services/shared-v2.service';
@Component({
	selector: 'hyr-candidate-search-v2',
	templateUrl: './candidate-search-v2.component.html',
	styleUrls: ['./candidate-search-v2.component.scss'],
})
export class CandidateSearchV2Component implements OnInit {
	searchQuery = { page: 1, term: '', lang: LANGUAGE.EN, limit: 10 };
	candidates!: JobSeekers | undefined;
	customParams = {};
	selectedCheckboxes: any = {};
	searchData!: ElasticResponse;
	numberOfCardsToShow = LIMIT_10;
	candidateSearchSchema = candidateSearchSchema;
	resetFlag = false;
	withDynamicFilter = true;
	isPageResetToOne = false;

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		private dynamicFilterService: DynamicFiltersV2Service,
		public route: ActivatedRoute,
		private router: Router,
		public sharedV2Service: SharedV2Service,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(p => {
			this.route.snapshot.queryParams = p;
			Object.keys(p).length > 0 ? this.loadCandidates(true) : this.loadCandidates(false);
		});
	}

	resetEventHandle(value: boolean): void {
		this.resetFlag = value;
	}

	loadCandidates(listCandidates: boolean): any {
		const activeCheckboxes = listCandidates ? this.route.snapshot.queryParams : {};
		this.searchQuery.page = this.sharedV2Service.pagination?.page;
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
					page: this.sharedV2Service.pagination.page,
					customFields: this.customParams,
				});

				this.dynamicFilterService.allAggregations = data?.all_aggregations;

				if (this.router.url.includes('?')) {
					listCandidates = true;
				}
				if (listCandidates || this.resetFlag) {
					this.candidates = response.responseData;
					this.resetFlag = false;
				}
			});
	}

	changePage(event: number): void {
		this.sharedV2Service.changePage(event);
		this.loadCandidates(true);
	}

	setCardsLimits(limit: number): void {
		if (limit > LIMIT_10) {
			this.sharedV2Service.pagination.page = 1;
		}
		this.numberOfCardsToShow = limit;
		this.loadCandidates(true);
	}
}
