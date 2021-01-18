import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from 'src/app/shared/services/current-user/current-user.service';
import { UserInterface } from '../../models/user.model';

@Component({
	selector: 'hyr-user-card',
	templateUrl: './user-card.component.html',
	styleUrls: ['./user-card.component.scss'],
})
export class UserCardComponent implements OnInit {
	user: UserInterface | null = null;
	userRole = '';
	userLogo = '';
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		// Todo:: example to be removed

		const userData = this.currentUserService.getUserData();
		if (userData) {
			this.user = userData;
			this.userRole = (userData.roles && userData.roles.length && userData.roles[0]) || '';
			this.userLogo = userData.userLogo;
		}
		this.currentUserService.userData$.subscribe(data => {
			if (data && data.user) {
				const currentUser = data.user;
				this.user = currentUser;
				this.userRole = (currentUser.roles && currentUser.roles.length && currentUser.roles[0]) || '';
				this.userLogo = currentUser.userLogo;
			}
		});
	}
}
