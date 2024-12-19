import { Component } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: 'hyr-job-seekers-registration-sources-by-gender',
	templateUrl: './job-seekers-registration-sources-by-gender.component.html',
	styleUrls: ['./job-seekers-registration-sources-by-gender.component.scss'],
})
export class JobSeekersRegistrationSourcesByGenderComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}
	totalGenderCounts = this.candidateAnalyticsService.getRegistrationSourcesByGenderTotal();
	//TODO:: Add type.
	data: any = this.candidateAnalyticsService.getRegistrationSourcesByGender();
}
