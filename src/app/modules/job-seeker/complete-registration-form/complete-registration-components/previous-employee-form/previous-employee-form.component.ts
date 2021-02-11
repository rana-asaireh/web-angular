import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { Radio } from '../../../../../shared/components/form-inputs/components/radio/radio';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';

@Component({
	selector: 'hyr-previous-employee-form',
	templateUrl: './previous-employee-form.component.html',
	styleUrls: ['./previous-employee-form.component.scss'],
})
export class PreviousEmployeeFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	previousEmployee: InputBase<string | boolean> = new Radio({
		key: 'previousEmployee',
		value: 'no',
		label: '',
		config: {
			hideTopLabel: true,
		},
	});

	employeeId: InputBase<string> = new TextBox({
		key: 'employeeId',
		value: '',
		label: 'job_seeker.id',
		placeholder: 'job_seeker.enter_your_id_number',
	});

	get previousEmployeeControl(): FormGroup {
		return this.formGroup.get('previousEmployee') as FormGroup;
	}

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initializeForm();
	}

	updatePreviousEmployee($event: any): void {
		this.previousEmployeeControl.patchValue($event.value);
		this.previousEmployee.value = $event.value;
	}

	initializeForm(): void {
		this.formGroup.addControl('previousEmployee', this.inputsGenerator.generateFormControl(this.previousEmployee));
		this.formGroup.addControl('employeeId', this.inputsGenerator.generateFormControl(this.employeeId));
	}
}
