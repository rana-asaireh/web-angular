import { Component, Input, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import {
	CandidateAnalyticsJobApplicationDataResponse,
	CandidateAnalyticsJobseekerDataResponse,
	GradientBarComponentDataType,
} from '@shared/models/dashboard-data.model';
import { GenderResponse } from '@shared/models/analytics-model';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-job-seekers-registration-sources-by-gender',
	templateUrl: './job-seekers-registration-sources-by-gender.component.html',
	styleUrls: ['./job-seekers-registration-sources-by-gender.component.scss'],
})
export class JobSeekersRegistrationSourcesByGenderComponent implements OnInit {
	@Input() jobseekerData?: CandidateAnalyticsJobseekerDataResponse;
	@Input() jobApplicationData?: CandidateAnalyticsJobApplicationDataResponse;
	apiPaths = apiPaths;

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}
	totalGenderCounts?: number;
	genderDataResponse?: GenderResponse;
	genderProperties = {
		male: { icon: 'ri-men-fill', color: 'text-purple', background: 'bg-purple-100' },
		female: { icon: 'ri-women-fill', color: 'text-danger', background: 'bg-danger-100' },
		not_specified: { icon: 'ri-circle-line opacity-30 text-purple', color: '', background: 'bg-purple-30' },
	};
	jobseekerGenderGradientBar?: GradientBarComponentDataType;
	jobApplicationGenderGradientBar?: GradientBarComponentDataType;

	ngOnInit() {
		this.genderDataResponse = this.jobseekerData?.job_seeker_analysis.gender;
		this.totalGenderCounts = this.jobseekerData?.total_candidate;
		this.formatJobSeekerGenderResponse();
		this.formatJobApplicationGenderResponse();
	}

	formatJobApplicationGenderResponse() {
		if (this.jobApplicationData) {
			this.jobApplicationGenderGradientBar = this.candidateAnalyticsService.formatGenderResponseForGradientBar({
				totalDocCount: this.jobApplicationData?.total_applications,
				gender: this.jobApplicationData?.gender,
			});
		}
	}

	formatJobSeekerGenderResponse() {
		if (this.jobseekerData) {
			this.jobseekerGenderGradientBar = this.candidateAnalyticsService.formatGenderResponseForGradientBar({
				totalDocCount: this.jobseekerData.total_candidate,
				gender: this.jobseekerData.job_seeker_analysis.gender,
			});
		}
	}
}
