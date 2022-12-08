import { Component, OnInit } from '@angular/core';
import { Pagination } from '@shared/models/pagination.model';
import { SuggestedJobs } from '@shared/models/suggested-jobs.model';
import { JobsService } from '../services/jobs.service';
import { getPaginationInitials } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-suggested-jobs',
	templateUrl: './suggested-jobs.component.html',
	styleUrls: ['./suggested-jobs.component.scss'],
})
export class SuggestedJobsComponent implements OnInit {
	suggestedJobs!: SuggestedJobs;
	pagination: Pagination = getPaginationInitials();

	constructor(
		private jobsService: JobsService,
		private route: ActivatedRoute,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.pagination.page && pageNum > 1) {
				this.pagination.page = pageNum;
			}
			this.getSuggestedJobs(this.pagination.page);
		});
	}

	getSuggestedJobs(page = 1): void {
		this.jobsService.getSuggestedJobs(page).subscribe(response => {
			this.suggestedJobs = response;
			this.setPagination(response.page || 1, response.totalDocs || 0, response.limit || 10);
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getSuggestedJobs(this.pagination.page);
	}
}
