import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-quick-search-box',
	templateUrl: './quick-search-box.component.html',
	styleUrls: ['./quick-search-box.component.scss'],
})
export class QuickSearchBoxComponent implements OnInit {
	@Input() selectedcountry = '';
	@Input() showdynamicdropdown: string | boolean = true;
	@Input() showterm: string | boolean = false;
	@Input() dynamicdropdownvaluekey = DROPDOWN_VALUES.SECTORS;
	@Input() dynamicdropdownlabel = 'sector';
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

	dynamicDropdown!: DynamicInput;

	constructor(public router: Router) {}

	ngOnInit(): void {
		this.checkComponentConditions();
		this.initializeDropdown();
	}

	checkComponentConditions(): void {
		this.showdynamicdropdown = !(this.showdynamicdropdown === 'false');
		this.showterm = this.showterm === 'true';
	}

	initializeDropdown(): void {
		this.dynamicDropdown = {
			key: this.dynamicdropdownlabel || 'sector',
			label: `landing_page.${this.dynamicdropdownlabel || `sector`}`,
			placeholder: `landing_page.${this.dynamicdropdownlabel || `sector`}`,
			type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
			options: [],
			dropdown_values_key: this.dynamicdropdownvaluekey,
			config: {
				hideTopLabel: true,
			},
		};
	}

	findJobs(): void {
		this.router.navigate(['./jobs'], {
			queryParams: {
				...(this.formGroup.value.term && { term: this.formGroup.value.term }),
				...(this.formGroup.value.city && { city: this.formGroup.value.city }),
				...(this.formGroup.value?.[this.dynamicdropdownlabel] && {
					[this.dynamicdropdownlabel]: this.formGroup.value[this.dynamicdropdownlabel],
				}),
			},
		});
	}
}
