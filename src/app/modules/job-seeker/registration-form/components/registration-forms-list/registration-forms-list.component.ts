import { Component, Input, OnInit } from '@angular/core';
import { RegistrationFormService } from '../../services/registration-form.service';
import { Router } from '@angular/router';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { apiPaths } from '@shared/api-paths';
import { upperCase } from '@shared/utilities/string';

@Component({
	selector: 'hyr-registration-forms-list',
	templateUrl: './registration-forms-list.component.html',
	styleUrls: ['./registration-forms-list.component.scss'],
})
export class RegistrationFormsListComponent implements OnInit {
	@Input() title = 'registration.select_registration_form';
	registrationFormList!: RegistrationForm[];
	isUserLoggedIn = false;
	apiPaths = apiPaths;

	constructor(
		private registrationFormService: RegistrationFormService,
		public router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.getRegistrationFormsList();
		console.log(this.currentUserService.getCurrentLanguage());
	}

	getRegistrationFormsList(): void {
		this.registrationFormService.getRegistrationFormList().subscribe((registrationForms: RegistrationForm[]) => {
			registrationForms.forEach((form: any) => {
				form.name = form.translations[upperCase(this.currentUserService.getCurrentLanguage())].job_post
					? form.translations[upperCase(this.currentUserService.getCurrentLanguage())].job_post
					: form.name;
			});
			this.registrationFormList = registrationForms;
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
			this.registrationFormService.activateRegistrationForm(id).subscribe(() => {
				// update user data in local storage
				const userData = JSON.parse(localStorage.getItem('user') as string);
				userData.user.registration_form = id;
				localStorage.setItem('user', JSON.stringify(userData));

				this.router.navigate(['/job-seeker'], {
					queryParams: {
						id,
					},
				});
			});
		}
	}
}
