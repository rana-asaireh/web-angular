import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';

@Component({
	selector: 'hyr-previous-employee-form',
	templateUrl: './previous-employee-form.component.html',
	styleUrls: ['./previous-employee-form.component.scss'],
})
export class PreviousEmployeeFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	previousEmployee: InputBase<string | boolean> = new Radio({
		key: 'are_you_an_ex_employee',
		value: 'no',
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
		},
	});

	employeeId: InputBase<string> = new TextBox({
		key: 'employee_id',
		value: '',
		label: 'job_seeker.id',
		placeholder: 'job_seeker.enter_your_id_number',
		config: {
			hideTopLabel: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initializeForm();
	}

	get previousEmployeeControl(): FormGroup {
		return this.formGroup.get('are_you_an_ex_employee') as FormGroup;
	}

	initializeForm(): void {
		this.formGroup.addControl(
			'are_you_an_ex_employee',
			this.inputsGenerator.generateFormControl(this.previousEmployee),
		);
		this.formGroup.addControl('employee_id', this.inputsGenerator.generateFormControl(this.employeeId));
	}
}
