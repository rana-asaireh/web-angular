import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CurrentUserService } from '../../services/current-user/current-user.service';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
	isNavbarCollapsed = true;
	isAuthenticated = false;
	showLoginAndSignUp = false;

	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		this.showLoginAndSignUp = !this.isAuthenticated && !this.router.url.includes('auth');
	}

	redirectToLogin(): void {
		this.router.navigate(['/auth']);
	}

	redirectToSignUp(): void {
		this.router.navigate(['/auth/jobseeker/signup']);
	}
}
