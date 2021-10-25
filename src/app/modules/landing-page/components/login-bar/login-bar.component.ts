import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-login-bar',
	templateUrl: './login-bar.component.html',
	styleUrls: ['./login-bar.component.scss'],
})
export class LoginBarComponent implements OnInit {
	isUserLoggedIn = false;

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
	}
}
