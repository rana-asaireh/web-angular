import { Component } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-public-pages-layout',
	templateUrl: './public-pages-layout.component.html',
	styleUrls: ['./public-pages-layout.component.scss'],
})
export class PublicPagesLayoutComponent {
	isCurrentUserLoggedIn = false;

	constructor(private currentUserService: CurrentUserService) {
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
	}
}
