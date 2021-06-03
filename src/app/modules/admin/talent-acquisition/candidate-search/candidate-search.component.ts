import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants';
import { JobSeekers } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { Observable, Subject } from 'rxjs';
import { debounceTime, map, switchMap } from 'rxjs/operators';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { CandidateSearchService } from './services/candidate-search.service';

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

	constructor(
		private candidateSearchService: CandidateSearchService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.loadCandidateSubject
			.pipe(
				debounceTime(200),
				switchMap(() => this.loadCandidates()),
			)
			.subscribe(() => {});
	}

	loadCandidates(): Observable<any> {
		this.searchQuery.page = this.pagination?.page;
		return this.candidateSearchService.get(this.searchQuery).pipe(
			map((result: any) => {
				this.candidates = result.data;
				this.filters = result.filter;
				this.setPagination(result.data.page, result.data.totalDocs, result.data.limit);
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

	search($event?: any): void {
		this.pagination.page = 1;
		this.searchQuery = {
			page: this.pagination.page,
			term: $event?.query || '',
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
		this.search();
	}
	reset(): void {
		this.filters = null;
		this.candidates = undefined;
		this.searchQuery = { page: 1, term: '' };
		this.term = '';
		this.filterFormGroupValue = '';
	}
}
