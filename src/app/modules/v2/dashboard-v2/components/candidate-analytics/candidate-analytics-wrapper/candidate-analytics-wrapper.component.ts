import { Component } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import { JobApplicationData, CandidateAnalyticsJobseekerDataResponse } from '@shared/models/dashboard-data.model';
@Component({
	selector: 'hyr-candidate-analytics-wrapper',
	templateUrl: './candidate-analytics-wrapper.component.html',
	styleUrls: ['./candidate-analytics-wrapper.component.scss'],
})
export class CandidateAnalyticsWrapperComponent {
	jobseekerData?: CandidateAnalyticsJobseekerDataResponse;
	jobApplicationData?: JobApplicationData;

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {
		this.candidateAnalyticsService.getJobseekerData().subscribe(data => {
			this.jobseekerData = data;
		});
		this.candidateAnalyticsService.getJobseekerApplicationData().subscribe(data => {
			this.jobApplicationData = data;
		});
	}
}
