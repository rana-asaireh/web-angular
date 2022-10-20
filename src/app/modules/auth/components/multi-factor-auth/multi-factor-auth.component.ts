import { Component, OnInit } from '@angular/core';
import { FormArray } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-multi-factor-auth',
	templateUrl: './multi-factor-auth.component.html',
	styleUrls: ['./multi-factor-auth.component.scss'],
})
export class MultiFactorAuthComponent implements OnInit {
	mfaFormArrays: FormArray = new FormArray([]);

	mfaNum: DynamicInput = {
		key: 'mfaNum',
		label: '',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,

		config: {
			hideTopLabel: true,
		},
	};

	constructor() {}

	ngOnInit(): void {}
}
