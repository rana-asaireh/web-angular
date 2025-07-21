import { Component, Input, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '../candidate-analytics.service';
import {
	CandidateAnalyticsJobApplicationDataResponse,
	CandidateAnalyticsJobseekerDataResponse,
	InfoWithIconCardData,
} from '@shared/models/dashboard-data.model';
import { NUMBER_ROUND_1_DIGITS } from '@shared/constants/general';

@Component({
	selector: ' hyr-profiles-applicants-stats',
	templateUrl: './profiles-applicants-stats.component.html',
	styleUrls: ['./profiles-applicants-stats.component.scss'],
})
export class ProfilesApplicantsStatsComponent implements OnInit {
	@Input() jobseekerData?: CandidateAnalyticsJobseekerDataResponse;
	@Input() jobApplicationData?: CandidateAnalyticsJobApplicationDataResponse;
	profilesApplicantsStats: InfoWithIconCardData[] = [];
	applicantsBreakdownByJobApplicationsSchema?: { title: string; value: number }[];
	totalNumberOfCandidates?: number;
	NUMBER_ROUND_1_DIGITS = NUMBER_ROUND_1_DIGITS;
	applicantsTotalCount?: number;

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.getProfilesApplicantsStats();
		this.getJobApplicationByJobSeekerData();
	}

	getJobApplicationByJobSeekerData() {
		this.candidateAnalyticsService.getJobApplicationByJobSeekerData().subscribe(data => {
			this.applicantsBreakdownByJobApplicationsSchema = this.candidateAnalyticsService.getApplicantsBreakdownByJobApplicationsSchema(
				data?.[0],
			);
			this.applicantsTotalCount = data?.[0]?.total_applicants;
		});
	}

	getProfilesApplicantsStats() {
		if (this.jobseekerData) {
			const { inactive_profile, completed_profile, incomplete_profile, total_candidate } = this.jobseekerData;
			this.profilesApplicantsStats = this.candidateAnalyticsService.getProfilesApplicantsStats({
				inactive_profile,
				completed_profile,
				incomplete_profile,
			});
			this.totalNumberOfCandidates = total_candidate;
		}
	}
}
