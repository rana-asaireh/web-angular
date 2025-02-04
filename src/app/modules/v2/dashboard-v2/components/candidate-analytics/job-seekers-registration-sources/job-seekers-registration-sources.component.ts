import { Component, Input, OnChanges } from '@angular/core';
import { JobApplicationData } from '@shared/models/dashboard-data.model';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import { ChartDataset } from 'chart.js';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-job-seekers-registration-sources',
	templateUrl: './job-seekers-registration-sources.component.html',
	styleUrls: ['./job-seekers-registration-sources.component.scss'],
})
export class JobSeekersRegistrationSourcesComponent implements OnChanges {
	@Input() jobApplicationData?: JobApplicationData;
	donutChartData?: ChartDataset<'doughnut'>[];
	labels: string[] = [];
	apiPaths = apiPaths;
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnChanges() {
		if (this.jobApplicationData?.job_seeker_registration_sources) {
			this.donutChartData = this.candidateAnalyticsService.formatDonutChartData({
				data: Object.values(this.jobApplicationData?.job_seeker_registration_sources),
			});
			this.labels = Object.keys(this.jobApplicationData?.job_seeker_registration_sources);
		}
	}
}
