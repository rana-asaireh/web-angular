import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InterviewerInformation } from '@shared/models/evaluation-forms.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-interviewer-information-form',
	templateUrl: './interviewer-information-form.component.html',
	styleUrls: ['./interviewer-information-form.component.scss'],
})
export class InterviewerInformationFormComponent implements OnInit, AfterViewInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() interviewerInformation: InterviewerInformation | undefined;
	@Input() isPreview = true;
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
		config: {
			isReadOnly: true,
		},
	});
	lastName = new TextBox({
		key: 'last_name',
		label: 'settings.evaluation_form.last_name',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});
	date = new Datepicker({
		key: 'date',
		label: 'settings.evaluation_form.date',
		value: {
			day: this.today.getDate(),
			month: this.today.getMonth() + 1,
			year: this.today.getFullYear(),
		} as any,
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

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.name.config = { isReadOnly: !this.isPreview };
		this.role.config = { isReadOnly: !this.isPreview };
	}

	initializeForm(): void {
		const schemas = [this.date, this.role];
		if (this.interviewerInformation) {
			// if the evaluation is submitted just display the full name
			schemas.push(this.name);
		} else {
			// if the evaluation is not submitted show first name & last name fields
			const userData = this.currentUserService.getUserData();
			this.firstName.value = userData.user.first_name;
			this.lastName.value = userData.user.last_name;
			schemas.push(this.firstName);
			schemas.push(this.lastName);
		}
		this.interviewerInformationForm = this.inputGeneratorService.generateFormGroup(schemas);
		this.formGroup.addControl('interviewer_information', this.interviewerInformationForm);
	}

	ngAfterViewInit(): void {
		if (this.interviewerInformation) {
			this.interviewerInformation.date = generateDateObject(this.interviewerInformation.date);
			this.formGroup.patchValue({ interviewer_information: this.interviewerInformation });
		}
	}
}
