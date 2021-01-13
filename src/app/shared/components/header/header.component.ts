import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {

	// Todo:: example to be removed
	email = '';

	constructor(private currentUser: CurrentUserService) {
		// Todo:: example to be removed
		currentUser.userData$.subscribe(
			userData => {
				this.email = userData?.user?.email;
			}
		);
	}

	ngOnInit(): void {}
}
