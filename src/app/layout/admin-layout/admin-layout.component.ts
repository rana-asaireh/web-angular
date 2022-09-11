import { Component, OnInit } from '@angular/core';
import { USER_TYPES } from '@shared/constants/users';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-admin-layout',
	templateUrl: './admin-layout.component.html',
	styleUrls: ['./admin-layout.component.scss'],
})
export class AdminLayoutComponent implements OnInit {
	isNotificationPanelShown = false;
	canSeeNotifications = false;
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.canSeeNotifications =
			this.currentUserService.isCurrentUserLoggedIn() &&
			this.currentUserService.getUserData().user.type !== USER_TYPES.JOB_SEEKER;
	}
}
