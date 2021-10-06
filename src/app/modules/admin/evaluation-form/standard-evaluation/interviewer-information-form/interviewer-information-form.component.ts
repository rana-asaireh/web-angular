import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InterviewerInformation } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-interviewer-information-form',
	templateUrl: './interviewer-information-form.component.html',
	styleUrls: ['./interviewer-information-form.component.scss'],
})
export class InterviewerInformationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() interviewerInformation: InterviewerInformation | undefined;
	interviewerInformationForm!: FormGroup;
	today = new Date();
	name = new TextBox({
		key: 'name',
		label: 'settings.evaluation_form.name',
		validation: {
			required: true,
		},
	});
	firstName = new TextBox({
		key: 'first_name',
		label: 'settings.evaluation_form.first_name',
		validation: {
			required: true,
		},
	});
	lastName = new TextBox({
		key: 'last_name',
		label: 'settings.evaluation_form.last_name',
		validation: {
			required: true,
		},
	});
	date = new Datepicker({
		key: 'date',
		value: {
			day: this.today.getDate(),
			month: this.today.getMonth() + 1,
			year: this.today.getFullYear(),
		} as any,
		label: 'settings.evaluation_form.date',
		config: {
			isDisabled: true,
		},
		validation: {
			required: true,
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
		const schemas = [this.date, this.role];
		if (this.interviewerInformation) {
			// if the evaluation is submitted just display the full name
			schemas.push(this.name);
		} else {
			// if the evaluation is not submitted show first name & last name fields
			schemas.push(this.firstName);
			schemas.push(this.lastName);
		}
		this.interviewerInformationForm = this.inputGeneratorService.generateFormGroup(schemas);
		this.formGroup.addControl('interviewer_information', this.interviewerInformationForm);
	}
}
