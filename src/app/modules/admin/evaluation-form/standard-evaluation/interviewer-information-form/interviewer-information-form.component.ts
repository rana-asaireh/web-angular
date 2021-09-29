import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-interviewer-information-form',
	templateUrl: './interviewer-information-form.component.html',
	styleUrls: ['./interviewer-information-form.component.scss'],
})
export class InterviewerInformationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	interviewerInformationForm!: FormGroup;
	maxDate = new Date();
	name = new TextBox({
		key: 'name',
		label: 'settings.evaluation_form.name',
		validation: {
			required: true,
		},
	});
	date = new Datepicker({
		key: 'date',
		label: 'settings.evaluation_form.date',
		validation: {
			required: true,
			max: {
				day: this.maxDate.getDate(),
				month: this.maxDate.getMonth() + 1,
				year: this.maxDate.getFullYear(),
			},
		},
	});
	role = new TextBox({
		key: 'role',
		label: 'settings.evaluation_form.role',
		validation: {
			required: true,
		},
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initializeForm();
	}

	initializeForm(): void {
		this.interviewerInformationForm = this.inputGeneratorService.generateFormGroup([
			this.name,
			this.date,
			this.role,
		]);
		this.formGroup.addControl('interviewer_information', this.interviewerInformationForm);
	}
}
