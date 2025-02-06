import { Component, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: ' hyr-job-seeker-registration-analysis-bar-wrapper',
	templateUrl: './job-seeker-registration-analysis-bar-wrapper.component.html',
	styleUrls: ['./job-seeker-registration-analysis-bar-wrapper.component.scss'],
})
export class JobSeekerRegistrationAnalysisBarWrapperComponent implements OnInit {
	jobSeekersStats?: any;

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.jobSeekersStats = this.candidateAnalyticsService.getJobSeekerRegistrationAnalysis;
	}
}
