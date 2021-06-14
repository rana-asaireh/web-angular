import { ElasticResponse, Hit, Aggregations, AggregationBucket } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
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
	customParams = {};

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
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
			map((result: ElasticResponse) => {
				// TODO: extract parsing elasticsearch responses to a separate service
				const jobSeekers = result?.hits?.hits?.map((item: Hit) => {
					return {
						...item._source,
						_id: item._id,
						...this.customParams,
					};
				});
				this.candidates = {
					docs: jobSeekers?.length ? jobSeekers : [],
					page: this.pagination?.page || 1,
					limit: 10,
					// TODO: convert limit to dynamic
					totalPages: (result?.hits?.total?.value || 10) / 10,
					totalDocs: result?.hits?.total?.value,
				};
				const filters: Filters = {};
				if (result?.aggregations) {
					Object.keys(result?.aggregations).forEach(key => {
						const item: Aggregations = result.aggregations[key];

						filters[key] = item.buckets.map((bucket: AggregationBucket) => {
							return {
								_id: bucket.key,
								count: bucket.doc_count,
								value: {
									_id: bucket.key,
									job_seeker: bucket.value?.buckets[0]?.key,
								},
							};
						});
					});
				}

				this.filters = filters;
				this.setPagination(this.pagination?.page, result?.hits?.total?.value, result?.hits?.hits?.length);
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
