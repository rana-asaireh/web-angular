import { Component } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: 'hyr-jobseekers-current-salary-analysis-table',
	templateUrl: './jobseekers-current-salary-analysis-table.component.html',
	styleUrls: ['./jobseekers-current-salary-analysis-table.component.scss'],
})
export class JobseekersCurrentSalaryAnalysisTableComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	headers = this.candidateAnalyticsService.getJobSeekersCurrentSalaryAnalysisTableHeaders();
	data = this.candidateAnalyticsService.getJobSeekersCurrentSalaryAnalysisTableData();
}
