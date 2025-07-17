import { Component, Input, OnInit } from '@angular/core';
import { RegistrationFormService } from '../../services/registration-form.service';
import { Router } from '@angular/router';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { apiPaths } from '@shared/api-paths';
import { upperCase } from '@shared/utilities/string';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FormGroup } from '@angular/forms';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { RegistrationFormCategoriesService } from 'src/app/modules/technical-settings/form-builder/registration-form-categories/services/registration-form-categories.service';
import { RegistrationFormCategoryList } from '@shared/models/registration-form-category.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { TranslateService } from '@ngx-translate/core';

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
	allRegistrationFormList!: RegistrationForm[];
	registrationFormList!: RegistrationForm[];
	isUserLoggedIn = false;
	isRegistrationShown = false;
	isCategoriesEnabled = false;
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;
	isOnLandingPage = false;
	isOnRegistrationFormListPage = false;
	formGroup = new FormGroup({});
	categoryInput: DynamicInput = {
		key: 'category',
		label: '',
		placeholder: 'settings.form_builder.category',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			hideTopLabel: true,
		},
	};
	generatedFormDescription = '';

	constructor(
		private registrationFormService: RegistrationFormService,
		public router: Router,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private registrationFormCategoriesService: RegistrationFormCategoriesService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.loadWebsiteSettings();
		this.getRegistrationFormsList();
		if (this.isCategoriesEnabled && this.isUserLoggedIn) {
			this.loadCategories();
		}
		this.init();
	}

	loadWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isRegistrationShown = websiteSettings?.login_and_signup_section_visibility;
		this.isCategoriesEnabled = websiteSettings?.registration_form_categories_enabled;
	}

	getRegistrationFormsList(): void {
		const lang = upperCase(this.currentUserService.getCurrentLanguage() || LANGUAGE.EN);
		this.registrationFormService.getRegistrationFormList().subscribe((registrationForms: RegistrationForm[]) => {
			registrationForms.forEach((form: RegistrationForm) => {
				form.name = form.translations?.[lang]?.name || form.name;
			});

			this.registrationFormList =
				this.isOnRegistrationFormListPage && this.isCategoriesEnabled
					? registrationForms?.filter(registration => !registration.category)
					: registrationForms;
			this.allRegistrationFormList = registrationForms;
		});
	}

	loadCategories($event?: SearchEvent): void {
		this.registrationFormCategoriesService
			.getList({
				name: $event?.data?.term || '',
			})
			.subscribe((categories: RegistrationFormCategoryList) => {
				this.categoryInput = {
					...this.categoryInput,
					options: categories.docs.map(({ _id, name }) => {
						return {
							_id: _id || '',
							option: name,
						};
					}),
				};
			});
	}

	registrationFormClicked(form: RegistrationForm, navigateByButton: boolean): void {
		// prevent navigation from card itself if has button
		if (!navigateByButton) {
			return;
		}
		// from landing page redirect to sign up form
		if (this.isOnLandingPage) {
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

	onCategorySelected(): void {
		const selectedCategory = this.formGroup.value[this.categoryInput.key];
		if (!selectedCategory) {
			this.registrationFormList = this.allRegistrationFormList?.filter(registration => !registration.category);
		} else {
			this.registrationFormList = this.allRegistrationFormList.filter(
				(registrationForm: RegistrationForm) => registrationForm.category === selectedCategory,
			);
		}
	}

	init(): void {
		this.isOnLandingPage = !this.isUserLoggedIn && this.isRegistrationShown;
		this.isOnRegistrationFormListPage = this.isUserLoggedIn && this.router.url === '/auth/registration-forms-list';
	}

	registrationFormIconClicked({ event, form }: { event: MouseEvent; form: RegistrationForm }): void {
		event.stopPropagation();
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		const formDescription = form.description;
		const translations = formDescription?.translations;
		const description = translations?.[language] || formDescription?.description || '';
		this.generatedFormDescription = this.generateAnchorLinkForFormDescription({
			description,
		});
	}

	generateAnchorLinkForFormDescription({ description }: { description: string }): string {
		const match = description.match(/\$\{link=(.*?)\}/);
		if (!match) {
			return description;
		}

		const [text, url] = match;
		const anchorTag = `<a href="${url}" class="text-primary" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">${this.translateService.instant(
			'settings.form_builder.click_here',
		)}</a>`;

		return description.replace(text, anchorTag);
	}
}
