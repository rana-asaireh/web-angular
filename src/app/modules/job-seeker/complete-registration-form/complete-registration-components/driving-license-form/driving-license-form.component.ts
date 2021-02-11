import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { Radio } from '../../../../../shared/components/form-inputs/components/radio/radio';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-driving-license-form',
	templateUrl: './driving-license-form.component.html',
	styleUrls: ['./driving-license-form.component.scss'],
})
export class DrivingLicenseFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	drivingLicence: InputBase<string | boolean> = new Radio({
		key: 'drivingLicence',
		value: 'no',
		label: '',
		config: {
			hideTopLabel: true,
		},
	});

	get drivingLicenceControl(): FormGroup {
		return this.formGroup.get('drivingLicence') as FormGroup;
	}

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initializeForm();
	}

	updateDrivingLicence($event: any): void {
		this.drivingLicenceControl.patchValue($event.value);
		this.drivingLicence.value = $event.value;
	}

	initializeForm(): void {
		this.formGroup.addControl('drivingLicence', this.inputsGenerator.generateFormControl(this.drivingLicence));
	}
}
