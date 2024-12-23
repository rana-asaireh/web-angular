import { Component, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '../candidate-analytics.service';

@Component({
	selector: 'hyr-profiles-applicants-stats',
	templateUrl: './profiles-applicants-stats.component.html',
	styleUrls: ['./profiles-applicants-stats.component.scss'],
})
export class ProfilesApplicantsStatsComponent implements OnInit {
	profilesApplicantsStats: { description: string; total: number; icon: string }[] = [];
	applicantsBreakdownByJobApplicationsSchema?: { title: string; value: string }[];
	totalApplicantsBreakdownByJobApplications?: string;
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.profilesApplicantsStats = this.candidateAnalyticsService.getProfilesApplicantsStats();
		this.candidateAnalyticsService.getApplicantsBreakdownByJobApplications().subscribe(data => {
			this.applicantsBreakdownByJobApplicationsSchema = this.candidateAnalyticsService.getApplicantsBreakdownByJobApplicationsSchema(
				{ data },
			);
			this.totalApplicantsBreakdownByJobApplications = data?.total_number_of_applicants;
		});
	}
}
