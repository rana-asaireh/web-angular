import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EXTERNAL_PAGES_CONSTANTS } from '@shared/constants/general';

@Component({
	selector: 'hyr-reset-success',
	templateUrl: './reset-success.component.html',
	styleUrls: ['./reset-success.component.scss'],
})
export class ResetSuccessComponent implements OnInit {
	successMsg = '';
	PASSWORD = EXTERNAL_PAGES_CONSTANTS.PASSWORD;

	constructor(private route: ActivatedRoute, private router: Router) {}

	ngOnInit(): void {
		const type = this.route.snapshot.paramMap.get('type');

		if (type === EXTERNAL_PAGES_CONSTANTS.PASSWORD) {
			this.successMsg = EXTERNAL_PAGES_CONSTANTS.PASSWORD;
		} else if (type === EXTERNAL_PAGES_CONSTANTS.MULTIFACTOR) {
			this.successMsg = EXTERNAL_PAGES_CONSTANTS.MULTIFACTOR;
		}
	}

	navigateToAuthPage(): void {
		this.router.navigateByUrl('/auth');
	}
}
