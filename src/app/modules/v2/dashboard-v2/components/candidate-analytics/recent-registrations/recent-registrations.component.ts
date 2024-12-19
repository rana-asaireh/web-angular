import { Component } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: 'hyr-recent-registrations',
	templateUrl: './recent-registrations.component.html',
	styleUrls: ['./recent-registrations.component.scss'],
})
export class RecentRegistrationsComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	users = this.candidateAnalyticsService.getRecentRegistrationsUsers();
}
