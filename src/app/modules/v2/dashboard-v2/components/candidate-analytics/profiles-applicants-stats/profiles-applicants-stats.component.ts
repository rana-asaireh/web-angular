import { Component, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '../candidate-analytics.service';
import { JobApplicationData, ProfileApplicantsStats } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-profiles-applicants-stats',
	templateUrl: './profiles-applicants-stats.component.html',
	styleUrls: ['./profiles-applicants-stats.component.scss'],
})
export class ProfilesApplicantsStatsComponent implements OnInit {
	profilesApplicantsStats: ProfileApplicantsStats[] = [];
	applicantsBreakdownByJobApplicationsSchema?: { title: string; value: number }[];
	totalNumberOfCandidates?: number;
	jobApplicationData?: JobApplicationData;
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.candidateAnalyticsService.getApplicantsBreakdownByJobApplications().subscribe(data => {
			this.applicantsBreakdownByJobApplicationsSchema = this.candidateAnalyticsService.getApplicantsBreakdownByJobApplicationsSchema(
				{
					data: {
						more_than_ten_applications: 5,
						one_to_five_applications: 10,
						six_to_ten_applications: 20,
					},
				},
			);
			this.profilesApplicantsStats = this.candidateAnalyticsService.getProfilesApplicantsStats({ data });
			this.totalNumberOfCandidates = data?.total_candidate;
		});
		this.candidateAnalyticsService.getJobseekerApplicationData().subscribe(data => {
			this.jobApplicationData = data;
		});
	}
}
