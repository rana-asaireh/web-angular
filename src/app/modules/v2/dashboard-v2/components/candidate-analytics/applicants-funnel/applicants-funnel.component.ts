import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-applicants-funnel',
	templateUrl: './applicants-funnel.component.html',
	styleUrls: ['./applicants-funnel.component.scss'],
})
export class ApplicantsFunnelComponent {
	//TODO: this is dummy data, should be removed after integration

	jobPosts = [
		{
			jobTitle: 'Social Media Specialist',
			company: 'SMARTZIN',
			location: 'Dubai, United Arab Emirates',
			postedDate: '16 February, 2022',
			daysAgo: 24,
			totalViews: 647,
			totalApplications: 798,
		},
		{
			jobTitle: 'Content Creator',
			company: 'SMARTZIN',
			location: 'Dubai, United Arab Emirates',
			postedDate: '16 February, 2022',
			daysAgo: 24,
			totalViews: 426,
			totalApplications: 130,
		},
		{
			jobTitle: 'QA Engineer',
			company: 'SMARTZIN',
			location: 'Dubai, United Arab Emirates',
			postedDate: '16 February, 2022',
			daysAgo: 24,
			totalViews: 423,
			totalApplications: 154,
		},
		{
			jobTitle: 'UI Designer',
			company: 'SMARTZIN',
			location: 'Dubai, United Arab Emirates',
			postedDate: '16 February, 2022',
			daysAgo: 24,
			totalViews: 561,
			totalApplications: 994,
		},
	];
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
