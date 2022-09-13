import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { Subject } from 'rxjs';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
//import { CurrentUserService } from '@shared/services/current-user/current-user.service';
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
	loadCandidateSubject = new Subject<any>();
	term = '';
	filterFormGroupValue = {};
	customParams = {};
	updateCachedSection = true;
	reInitFilterCategoryList = true;
	selectedCheckboxes: any = {};
	searchData!: ElasticResponse;
	allAggregations: any;
	updatedUrl = '';
	numberOfCardsToShow = LIMIT_10;
	candidateSearchSchema = candidateSearchSchema;

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		//private currentUserService: CurrentUserService,
		private dynamicFilterService: DynamicFiltersV2Service,
		public route: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(p => {
			this.route.snapshot.queryParams = p;
			Object.keys(p).length > 0 ? this.loadCandidates(true) : this.loadCandidates(false);
		});
		//this.loadCandidates(false);
	}

	// initializeCandidateSearch(): void {
	// 	this.loadCandidates(false);
	// }

	loadCandidates(listCandidates: boolean = true): any {
		//console.log(this.route.snapshot.queryParams);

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

		//console.log('this.route.snapshot.queryParams', this.route.snapshot.queryParams);
		return this.candidateSearchService
			.get({ ...this.searchQuery, ...this.route.snapshot.queryParams })
			.subscribe((data: ElasticResponse) => {
				this.searchData = JSON.parse(JSON.stringify(data));
				const response = this.processFilterService.parseResponse({
					data,
					page: this.pagination.page,
					customFields: this.customParams,
				});

				this.allAggregations = data?.all_aggregations;
				this.dynamicFilterService.setCachedAggregations(data?.all_aggregations);

				if (this.router.url.includes('?')) {
					listCandidates = true;
				}
				if (listCandidates) {
					this.candidates = response.responseData;
				}
				this.filters = response.filters;
				//scrollTo();
				//this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.numberOfCardsToShow);
			});
	}

	// changePage(event: any): void {
	// 	this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
	// 	this.loadCandidates().subscribe();
	// }

	// setPagination(page: number, collectionSize: number, pageSize: number): void {
	// 	if (this.pagination) {
	// 		this.pagination.page = page;
	// 		this.pagination.collectionSize = collectionSize;
	// 		this.pagination.pageSize = pageSize;
	// 	}
	// }

	// setCardsLimits(limit: number): void {
	// 	if (limit > LIMIT_10) {
	// 		this.pagination.page = 1;
	// 	}
	// 	this.numberOfCardsToShow = limit;
	// 	this.loadCandidates();
	// }

	// searchForCandidate($event?: any, page = 1): void {
	// 	this.updateCachedSection = true;
	// 	this.reInitFilterCategoryList = true;
	// 	if ($event) {
	// 		this.term = $event?.query || '';
	// 	}
	// 	this.pagination.page = page;
	// 	this.searchQuery = {
	// 		page: this.pagination.page,
	// 		term: this.term,
	// 		lang: this.currentUserService.getCurrentLanguage(),
	// 		limit: this.numberOfCardsToShow,
	// 		...this.customParams,
	// 	};

	// 	if (this.filterFormGroupValue) {
	// 		this.searchQuery = {
	// 			...this.searchQuery,
	// 			...this.filterFormGroupValue,
	// 		};
	// 	}
	// 	this.loadCandidateSubject.next({});
	// 	this.loadCandidates();
	// }

	// filter($event: any): void {
	// 	this.filterFormGroupValue = $event;
	// }

	// reset(): void {
	// 	this.filters = null;
	// 	this.candidates = undefined;
	// 	this.updateCachedSection = true;
	// 	this.reInitFilterCategoryList = false;
	// 	setTimeout(() => {
	// 		this.reInitFilterCategoryList = true;
	// 	});
	// 	this.searchQuery = {
	// 		page: 1,
	// 		term: '',
	// 		lang: this.currentUserService.getCurrentLanguage(),
	// 		...this.customParams,
	// 		limit: 10,
	// 	};
	// 	this.term = '';
	// 	this.filterFormGroupValue = '';
	// 	this.selectedCheckboxes = {};
	// 	this.route.snapshot.queryParams = {};
	// 	this.initializeCandidateSearch();
	// 	this.numberOfCardsToShow = LIMIT_10;
	// }
}
