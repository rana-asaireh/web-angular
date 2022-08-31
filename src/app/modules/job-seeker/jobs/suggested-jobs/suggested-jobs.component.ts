import { Component, OnInit } from '@angular/core';
import { Pagination } from '@shared/models/pagination.model';
import { SuggestedJobs } from '@shared/models/suggested-jobs.model';
import { JobsService } from '../services/jobs.service';
import { getPaginationInitials } from '@shared/constants/general';

@Component({
	selector: 'hyr-suggested-jobs',
	templateUrl: './suggested-jobs.component.html',
	styleUrls: ['./suggested-jobs.component.scss'],
})
export class SuggestedJobsComponent implements OnInit {
	suggestedJobs!: SuggestedJobs;
	pagination: Pagination = getPaginationInitials();

	constructor(private jobsService: JobsService) {}

	ngOnInit(): void {
		this.getSuggestedJobs();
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
