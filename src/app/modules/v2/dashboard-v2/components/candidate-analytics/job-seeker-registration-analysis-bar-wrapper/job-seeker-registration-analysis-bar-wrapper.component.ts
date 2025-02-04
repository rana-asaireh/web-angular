import { Component, Input, OnChanges } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import {
	JobApplicationData,
	CandidateAnalyticsJobseekerDataResponse,
	JobSeekerRegistrationAnalysisType,
} from '@shared/models/dashboard-data.model';

@Component({
	selector: ' hyr-job-seeker-registration-analysis-bar-wrapper',
	templateUrl: './job-seeker-registration-analysis-bar-wrapper.component.html',
	styleUrls: ['./job-seeker-registration-analysis-bar-wrapper.component.scss'],
})
export class JobSeekerRegistrationAnalysisBarWrapperComponent implements OnChanges {
	@Input() jobseekerData?: CandidateAnalyticsJobseekerDataResponse;
	@Input() jobApplicationData?: JobApplicationData;

	jobSeekersStats?: JobSeekerRegistrationAnalysisType[];
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnChanges(): void {
		if (this.jobseekerData) {
			this.jobSeekersStats = this.candidateAnalyticsService.getJobSeekerRegistrationAnalysis({
				data: this.jobseekerData,
			});
		}
	}
}
