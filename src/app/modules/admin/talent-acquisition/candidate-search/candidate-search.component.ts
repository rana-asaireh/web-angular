import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { Subject } from 'rxjs';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { CandidateSearchService } from './services/candidate-search.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute } from '@angular/router';
import { getPaginationInitials } from '@shared/constants/general';
import { LIMIT_10 } from '@shared/constants/inputs';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-candidate-search',
	templateUrl: './candidate-search.component.html',
	styleUrls: ['./candidate-search.component.scss'],
})
export class CandidateSearchComponent implements OnInit {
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
	numberOfCardsToShow = LIMIT_10;

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		private currentUserService: CurrentUserService,
		public route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.initializeCandidateSearch();
	}

	initializeCandidateSearch(): void {
		this.loadCandidates(false);
	}

	loadCandidates(listCandidates: boolean = true): any {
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
				if (listCandidates) {
					this.candidates = response.responseData;
				}
				this.filters = response.filters;
				scrollTo();
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.numberOfCardsToShow);
			});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadCandidates().subscribe();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	setCardsLimits(limit: number): void {
		if (limit > LIMIT_10) {
			this.pagination.page = 1;
		}
		this.numberOfCardsToShow = limit;
		this.loadCandidates();
	}

	searchForCandidate($event?: any, page = 1): void {
		this.updateCachedSection = true;
		this.reInitFilterCategoryList = true;
		if ($event) {
			this.term = $event?.query || '';
		}
		this.pagination.page = page;
		this.searchQuery = {
			page: this.pagination.page,
			term: this.term,
			lang: this.currentUserService.getCurrentLanguage(),
			limit: this.numberOfCardsToShow,
			...this.customParams,
		};

		if (this.filterFormGroupValue) {
			this.searchQuery = {
				...this.searchQuery,
				...this.filterFormGroupValue,
			};
		}
		this.loadCandidateSubject.next({});
		this.loadCandidates();
	}

	filter($event: any): void {
		this.filterFormGroupValue = $event;
	}

	reset(): void {
		this.filters = null;
		this.candidates = undefined;
		this.updateCachedSection = true;
		this.reInitFilterCategoryList = false;
		setTimeout(() => {
			this.reInitFilterCategoryList = true;
		});
		this.searchQuery = {
			page: 1,
			term: '',
			lang: this.currentUserService.getCurrentLanguage(),
			...this.customParams,
			limit: 10,
		};
		this.term = '';
		this.filterFormGroupValue = '';
		this.selectedCheckboxes = {};
		this.route.snapshot.queryParams = {};
		this.initializeCandidateSearch();
		this.numberOfCardsToShow = LIMIT_10;
	}
}
