import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { LIMIT_10 } from '@shared/constants/inputs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { candidateSearchSchema } from '@v2/search/schemas/candidate-search-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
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

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private filtersV2Service: FiltersV2Service,
		public route: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(param => {
			this.route.paramMap.subscribe((params: ParamMap) => {
				const pageNum = Number(params?.get('page'));
				if (this.filtersV2Service.submitClicked) {
					this.filtersV2Service.pagination.page = 1;
					this.filtersV2Service.changePageInUrl(pageNum, 1);
					this.filtersV2Service.submitClicked = false;
				} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
					this.filtersV2Service.pagination.page = pageNum;
				}
				Object.keys(param).length > 0 ? this.loadCandidates(true) : this.loadCandidates(false);
			});
		});
	}

	resetEventHandle(value: boolean): void {
		this.resetFlag = value;
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadCandidates(value);
		}
	}

	loadCandidates(listCandidates: boolean): any {
		const activeCheckboxes = listCandidates ? this.route.snapshot.queryParams : {};
		this.searchQuery.page = this.filtersV2Service.pagination?.page;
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
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;

				// to load data after reset
				if (this.router.url.includes('?')) {
					listCandidates = true;
				}
				if (listCandidates || this.resetFlag) {
					this.candidates = this.filtersV2Service.formatElasticHits(data.hits);
					this.resetFlag = false;
				}
			});
	}

	changePage(event: number): void {
		this.filtersV2Service.changePage(event);
		this.loadCandidates(true);
	}

	setCardsLimits(limit: number): void {
		if (limit > LIMIT_10) {
			this.filtersV2Service.pagination.page = 1;
		}
		this.numberOfCardsToShow = limit;
		this.loadCandidates(true);
	}
}
