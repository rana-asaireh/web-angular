import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from 'src/app/shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-user-card',
	templateUrl: './user-card.component.html',
	styleUrls: ['./user-card.component.scss'],
})
export class UserCardComponent implements OnInit {
	userName = '';
	userRole = '';
	userLogo = '';
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentUserService.getUserData().subscribe((userData: any) => {
			this.userName = userData.userName;
			this.userRole = userData.userRole;
			this.userLogo = userData.userLogo;
		});
	}
}
