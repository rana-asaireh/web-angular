import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: 'hyr-jobseeker-by-analytics',
	templateUrl: './jobseeker-by-analytics.component.html',
	styleUrls: ['./jobseeker-by-analytics.component.scss'],
})
export class JobseekerByAnalyticsComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	formGroup: FormGroup = new FormGroup({});

	jobSeekerByYearInput: DynamicInput = {
		key: 'year',
		placeholder: 'dashboard.year',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: {
			exists: false,
		},
		config: {
			hideTopLabel: true,
			isSearchable: false,
		},
	};
	data = this.candidateAnalyticsService.getJobSeekerByAnalytics();

	barChartData = this.candidateAnalyticsService.getJobSeekerByAnalyticsBarChartData();
}
