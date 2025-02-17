import { Component } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-auth-layout',
	templateUrl: './auth-layout.component.html',
	styleUrls: ['./auth-layout.component.scss'],
})
export class AuthLayoutComponent {
	isCurrentUserLoggedIn = false;
	copyRightDate: number = new Date().getFullYear();

	constructor(private currentUserService: CurrentUserService) {
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
	}
}
