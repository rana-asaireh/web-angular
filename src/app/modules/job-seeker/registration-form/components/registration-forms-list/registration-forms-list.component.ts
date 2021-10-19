import { Component, Input, OnInit } from '@angular/core';
import { RegistrationFormService } from '../../services/registration-form.service';
import { Router } from '@angular/router';
import { RegistrationFormItemModel } from '@shared/models/registration-form-item.model';

@Component({
	selector: 'hyr-registration-forms-list',
	templateUrl: './registration-forms-list.component.html',
	styleUrls: ['./registration-forms-list.component.scss'],
})
export class RegistrationFormsListComponent implements OnInit {
	@Input() title = 'registration.select_registration_form';
	registrationFormList!: RegistrationFormItemModel[];

	constructor(private registrationFormService: RegistrationFormService, public router: Router) {}

	ngOnInit(): void {
		this.getRegistrationFormsList();
	}

	getRegistrationFormsList(): void {
		this.registrationFormService.getRegistrationFormList().subscribe((data: any) => {
			this.registrationFormList = data;
		});
	}

	registrationFormClicked(url: string, id: string): void {
		// from landing page redirect to sign up form
		if (url === '/') {
			this.router.navigate(['./auth/jobseeker/signup'], {
				queryParams: {
					id,
				},
			});
		} else {
			this.registrationFormService.getActiveRegistrationForm(id).subscribe(() => {
				this.router.navigate(['/job-seeker'], {
					queryParams: {
						id,
					},
				});
			});
		}
	}
}
