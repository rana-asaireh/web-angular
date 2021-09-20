import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { CompleteRegistrationFormService } from '../../services/complete-registration-form.service';

@Component({
	selector: 'hyr-previous-employee-form',
	templateUrl: './previous-employee-form.component.html',
	styleUrls: ['./previous-employee-form.component.scss'],
})
export class PreviousEmployeeFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() sectionFormData: any;
	previousEmployee: InputBase<string | boolean> = new Radio({
		key: 'ex_employee',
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
	employeeId: InputBase<string> = new TextBox({
		key: 'employee_id',
		value: '',
		label: 'job_seeker.enter_your_id_number',
		placeholder: 'job_seeker.enter_your_id_number',
		validation: {
			required: false,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private completeRegistrationFormService: CompleteRegistrationFormService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
	}

	radioUpdated($event: any): void {
		if (this.employeeId.validation) {
			this.employeeId.validation.required = $event.value;
		}
	}

	get previousEmployeeControl(): FormControl {
		return this.formGroup.get('ex_employee') as FormControl;
	}

	get employeeIdControl(): FormControl {
		return this.formGroup.get('employee_id') as FormControl;
	}

	initializeForm(): void {
		this.formGroup.addControl('ex_employee', this.inputsGenerator.generateFormControl(this.previousEmployee));
		this.formGroup.addControl('employee_id', this.inputsGenerator.generateFormControl(this.employeeId));
		Promise.resolve().then(() => {
			if (this.previousEmployeeControl) {
				this.formGroup.patchValue({
					ex_employee:
						typeof this.completeRegistrationFormService.getFieldValue(
							'ex_employee',
							this.sectionFormData,
						) === 'undefined'
							? false
							: this.completeRegistrationFormService.getFieldValue('ex_employee', this.sectionFormData),
				});
			}

			if (
				this.employeeIdControl &&
				this.completeRegistrationFormService.getFieldValue('ex_employee', this.sectionFormData)
			) {
				this.formGroup.patchValue({
					employee_id: this.completeRegistrationFormService.getFieldValue(
						'ex_employee',
						this.sectionFormData,
					),
				});
				this.formGroup.patchValue({
					employee_id: this.completeRegistrationFormService.getFieldValue(
						'employee_id',
						this.sectionFormData,
					),
				});
			}
		});
	}
}
