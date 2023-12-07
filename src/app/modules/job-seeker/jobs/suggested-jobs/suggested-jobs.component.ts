import { Component, OnInit } from '@angular/core';
import { SuggestedJobs } from '@shared/models/suggested-jobs.model';
import { JobsService } from '../services/jobs.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-suggested-jobs',
	templateUrl: './suggested-jobs.component.html',
	styleUrls: ['./suggested-jobs.component.scss'],
})
export class SuggestedJobsComponent implements OnInit {
	suggestedJobs!: SuggestedJobs;
	WebsiteSettings!: WebsiteSettings;
	isLoading = true;

	constructor(
		private jobsService: JobsService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.WebsiteSettings = data;
		});
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getSuggestedJobs(this.paginationService.pagination.page);
		});
	}

	getSuggestedJobs(page = 1): void {
		this.jobsService.getSuggestedJobs(page).subscribe(
			response => {
				this.suggestedJobs = response;
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					response.totalDocs || 0,
					response.limit || 10,
				);
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}
}
