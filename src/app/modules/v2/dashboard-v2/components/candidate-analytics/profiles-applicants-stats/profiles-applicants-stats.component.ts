import { Component, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '../candidate-analytics.service';
import { InfoWithIconCardData, JobApplicationDataResponse } from '@shared/models/dashboard-data.model';
import { NUMBER_ROUND_1_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-profiles-applicants-stats',
	templateUrl: './profiles-applicants-stats.component.html',
	styleUrls: ['./profiles-applicants-stats.component.scss'],
})
export class ProfilesApplicantsStatsComponent implements OnInit {
	profilesApplicantsStats: InfoWithIconCardData[] = [];
	applicantsBreakdownByJobApplicationsSchema?: { title: string; value: number }[];
	totalNumberOfCandidates?: number;
	jobApplicationData?: JobApplicationDataResponse;
	NUMBER_ROUND_1_DIGITS = NUMBER_ROUND_1_DIGITS;
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.getProfilesApplicantsStats();
		this.getJobApplicationData();
		this.getJobApplicationByJobSeekerData();
	}

	private getJobApplicationByJobSeekerData() {
		this.candidateAnalyticsService.getJobApplicationByJobSeekerData().subscribe(data => {
			const { more_than_ten_applications, six_to_ten_applications, one_to_five_applications } = data?.[0];
			this.applicantsBreakdownByJobApplicationsSchema = this.candidateAnalyticsService.getApplicantsBreakdownByJobApplicationsSchema(
				{
					more_than_ten_applications,
					six_to_ten_applications,
					one_to_five_applications,
				},
			);
		});
	}

	private getJobApplicationData() {
		this.candidateAnalyticsService.getJobseekerApplicationData().subscribe(data => {
			this.jobApplicationData = data;
		});
	}

	private getProfilesApplicantsStats() {
		this.candidateAnalyticsService
			.getApplicantsBreakdownByJobApplications()
			.subscribe(({ inactive_profile, completed_profile, incomplete_profile, total_candidate }) => {
				this.profilesApplicantsStats = this.candidateAnalyticsService.getProfilesApplicantsStats({
					inactive_profile,
					completed_profile,
					incomplete_profile,
				});
				this.totalNumberOfCandidates = total_candidate;
			});
	}
}
