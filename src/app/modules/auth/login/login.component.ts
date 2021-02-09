import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { CurrentUserService } from '../../../shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-login',
	templateUrl: './login.component.html',
	styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
	isLoading = false;
	errorMsg = '';

	constructor(
		private authService: AuthService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {}

	submitLogin = (loginData: any) => {
		this.isLoading = true;
		this.errorMsg = '';

		this.authService.login(loginData).subscribe(
			() => {
				this.isLoading = false;

				// get user type
				const userType = this.currentUserService.getUserType();

				switch (userType) {
					case 'Admin':
						this.router.navigate(['/admin/users']);
						break;
					case 'jobseeker':
						this.router.navigate(['/job-seeker']);
						break;
				}
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	};
}
