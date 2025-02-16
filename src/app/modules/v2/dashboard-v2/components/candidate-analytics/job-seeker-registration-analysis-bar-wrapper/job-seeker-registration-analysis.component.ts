import { Component, Input, OnChanges } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import {
	CandidateAnalyticsJobseekerDataResponse,
	JobApplicationData,
	JobSeekerRegistrationAnalysisType,
} from '@shared/models/dashboard-data.model';

@Component({
	selector: ' hyr-job-seeker-registration-analysis',
	templateUrl: './job-seeker-registration-analysis.component.html',
	styleUrls: ['./job-seeker-registration-analysis.component.scss'],
})
export class JobSeekerRegistrationAnalysisComponent implements OnChanges {
	@Input() jobseekerData?: CandidateAnalyticsJobseekerDataResponse;
	@Input() jobApplicationData?: JobApplicationData;
	jobSeekersCategoriesStats?: JobSeekerRegistrationAnalysisType[];

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnChanges(): void {
		this.setJobSeekerCategoriesStats();
	}

	setJobSeekerCategoriesStats() {
		if (this.jobseekerData) {
			this.jobSeekersCategoriesStats = this.candidateAnalyticsService.getJobSeekerRegistrationAnalysis({
				data: this.jobseekerData,
			});
		}
	}
}
