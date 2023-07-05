import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { User } from '@shared/models/user.model';
import { properCase, removeNonWord } from '../../utilities/string';
import { Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { DEFAULT_USER_LOGO_CLASS, USER_TYPES } from '@shared/constants/users';
import { NgbDropdown } from '@ng-bootstrap/ng-bootstrap';
import { BREAK_POINTS } from '@shared/constants/general';
@Component({
	selector: 'hyr-user-card',
	templateUrl: './user-card.component.html',
	styleUrls: ['./user-card.component.scss'],
})
export class UserCardComponent implements OnInit {
	user: User | null = null;
	userRole = '';
	userLogo = '';
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;
	userLogoLoadingError = false;
	userTypes = USER_TYPES;
	location = location;
	showUserDrawer = false;
	document = document;
	constructor(public currentUserService: CurrentUserService, private router: Router) {}
	ngOnInit(): void {
		// Todo:: example to be removed
		const userData = this.currentUserService.getUserData();
		if (userData) {
			this.user = userData.user;
			this.userRole = (this.user.roles && this.user.roles.length && this.user.roles[0].name) || '';
		}
		this.currentUserService.userData$.subscribe(data => {
			if (data && data.user) {
				const currentUser = data.user;
				this.user = currentUser;
				this.userRole =
					(currentUser.roles &&
						currentUser.roles.length &&
						currentUser.roles.map((role: any) => removeNonWord(properCase(role.name), ' ')).join(', ')) ||
					'';
				//TODO : role user with ...
				this.userRole = this.userRole.substr(0, this.userRole.indexOf(','));
			}
		});

		this.currentUserService.profilePictureObservable$.subscribe(logo => {
			if (logo) {
				this.userLogo = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(logo));
				this.userLogoLoadingError = false;
			} else {
				this.userLogo = '';
			}
		});
	}

	logout(): void {
		this.currentUserService.removeUserData();
		this.router.navigateByUrl('/auth');
	}

	dropDownButtonClicked(dropdown: NgbDropdown): void {
		if (document.documentElement.clientWidth > BREAK_POINTS.sm) {
			dropdown.open();
		} else {
			this.showUserDrawer = true;
		}
	}
}
