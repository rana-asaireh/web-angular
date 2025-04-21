import { Component, OnInit } from '@angular/core';
import { LandingPageService } from '@modules/landing-page/landing-page.service';

@Component({
	selector: 'hyr-job-post-application-status',
	templateUrl: './job-post-application-status.component.html',
	styleUrls: ['./job-post-application-status.component.scss'],
})
export class JobPostApplicationStatusComponent implements OnInit {
	totalPublishedJobsCount = 0;
	totalJobApplicationsCount = 0;
	constructor(private landingPageService: LandingPageService) {}

	ngOnInit(): void {
		this.getTotalPublishedJobsCountAndTotalJobApplicationsCount();
	}

	getTotalPublishedJobsCountAndTotalJobApplicationsCount = () => {
		this.landingPageService
			.getPublicJobPostAndApplicationsStatus()
			.subscribe(([totalPublishedJobsCount, totalJobApplicationsCount]) => {
				this.totalJobApplicationsCount = totalJobApplicationsCount?.total_job_applications;
				this.totalPublishedJobsCount = totalPublishedJobsCount?.total_published_jobs;
			});
	};
}
