import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-quick-search-box',
	templateUrl: './quick-search-box.component.html',
	styleUrls: ['./quick-search-box.component.scss'],
})
export class QuickSearchBoxComponent implements OnInit {
	@Input() country = '';
	@Input() selectedcountry = '';
	@Input() showfunctionarea = false;
	formGroup: FormGroup = new FormGroup({});
	term: DynamicInput = {
		key: 'term',
		placeholder: 'landing_page.key_words_search',
		label: '',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			hideTopLabel: true,
		},
	};
	city: DynamicInput = {
		key: 'city',
		label: 'landing_page.city',
		placeholder: 'landing_page.city',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		options: [],
		dropdown_values_key: DROPDOWN_VALUES.CITIES,
		config: {
			hideTopLabel: true,
		},
	};
	functionalArea: DynamicInput = {
		key: 'functional_area',
		label: 'landing_page.functional_area',
		placeholder: 'landing_page.functional_area',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		options: [],
		dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
		config: {
			hideTopLabel: true,
		},
	};
	constructor(public router: Router) {}

	ngOnInit(): void {}

	findJobs(): void {
		this.router.navigate(['./jobs'], {
			queryParams: {
				...(this.formGroup.value.term && { term: this.formGroup.value.term }),
				...(this.formGroup.value.city && { city: this.formGroup.value.city }),
				...(this.formGroup.value.functional_area && { functional_area: this.formGroup.value.functional_area }),
			},
		});
	}
}
