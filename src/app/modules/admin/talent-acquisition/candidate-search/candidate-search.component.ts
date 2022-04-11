import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { getPaginationInitials, LANGUAGE } from '@shared/constants';
import { JobSeekers } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { Subject } from 'rxjs';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { CandidateSearchService } from './services/candidate-search.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute } from '@angular/router';

@Component({
	selector: 'hyr-candidate-search',
	templateUrl: './candidate-search.component.html',
	styleUrls: ['./candidate-search.component.scss'],
})
export class CandidateSearchComponent implements OnInit {
	pagination: Pagination = getPaginationInitials();
	searchQuery = { page: 1, term: '', lang: LANGUAGE.EN };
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

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		private currentUserService: CurrentUserService,
		public route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.initializeCandidateSearch();
		// this.loadCandidateSubject
		// 	.pipe(
		// 		debounceTime(DEBOUNCE_TIME),
		// 		switchMap(() => this.loadCandidates()),
		// 	)
		// 	.subscribe(() => {});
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
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
			});
		// .pipe(
		// 	map((data: ElasticResponse) => {
		//
		// 	}),
		// )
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
			...this.customParams,
		};
		console.log('searc f c', this.searchQuery);
		console.log('this.filterFormGroupValue', this.filterFormGroupValue);
		if (this.filterFormGroupValue) {
			this.searchQuery = {
				...this.searchQuery,
				...this.filterFormGroupValue,
			};
		}
		this.loadCandidateSubject.next();
	}

	filter($event: any): void {
		this.filterFormGroupValue = $event;
		this.searchForCandidate();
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
		};
		this.term = '';
		this.filterFormGroupValue = '';
		this.selectedCheckboxes = {};
		this.route.snapshot.queryParams = {};
		this.initializeCandidateSearch();
	}
}
