import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { AuthService } from '../../auth.service';
@Component({
	selector: 'hyr-user-consent-confirmation',
	templateUrl: './user-consent-confirmation.component.html',
	styleUrls: ['./user-consent-confirmation.component.scss'],
})
export class UserConsentConfirmationComponent {
	form: FormGroup = new FormGroup({});
	isLoading = false;

	constructor(private authService: AuthService) {}

	onSubmit(): void {
		this.isLoading = true;
		this.authService.confirmConsentUser().subscribe(
			() => {},
			() => {
				this.isLoading = false;
			},
		);
	}
}
