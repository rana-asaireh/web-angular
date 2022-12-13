import { Component, OnInit } from '@angular/core';
import { SuggestedJobs } from '@shared/models/suggested-jobs.model';
import { JobsService } from '../services/jobs.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginateService } from '@shared/components/pagination/paginate.service';

@Component({
	selector: 'hyr-suggested-jobs',
	templateUrl: './suggested-jobs.component.html',
	styleUrls: ['./suggested-jobs.component.scss'],
})
export class SuggestedJobsComponent implements OnInit {
	suggestedJobs!: SuggestedJobs;

	constructor(
		private jobsService: JobsService,
		private route: ActivatedRoute,
		public paginateService: PaginateService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const newSelectedPageInUrl = +(params.get('page') || '1');
			this.paginateService.pagination.page = newSelectedPageInUrl;
			this.getSuggestedJobs(this.paginateService.pagination.page);
		});
	}

	getSuggestedJobs(page = 1): void {
		this.jobsService.getSuggestedJobs(page).subscribe(response => {
			this.suggestedJobs = response;
			this.paginateService.setPagination(response.page || 1, response.totalDocs || 0, response.limit || 10);
		});
	}

	changePage(event: any): void {
		this.paginateService.changePage(event);
		this.paginateService.updateURL();
	}
}
