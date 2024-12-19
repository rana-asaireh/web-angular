import { Component, Input } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: 'hyr-applicants-funnel-item',
	templateUrl: './applicants-funnel-item.component.html',
	styleUrls: ['./applicants-funnel-item.component.scss'],
})
export class ApplicantsFunnelItemComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	//TODO: add type
	@Input() jobPost: any;
	isCollapsed = true;
	totalViews = {
		count: 2,
		description: 'dashboard.total_views',
		rounded: true,
		background: 'bg-primary-5',
		padding: 'p-2',
	};
	totalApplications = {
		count: 2,
		description: 'dashboard.total_applications',
		rounded: true,
		background: 'bg-primary-5',
		padding: 'p-2',
	};

	data = this.candidateAnalyticsService.getApplicantsFunnelItem();
}
