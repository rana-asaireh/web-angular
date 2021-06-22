import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { getPaginationInitials } from '@shared/constants';
import { JobSeekers } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { Observable, Subject } from 'rxjs';
import { debounceTime, map, switchMap } from 'rxjs/operators';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { CandidateSearchService } from './services/candidate-search.service';
import { ProccessFiltersService } from './candidates-list/proccess-filters.service';

@Component({
	selector: 'hyr-candidate-search',
	templateUrl: './candidate-search.component.html',
	styleUrls: ['./candidate-search.component.scss'],
})
export class CandidateSearchComponent implements OnInit {
	pagination: Pagination = getPaginationInitials();
	searchQuery = { page: 1, term: '' };
	candidates!: JobSeekers | undefined;
	filters: Filters | null = null;
	loadCandidateSubject = new Subject<any>();
	term = '';
	filterFormGroupValue = {};
	customParams = {};

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private proccessFilterService: ProccessFiltersService,
	) {}

	ngOnInit(): void {
		this.loadCandidateSubject
			.pipe(
				debounceTime(1000),
				switchMap(() => this.loadCandidates()),
			)
			.subscribe(() => {});
	}

	loadCandidates(): Observable<any> {
		this.searchQuery.page = this.pagination?.page;
		return this.candidateSearchService.get(this.searchQuery).pipe(
			map((data: ElasticResponse) => {
				const response = this.proccessFilterService.parseResponse({
					data,
					page: this.pagination.page,
					customFields: this.customParams,
				});
				this.candidates = response.responseData;
				this.filters = response.filters;
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, data?.hits?.hits?.length);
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

	searchForCandidate($event?: any): void {
		if ($event) {
			this.term = $event?.query || '';
		}
		this.pagination.page = 1;
		this.searchQuery = {
			page: this.pagination.page,
			term: this.term,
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
		this.searchQuery = { page: 1, term: '', ...this.customParams };
		this.term = '';
		this.filterFormGroupValue = '';
	}
}
