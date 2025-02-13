import { Component, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: ' hyr-job-seeker-registration-analysis',
	templateUrl: './job-seeker-registration-analysis.component.html',
	styleUrls: ['./job-seeker-registration-analysis.component.scss'],
})
export class JobSeekerRegistrationAnalysisComponent implements OnInit {
	jobSeekersCategoriesStats?: any;

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.setJobSeekerCategoriesStats();
	}

	setJobSeekerCategoriesStats() {
		this.jobSeekersCategoriesStats = this.candidateAnalyticsService.getJobSeekerRegistrationAnalysis;
	}
}
