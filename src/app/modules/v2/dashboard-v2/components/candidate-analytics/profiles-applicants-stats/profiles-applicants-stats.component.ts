import { Component, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '../candidate-analytics.service';
import { InfoWithIconInfoObject, JobApplicationData } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-profiles-applicants-stats',
	templateUrl: './profiles-applicants-stats.component.html',
	styleUrls: ['./profiles-applicants-stats.component.scss'],
})
export class ProfilesApplicantsStatsComponent implements OnInit {
	profilesApplicantsStats: InfoWithIconInfoObject[] = [];
	applicantsBreakdownByJobApplicationsSchema?: { title: string; value: number }[];
	totalNumberOfCandidates?: number;
	jobApplicationData?: JobApplicationData;
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.candidateAnalyticsService.getApplicantsBreakdownByJobApplications().subscribe(data => {
			this.profilesApplicantsStats = this.candidateAnalyticsService.getProfilesApplicantsStats({ data });
			this.totalNumberOfCandidates = data?.total_candidate;
		});
		this.candidateAnalyticsService.getJobseekerApplicationData().subscribe(data => {
			this.jobApplicationData = data;
		});
		this.candidateAnalyticsService.getJobApplicationByJobSeekerData().subscribe(data => {
			this.applicantsBreakdownByJobApplicationsSchema = this.candidateAnalyticsService.getApplicantsBreakdownByJobApplicationsSchema(
				{
					data: data?.[0],
				},
			);
		});
	}
}
