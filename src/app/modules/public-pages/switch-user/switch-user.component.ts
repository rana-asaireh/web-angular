import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
	selector: 'hyr-switch-user',
	templateUrl: './switch-user.component.html',
	styleUrls: ['./switch-user.component.scss'],
})
export class SwitchUserComponent implements OnInit {
	delegationUserName = '';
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
			})
			.subscribe();
	}
}
