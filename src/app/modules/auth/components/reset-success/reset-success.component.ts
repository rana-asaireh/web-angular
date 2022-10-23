import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
@Component({
	selector: 'hyr-reset-success',
	templateUrl: './reset-success.component.html',
	styleUrls: ['./reset-success.component.scss'],
})
export class ResetSuccessComponent implements OnInit {
	@Input() successMsg = '';
	@Input() successNote = '';
	@Input() isEmailSent = true;

	constructor(private router: Router) {}

	ngOnInit(): void {
		// const type = this.route.snapshot.paramMap.get('type');
		// if (type === EXTERNAL_PAGES_CONSTANTS.PASSWORD) {
		// 	this.successMsg = EXTERNAL_PAGES_CONSTANTS.PASSWORD;
		// } else if (type === EXTERNAL_PAGES_CONSTANTS.MULTIFACTOR) {
		// 	this.successMsg = EXTERNAL_PAGES_CONSTANTS.MULTIFACTOR;
		// } else if (type === EXTERNAL_PAGES_CONSTANTS.PASSWORD_RESETTED) {
		// 	this.successMsg = EXTERNAL_PAGES_CONSTANTS.PASSWORD_RESETTED;
		// } else if (type === EXTERNAL_PAGES_CONSTANTS.MULTIFACTOR_RESETTED) {
		// 	this.successMsg = EXTERNAL_PAGES_CONSTANTS.MULTIFACTOR_RESETTED;
		// }
	}

	navigateToAuthPage(): void {
		this.router.navigateByUrl('/auth');
	}
}
