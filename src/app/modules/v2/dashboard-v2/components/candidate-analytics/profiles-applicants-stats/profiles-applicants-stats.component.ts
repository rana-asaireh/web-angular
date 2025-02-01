import { Component, Input, OnChanges } from '@angular/core';
import { CandidateAnalyticsService } from '../candidate-analytics.service';
import { JobseekerData, ProfileApplicantsStats } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-profiles-applicants-stats',
	templateUrl: './profiles-applicants-stats.component.html',
	styleUrls: ['./profiles-applicants-stats.component.scss'],
})
export class ProfilesApplicantsStatsComponent implements OnChanges {
	@Input() jobseekerData?: JobseekerData;
	profilesApplicantsStats: ProfileApplicantsStats[] = [];
	applicantsBreakdownByJobApplicationsSchema?: { title: string; value: number }[];
	totalNumberOfCandidates?: number;
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnChanges(): void {
		if (this.jobseekerData) {
			this.applicantsBreakdownByJobApplicationsSchema = this.candidateAnalyticsService.getApplicantsBreakdownByJobApplicationsSchema(
				{
					data: {
						more_than_ten_applications: 5,
						one_to_five_applications: 10,
						six_to_ten_applications: 20,
					},
				},
			);
			this.profilesApplicantsStats = this.candidateAnalyticsService.getProfilesApplicantsStats({
				data: this.jobseekerData,
			});
			this.totalNumberOfCandidates = this.jobseekerData?.total_candidate;
		}
	}
}
