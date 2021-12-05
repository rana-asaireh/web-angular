import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';

@Component({
	selector: 'hyr-jobseeker-registration-form-list',
	templateUrl: './jobseeker-registration-form-list.component.html',
	styleUrls: ['./jobseeker-registration-form-list.component.scss'],
})
export class JobseekerRegistrationFormListComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	registrationForms: { main: boolean; name: string; _id: string }[] = [];
	registrationFormList = new Dropdown({
		key: 'registration_forms',
		label: 'man_power_plan.registration_forms',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});

	constructor(private registrationFormService: RegistrationFormService) {}

	ngOnInit(): void {
		this.getRegistrationForms();
	}

	getRegistrationForms(): void {
		this.registrationFormService.getRegistrationFormList().subscribe(data => {
			this.registrationForms = data;
			this.registrationFormList.options = this.registrationForms.map((registrationForm, index) => {
				return {
					key: registrationForm._id,
					value: registrationForm.name,
					id: index,
				};
			});
		});
	}
}
