import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';

@Component({
	selector: 'hyr-jobseeker-registration-form-list',
	templateUrl: './jobseeker-registration-form-list.component.html',
	styleUrls: ['./jobseeker-registration-form-list.component.scss'],
})
export class JobseekerRegistrationFormListComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	registrationForms: { main: boolean; name: string; _id: string }[] = [];
	registrationFormsDropdown = new Dropdown({
		key: 'jobseeker_registration_form',
		label: 'man_power_plan.registration_forms',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});

	constructor(
		private registrationFormService: RegistrationFormService,
		private inputGeneratorService: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.form.addControl(
			this.registrationFormsDropdown.key,
			this.inputGeneratorService.generateFormControl(this.registrationFormsDropdown),
		);
		this.getRegistrationForms();
	}

	getRegistrationForms(): void {
		this.registrationFormService.getRegistrationFormList().subscribe(data => {
			this.registrationForms = data;
			this.registrationFormsDropdown.options = this.registrationForms.map((registrationForm, index) => {
				return {
					key: registrationForm._id,
					value: registrationForm.name,
					id: index,
				};
			});
		});
	}
}
