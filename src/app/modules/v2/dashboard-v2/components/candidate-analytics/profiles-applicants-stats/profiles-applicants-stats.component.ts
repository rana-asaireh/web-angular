import { Component, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '../candidate-analytics.service';

@Component({
	selector: 'hyr-profiles-applicants-stats',
	templateUrl: './profiles-applicants-stats.component.html',
	styleUrls: ['./profiles-applicants-stats.component.scss'],
})
export class ProfilesApplicantsStatsComponent implements OnInit {
	profilesApplicantsStats: {
		description: string;
		total: number;
		icon: string;
		backgroundClass?: string;
		textColor?: string;
	}[] = [];

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.profilesApplicantsStats = this.candidateAnalyticsService.getProfilesApplicantsStats();
	}
}
