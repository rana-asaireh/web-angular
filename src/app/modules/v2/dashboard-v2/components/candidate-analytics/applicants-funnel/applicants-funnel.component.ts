import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: 'hyr-applicants-funnel',
	templateUrl: './applicants-funnel.component.html',
	styleUrls: ['./applicants-funnel.component.scss'],
})
export class ApplicantsFunnelComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	jobPosts = this.candidateAnalyticsService.getApplicantsFunnelJobPosts();
	formGroup: FormGroup = new FormGroup({});
	applicantsFunnelYearInput: DynamicInput = {
		key: 'year',
		placeholder: 'others.all',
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
}
