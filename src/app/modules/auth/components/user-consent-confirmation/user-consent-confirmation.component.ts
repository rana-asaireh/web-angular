import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AuthService } from '../../auth.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-user-consent-confirmation',
	templateUrl: './user-consent-confirmation.component.html',
	styleUrls: ['./user-consent-confirmation.component.scss'],
})
export class UserConsentConfirmationComponent {
	@ViewChild('CheckboxLabelTemplate') CheckboxLabelTemplateRef!: TemplateRef<any>;
	form: FormGroup = new FormGroup({});
	isLoading = false;

	constructor(
		private authService: AuthService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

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

	checkAcceptTermsValue(event: { event: { control: FormControl } }): void {
		if (!event.event.control.value) {
			event.event.control.patchValue(undefined);
		}
	}
}
