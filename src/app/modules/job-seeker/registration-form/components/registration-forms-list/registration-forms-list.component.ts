import { Component, Input, OnInit } from '@angular/core';
import { RegistrationFormService } from '../../services/registration-form.service';
import { Router } from '@angular/router';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { apiPaths } from '@shared/api-paths';
import { upperCase } from '@shared/utilities/string';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-registration-forms-list',
	templateUrl: './registration-forms-list.component.html',
	styleUrls: ['./registration-forms-list.component.scss'],
})
export class RegistrationFormsListComponent implements OnInit {
	// inputs should be small case to match dynamic html
	@Input() title = 'registration.select_registration_form';
	@Input() maintitle = '';
	@Input() subtitle = '';
	@Input() navigatebybutton = false;
	@Input() btnlabel = 'registration.register';
	registrationFormList!: RegistrationForm[];
	isUserLoggedIn = false;
	isRegistrationShown = false;
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;
	isOnLandingPage = false;
	isOnRegistrationFormListPage = false;
	constructor(
		private registrationFormService: RegistrationFormService,
		public router: Router,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.loadWebsiteSettings();
		this.getRegistrationFormsList();
		this.init();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.isRegistrationShown = websiteSettings?.login_and_signup_section_visibility;
		});
	}

	getRegistrationFormsList(): void {
		this.registrationFormService.getRegistrationFormList().subscribe((registrationForms: RegistrationForm[]) => {
			registrationForms.forEach((form: RegistrationForm) => {
				form.name = form.translations?.[upperCase(this.currentUserService.getCurrentLanguage())]?.name
					? form.translations?.[upperCase(this.currentUserService.getCurrentLanguage())]?.name
					: form.name;
			});
			this.registrationFormList = registrationForms;
		});
	}

	registrationFormClicked(url: string, form: RegistrationForm, navigateByButton: boolean): void {
		// prevent navigation from card itself if has button
		if (!navigateByButton) {
			return;
		}

		// from landing page redirect to sign up form
		if (url === '/') {
			this.router.navigate(['auth/jobseeker/signup'], {
				queryParams: {
					id: form._id,
				},
			});
		} else {
			this.registrationFormService.activateRegistrationForm(form._id).subscribe(() => {
				// update user data in local storage
				const userData = JSON.parse(localStorage.getItem('user') as string);
				userData.user.registration_form = {
					_id: form._id,
					dynamic_registration_form: form.dynamic_registration_form,
				};
				localStorage.setItem('user', JSON.stringify(userData));
				this.router.navigate(['/auth/job-seeker']);
			});
		}
	}
	init(): void {
		this.isOnLandingPage = !this.isUserLoggedIn && this.isRegistrationShown;
		this.isOnRegistrationFormListPage = this.isUserLoggedIn && this.router.url === '/auth/registration-forms-list';
	}
}
