import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-navbar-wrapper',
	templateUrl: './navbar-wrapper.component.html',
	styleUrls: ['./navbar-wrapper.component.scss'],
})
export class NavbarWrapperComponent implements OnInit {
	isAuthenticated = false;
	constructor(private currentUserService: CurrentUserService) {}
	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
	}
}
