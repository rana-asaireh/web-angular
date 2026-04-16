import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CLIENT_USER_TYPE, USER_TYPES } from '@shared/constants/users';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActiveService } from '@shared/models/service-provider.model';
import { UserEmail, UsersEmailsData } from '@shared/models/system-users.model';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { AllowedLoginMethod } from '@shared/models/web-site-settings.model';

export const EMAIL_PASSWORD_METHOD = 'email_password';

export interface LoginMethodRow {
	key: string;
	label: string;
}

@Component({
	selector: 'hyr-login-method-restrictions',
	templateUrl: './login-method-restrictions.component.html',
	styleUrls: ['./login-method-restrictions.component.scss'],
})
export class LoginMethodRestrictionsComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	inputs: { [method: string]: DynamicInput } = {};
	excludedUserInputs: { [method: string]: DynamicInput } = {};
	loginMethodRows: LoginMethodRow[] = [];
	userEmailOptions: DynamicInput['options'] = [];
	isLoading = false;
	isSaving = false;
	USER_TYPE_KEYS = [USER_TYPES.ADMIN, USER_TYPES.JOB_SEEKER, USER_TYPES.AGENCY, CLIENT_USER_TYPE, USER_TYPES.SYSTEM];

	constructor(
		private technicalSettingsService: TechnicalSettingsService,
		private websiteSettingsService: WebsiteSettingsService,
		private serviceProviderService: ServiceProviderService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.isLoading = true;
		this.serviceProviderService.getPublicLoginProviders().subscribe(enabledProviders => {
			this.buildRows(enabledProviders);
			this.buildForm();
			this.isLoading = false;
		});
	}

	buildRows(enabledProviders: ActiveService[]): void {
		this.loginMethodRows = [
			{
				key: EMAIL_PASSWORD_METHOD,
				label: this.translateService.instant(
					'technical_settings.login_method_restrictions.methods.email_password',
				),
			},
			...enabledProviders.map(provider => ({
				key: provider.name,
				label: this.translateService.instant(`technical_settings.login_providers.${provider.name}`),
			})),
		];
	}

	buildForm(): void {
		const allowedLoginMethods = this.websiteSettingsService.getWebsiteSettings()?.allowed_login_methods || [];

		this.loginMethodRows.forEach(({ key: methodKey }) => {
			const methodGroup = new FormGroup({});

			// Find the config entry for this specific method
			const config = allowedLoginMethods.find(({ method }) => method === methodKey);

			// Default to all user types allowed when no restrictions are saved yet
			const allowedUserTypes = config ? config.user_types : [...this.USER_TYPE_KEYS];

			this.inputs[methodKey] = this.buildUserTypesInput(allowedUserTypes);
			this.excludedUserInputs[methodKey] = this.buildExcludedUsersInput({ answer: config?.allowed_users || [] });

			this.formGroup.addControl(methodKey, methodGroup);
		});
	}

	buildUserTypesInput(selectedUserTypes: string[]): DynamicInput {
		return {
			key: 'user_types',
			label: '',
			placeholder: this.translateService.instant(
				'technical_settings.login_method_restrictions.allowed_user_types',
			),
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			multiple: true,
			answer: selectedUserTypes,
			options: this.USER_TYPE_KEYS.map(key => ({
				_id: key,
				option: this.translateService.instant(`others.user_type.${key}`),
			})),
			config: {
				hideTopLabel: true,
				multiple: true,
				isSearchable: false,
				disableAddTag: true,
				canClearAll: true,
			},
		};
	}

	buildExcludedUsersInput({ answer }: { answer: { _id: string; email: string }[] }): DynamicInput {
		return {
			key: 'allowed_users',
			label: '',
			placeholder: this.translateService.instant('technical_settings.login_method_restrictions.allowed_users'),
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			multiple: true,
			answer: answer.map(({ _id }) => _id),
			config: {
				hideTopLabel: true,
				multiple: true,
				isSearchable: true,
				disableAddTag: true,
				canClearAll: false,
				currentOption: answer.map(({ _id, email }, index) => ({
					id: index,
					key: _id,
					value: email,
				})),
			},
		};
	}

	mapUserEmailOptions(users: UserEmail[]): DynamicInput['options'] {
		return users.map(user => ({
			_id: user._id,
			option: user.email,
		}));
	}

	getExcludedUserOptions(selectedValues: string[] = []): DynamicInput['options'] {
		const selectedOptions = selectedValues
			.filter(value => !this.userEmailOptions?.some(option => option._id === value))
			.map(value => ({
				_id: value,
				option: value,
			}));

		return [...(this.userEmailOptions || []), ...selectedOptions];
	}

	refreshExcludedUserInputsOptions({ options }: { options: DynamicInput['options'] }): void {
		this.userEmailOptions = options;

		this.loginMethodRows.forEach(({ key: methodKey }) => {
			const selectedValues =
				(this.getMethodFormGroup({ methodKey })?.get('allowed_users')?.value as string[]) ||
				this.excludedUserInputs[methodKey].answer ||
				[];

			this.excludedUserInputs[methodKey] = {
				...this.excludedUserInputs[methodKey],
				options: this.getExcludedUserOptions(selectedValues),
			};
		});
	}

	getMethodFormGroup({ methodKey }: { methodKey: string }): FormGroup {
		return this.formGroup.controls[methodKey] as FormGroup;
	}

	loadExcludedUsers({ term = '' }: { term: string }): void {
		this.technicalSettingsService.getSystemUsersEmails(term).subscribe((usersEmailsData: UsersEmailsData) => {
			this.refreshExcludedUserInputsOptions({ options: this.mapUserEmailOptions(usersEmailsData.docs) });
		});
	}

	submitForm(): void {
		const formValue = this.formGroup.value;
		const allowedLoginMethods: AllowedLoginMethod[] = Object.keys(formValue).map(method => {
			const { user_types, allowed_users } = formValue[method] || {};
			return {
				method,
				user_types: user_types || [],
				allowed_users: allowed_users || [],
			};
		});

		this.isSaving = true;
		this.technicalSettingsService
			.updateAllowedLoginMethods({ allowed_login_methods: allowedLoginMethods })
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('technical_settings.submitted_successfully'), {
						classname: 'bg-success text-light',
					});
					this.isSaving = false;
				},
				() => {
					this.isSaving = false;
				},
			);
	}
}
