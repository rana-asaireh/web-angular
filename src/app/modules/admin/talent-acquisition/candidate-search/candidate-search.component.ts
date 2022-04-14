import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { DEBOUNCE_TIME, getPaginationInitials, LANGUAGE } from '@shared/constants';
import { JobSeekers } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { Observable, Subject } from 'rxjs';
import { debounceTime, map, switchMap } from 'rxjs/operators';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { CandidateSearchService } from './services/candidate-search.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { scrollTo } from '@shared/utilities/scroll-to';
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

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		private currentUserService: CurrentUserService,
		public route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.initializeCandidateSearch();
		this.loadCandidateSubject
			.pipe(
				debounceTime(DEBOUNCE_TIME),
				switchMap(() => this.loadCandidates()),
			)
			.subscribe(() => {});
	}

	initializeCandidateSearch(): void {
		this.loadCandidates(false).subscribe();
	}

	loadCandidates(listCandidates: boolean = true): Observable<any> {
		const activeCheckboxes = listCandidates ? this.route.snapshot.queryParams : {};
		this.searchQuery.page = this.pagination?.page;
		this.searchQuery = {
			...this.searchQuery,
			...activeCheckboxes,
		};

		return this.candidateSearchService.get({ ...this.searchQuery, ...this.route.snapshot.queryParams }).pipe(
			map((data: ElasticResponse) => {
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
				scrollTo();
			}),
		);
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
