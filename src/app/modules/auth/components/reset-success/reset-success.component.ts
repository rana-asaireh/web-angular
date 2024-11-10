import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
@Component({
	selector: 'hyr-reset-success',
	templateUrl: './reset-success.component.html',
	styleUrls: ['./reset-success.component.scss'],
})
export class ResetSuccessComponent {
	@Input() successMsg = '';
	@Input() successNote = '';
	@Input() isEmailSent = true;
	@Input() email = '';

	constructor(private router: Router) {}

	navigateToAuthPage(): void {
		this.router.navigateByUrl('/auth');
	}
}
