import { Component, Input, OnInit } from '@angular/core';
import { CandidateAnalyticsJobApplicationDataResponse } from '@shared/models/dashboard-data.model';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import { ChartDataset } from 'chart.js';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-job-seekers-registration-sources',
	templateUrl: './job-seekers-registration-sources.component.html',
	styleUrls: ['./job-seekers-registration-sources.component.scss'],
})
export class JobSeekersRegistrationSourcesComponent implements OnInit {
	@Input() jobApplicationData?: CandidateAnalyticsJobApplicationDataResponse;
	donutChartData?: ChartDataset<'doughnut'>[];
	labels: string[] = [];
	apiPaths = apiPaths;

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit() {
		this.generateChartData();
	}

	generateChartData() {
		const jobApplicationDataRegistrationSources = this.jobApplicationData?.job_seeker_registration_sources;
		if (jobApplicationDataRegistrationSources) {
			const data: number[] = [];
			this.labels = [];
			jobApplicationDataRegistrationSources?.forEach(({ key, count }) => {
				data.push(count);
				this.labels.push(key);
			});

			this.donutChartData = this.candidateAnalyticsService.formatDonutChartData({
				data,
			});
		}
	}
}
