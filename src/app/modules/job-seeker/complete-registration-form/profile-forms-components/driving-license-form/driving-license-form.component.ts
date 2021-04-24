import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-driving-license-form',
	templateUrl: './driving-license-form.component.html',
	styleUrls: ['./driving-license-form.component.scss'],
})
export class DrivingLicenseFormComponent implements OnInit, OnChanges {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() sectionFormData: any;
	drivingLicense: InputBase<string | boolean> = new Radio({
		key: 'driving_license',
		value: false,
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
			values: [
				{ value: true, label: 'yes' },
				{ value: false, label: 'no' },
			],
		},
	});

	get drivingLicenceControl(): FormControl {
		return this.formGroup.get('driving_license') as FormControl;
	}

	ngOnInit(): void {
		this.initializeForm();
		if (this.drivingLicenceControl) {
			this.drivingLicenceControl.patchValue(this.sectionFormData[0].value);
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		// prefilled the value
		if (changes.sectionFormData?.currentValue && this.drivingLicenceControl) {
			setTimeout(() => {
				this.drivingLicenceControl.patchValue(
					typeof changes.sectionFormData?.currentValue[0]?.value === 'undefined'
						? false
						: changes.sectionFormData?.currentValue[0]?.value,
				);
			});
		}
	}

	initializeForm(): void {
		this.formGroup.addControl('driving_license', this.inputsGenerator.generateFormControl(this.drivingLicense));
	}
}
