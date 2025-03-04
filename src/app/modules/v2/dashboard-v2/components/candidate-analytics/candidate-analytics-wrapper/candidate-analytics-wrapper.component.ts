import { Component, OnInit } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import {
	CandidateAnalyticsJobApplicationDataResponse,
	CandidateAnalyticsJobseekerDataResponse,
} from '@shared/models/dashboard-data.model';
import { combineLatest } from 'rxjs';

@Component({
	selector: 'hyr-candidate-analytics-wrapper',
	templateUrl: './candidate-analytics-wrapper.component.html',
	styleUrls: ['./candidate-analytics-wrapper.component.scss'],
})
export class CandidateAnalyticsWrapperComponent implements OnInit {
	jobseekerData?: CandidateAnalyticsJobseekerDataResponse;
	jobApplicationData?: CandidateAnalyticsJobApplicationDataResponse;
	isLoading = true;

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit(): void {
		this.getCandidateAnalyticsData();
	}

	getCandidateAnalyticsData() {
		combineLatest([
			this.candidateAnalyticsService.getJobseekerData(),
			this.candidateAnalyticsService.getJobseekerApplicationData(),
		]).subscribe(
			([jobseekerData, jobApplicationData]) => {
				this.jobseekerData = jobseekerData;
				this.jobApplicationData = jobApplicationData;
			},
			() => {},
			() => {
				this.isLoading = false;
			},
		);
	}
}
