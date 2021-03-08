import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';

@Component({
	selector: 'hyr-previous-employee-form',
	templateUrl: './previous-employee-form.component.html',
	styleUrls: ['./previous-employee-form.component.scss'],
})
export class PreviousEmployeeFormComponent implements OnInit, OnChanges {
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
		key: 'ex_employee_id',
		value: '',
		label: 'job_seeker.enter_your_id_number',
		placeholder: 'job_seeker.enter_your_id_number',
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initializeForm();
	}

	ngOnChanges(changes: SimpleChanges): void {
		// prefilled the value
		if (changes.sectionFormData?.currentValue && this.previousEmployeeControl) {
			this.previousEmployeeControl.patchValue(changes.sectionFormData?.currentValue[0]?.value);
		}
	}

	get previousEmployeeControl(): FormControl {
		return this.formGroup.get('ex_employee') as FormControl;
	}

	initializeForm(): void {
		this.formGroup.addControl('ex_employee', this.inputsGenerator.generateFormControl(this.previousEmployee));
		this.formGroup.addControl('ex_employee_id', this.inputsGenerator.generateFormControl(this.employeeId));
	}
}
