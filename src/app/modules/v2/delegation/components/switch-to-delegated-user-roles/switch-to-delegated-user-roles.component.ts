import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../auth/auth.service';
import { SWITCH_TO_DELEGATED_USER_DELAY_ON_ERROR } from '@shared/constants/general';

@Component({
	selector: 'hyr-switch-user',
	templateUrl: './switch-to-delegated-user-roles.component.html',
	styleUrls: ['./switch-to-delegated-user-roles.component.scss'],
})
export class SwitchToDelegatedUserRolesComponent implements OnInit {
	delegationUserName = '';
	delegationMessage = '';
	constructor(private activatedRoute: ActivatedRoute, private authService: AuthService) {}

	ngOnInit(): void {
		this.switchToUsersDelegations();
	}

	switchToUsersDelegations(): void {
		const { delegation_user_id, delegation_user_name, redirect } = this.activatedRoute.snapshot.queryParams;
		this.delegationUserName = delegation_user_name;
		this.authService
			.switchToUsersDelegations({
				delegation_user: delegation_user_id,
				redirect,
				withDelay: true,
				suppressError: true,
			})
			.subscribe({
				next: () => {
					this.delegationMessage = 'delegation_transactions.switching';
				},
				error: () => {
					this.delegationMessage = 'delegation_transactions.access_denied';
					setTimeout(() => {
						this.authService.navigateToDefaultPage();
					}, SWITCH_TO_DELEGATED_USER_DELAY_ON_ERROR);
				},
			});
	}
}
