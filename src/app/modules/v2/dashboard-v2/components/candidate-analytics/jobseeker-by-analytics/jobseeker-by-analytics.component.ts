import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-jobseeker-by-analytics',
	templateUrl: './jobseeker-by-analytics.component.html',
	styleUrls: ['./jobseeker-by-analytics.component.scss'],
})
export class JobseekerByAnalyticsComponent {
	formGroup: FormGroup = new FormGroup({});
	jobSeekerByCountryInput: DynamicInput = {
		key: 'country',
		placeholder: 'dashboard.country',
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
	jobSeekerByCityInput: DynamicInput = {
		key: 'city',
		placeholder: 'dashboard.city',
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
	//TODO: this is dummy data, should be removed after integration
	data = [
		{
			closed_vacancies: 16,
			open_vacancies: 18015,
			key: '635e73a1af82df002509151a',
			key_as_string: 'Jordan',
		},
		{
			closed_vacancies: 3,
			open_vacancies: 2655,
			key: '635e73a1af82df00250914c9',
			key_as_string: 'Albania',
		},
		{
			closed_vacancies: 1,
			open_vacancies: 294,
			key: '635e73a1af82df00250914cb',
			key_as_string: 'Andorra',
		},
		{
			closed_vacancies: 5,
			open_vacancies: 1004,
			key: '635e73a1af82df00250914c8',
			key_as_string: 'Afghanistan',
		},
		{
			closed_vacancies: 1,
			open_vacancies: 757,
			key: '635e73a1af82df00250914ca',
			key_as_string: 'Algeria',
		},
		{
			closed_vacancies: 1,
			open_vacancies: 5263,
			key: '635e73a1af82df00250914d0',
			key_as_string: 'Austria',
		},
		{
			closed_vacancies: 0,
			open_vacancies: 78,
			key: '635e73a1af82df0025091558',
			key_as_string: 'Saudi Arabia',
		},
		{
			closed_vacancies: 0,
			open_vacancies: 506,
			key: '635e73a1af82df0025091583',
			key_as_string: 'Zambiaيب',
		},
		{
			closed_vacancies: 0,
			open_vacancies: 12,
			key: '635e73a1af82df002509153b',
			key_as_string: 'Nepal',
		},
		{
			closed_vacancies: 0,
			open_vacancies: 23,
			key: '635e73a1af82df00250914cf',
			key_as_string: 'Australia',
		},
	];

	barChartData = {
		labels: ['2006', '2007', '2008', '2009', '2010', '2011', '2012', '2006', '2007', '2008', '2009', '2010'],
		datasets: [
			{
				data: [65, 59, 80, 81, 56, 55, 40, 65, 59, 80, 81, 56],
				label: 'Series A',
				backgroundColor: ['#075169', '#8f5656', '#455f5f'],
			},
			{
				data: [28, 48, 40, 19, 86, 27, 90, 65, 59, 80, 81, 56],
				label: 'Series B',
				backgroundColor: ['#075169', '#8f5656', '#455f5f'],
			},
		],
	};
}
