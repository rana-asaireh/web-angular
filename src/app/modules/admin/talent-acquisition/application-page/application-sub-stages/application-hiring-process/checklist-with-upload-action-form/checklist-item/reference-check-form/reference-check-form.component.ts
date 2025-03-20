import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
	selector: 'hyr-reference-check-form',
	templateUrl: './reference-check-form.component.html',
	styleUrls: ['./reference-check-form.component.scss'],
})
export class ReferenceCheckFormComponent implements OnInit {
	@Input() formGroup!: FormGroup;
	referrerName: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'referrer_name',
		label: 'talent_acquisition.referrer_name',
		validations: {
			exists: true,
		},
	};
	referrerEmail: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'referrer_email',
		label: 'talent_acquisition.referrer_email',
		validations: {
			exists: true,
			isEmail: true,
		},
	};
	referrerFeedback: DynamicInput = {
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		key: 'referrer_feedback',
		label: 'talent_acquisition.feedback',
		validations: {
			exists: true,
			min: 10,
		},
		config: {
			removeControllerOnDestroy: true,
		},
	};
	constructor(private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup.addControl('referrersFormArray', this.fb.array([]));
		this.addReferrers();
	}

	addReferrers(): void {
		const formToAdd = this.fb.group({
			[this.referrerName.key]: ['', Validators.required],
			[this.referrerEmail.key]: ['', [Validators.required, Validators.email]],
			[this.referrerFeedback.key]: ['', Validators.required],
		});
		this.referrerFormArray.push(formToAdd);
	}

	get referrerFormArray(): FormArray {
		return this.formGroup.controls.referrersFormArray as FormArray;
	}
}
