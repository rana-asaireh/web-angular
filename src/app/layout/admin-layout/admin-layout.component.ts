import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-admin-layout',
	templateUrl: './admin-layout.component.html',
	styleUrls: ['./admin-layout.component.scss'],
})
export class AdminLayoutComponent implements OnInit {
	isAuthenticated = false;
	isNotificationPanelShown = false;

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
	}
	NotificationPanelShown(value: boolean) {
		this.isNotificationPanelShown = value;
	}
}
