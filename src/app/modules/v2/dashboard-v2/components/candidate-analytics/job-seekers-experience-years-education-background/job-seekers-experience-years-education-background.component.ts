import { Component } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: 'hyr-job-seekers-experience-years-education-background',
	templateUrl: './job-seekers-experience-years-education-background.component.html',
	styleUrls: ['./job-seekers-experience-years-education-background.component.scss'],
})
export class JobSeekersExperienceYearsEducationBackgroundComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}
	barChartData = this.candidateAnalyticsService.getJobSeekerExperienceYearsEducationBackgroundBarChartData();
}
