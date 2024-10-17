import { AfterViewInit, Component, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AuthService } from '../../auth.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-user-consent-confirmation',
	templateUrl: './user-consent-confirmation.component.html',
	styleUrls: ['./user-consent-confirmation.component.scss'],
})
export class UserConsentConfirmationComponent implements AfterViewInit {
	@ViewChild('CheckboxLabelTemplate') CheckboxLabelTemplateRef!: TemplateRef<any>;
	form: FormGroup = new FormGroup({});
	isLoading = false;
	acceptDataCollectionCheckbox: DynamicInput = {
		key: 'acceptDataCollection',
		label: 'signup.i_agree_to_the_use_of_my_information_full_sentence',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: { hideTopLabel: true, showRequiredValidation: true },
		validations: { exists: true },
	};

	agreeOfPrivacyPolicyCheckbox: DynamicInput = {
		key: 'agreeOfPrivacyPolicy',
		label: '',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: { hideTopLabel: true, labelTemplate: this.CheckboxLabelTemplateRef },
		validations: { exists: true },
	};

	constructor(
		private authService: AuthService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngAfterViewInit(): void {
		if (this.agreeOfPrivacyPolicyCheckbox.config) {
			this.agreeOfPrivacyPolicyCheckbox.config.labelTemplate = this.CheckboxLabelTemplateRef;
			this.agreeOfPrivacyPolicyCheckbox = { ...this.agreeOfPrivacyPolicyCheckbox };
		}
	}

	checkAcceptTermsValue(event: { event: { control: FormControl } }): void {
		if (!event.event.control.value) {
			this.form.controls.acceptDataCollection.patchValue(undefined);
		}
	}

	onSubmit(): void {
		this.isLoading = true;
		this.authService.confirmConsentUser().subscribe(
			() => {
				this.router.navigate([this.currentUserService.getUserDefaultPage()]);
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
