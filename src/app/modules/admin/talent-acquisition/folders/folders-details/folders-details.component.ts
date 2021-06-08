import { Folder } from '@shared/models/folder.model';
import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { Component, OnInit } from '@angular/core';
import { ElasticResponse, Hit, Aggregations, AggregationBucket } from '@shared/models/elastic.model';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Subject, Observable } from 'rxjs';
import { debounceTime, switchMap, map } from 'rxjs/operators';
import { getPaginationInitials } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { CandidateSearchService } from '../../candidate-search/services/candidate-search.service';

@Component({
	selector: 'hyr-folders-details',
	templateUrl: './folders-details.component.html',
	styleUrls: ['./folders-details.component.scss'],
})
export class FoldersDetailsComponent implements OnInit {
	folderJobseekers!: any;
	folderName = '';
	folderId = '';
	loadCandidateSubject = new Subject<any>();
	pagination: Pagination = getPaginationInitials();
	searchQuery = { page: 1, term: '', folder: '' };
	filters: Filters | null = null;
	term = '';
	filterFormGroupValue = {};

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private route: ActivatedRoute,
		private candidateSearchService: CandidateSearchService,
	) {}

	ngOnInit(): void {
		this.folderId = this.route.snapshot.paramMap.get('id') || '';
		this.talentAcquisitionService.getFolderData(this.folderId).subscribe((data: Folder) => {
			this.folderName = data.name || '';
		});
		this.loadCandidateSubject
			.pipe(
				debounceTime(1000),
				switchMap(() => this.loadCandidates()),
			)
			.subscribe(() => {});
	}
	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	filter($event: any): void {
		this.filterFormGroupValue = $event;
		this.searchForCandidate();
	}
	reset(): void {
		this.filters = null;
		this.folderJobseekers = undefined;
		this.searchQuery = { page: 1, term: '', folder: this.folderId };
		this.term = '';
		this.filterFormGroupValue = '';
	}

	searchForCandidate($event?: any): void {
		if ($event) {
			this.term = $event?.query || '';
		}
		this.pagination.page = 1;
		this.searchQuery = {
			page: this.pagination.page,
			term: this.term,
			folder: this.folderId,
		};
		if (this.filterFormGroupValue) {
			this.searchQuery = {
				...this.searchQuery,
				...this.filterFormGroupValue,
			};
		}
		this.loadCandidateSubject.next();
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
						current_folder: this.folderId,
					};
				});
				this.folderJobseekers = {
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
				this.setPagination(this.pagination?.page, result?.hits?.total?.value, 10);
			}),
		);
	}
}
