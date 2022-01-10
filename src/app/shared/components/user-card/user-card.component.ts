import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DEFAULT_USER_LOGO_CLASS, TOAST_DEFAULT_DELAY, USER_TYPES } from '@shared/constants';
import { User } from '../../models/user.model';
import { properCase, removeNonWord } from '../../utilities/string';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UploadModalComponent } from '../upload-modal/upload-modal.component';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { apiPaths } from '@shared/api-paths';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-user-card',
	templateUrl: './user-card.component.html',
	styleUrls: ['./user-card.component.scss'],
})
export class UserCardComponent implements OnInit {
	user: User | null = null;
	userRole = '';
	userLogo = '';
	isMenuActive = false;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;
	userLogoLoadingError = false;
	userTypes = USER_TYPES;
	location = location;
	constructor(
		public currentUserService: CurrentUserService,
		private router: Router,
		private modalService: NgbModal,
		private usersService: UsersService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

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
				this.userLogo = apiPaths.files.getFile.replace('{file_key}', currentUser.profile_picture);
			}
		});
	}

	changeProfilePicture(): void {
		const modal = this.modalService.open(UploadModalComponent);
		modal.componentInstance.title = 'others.change_profile_picture';
		modal.result
			.then((fileKey: string) => {
				this.usersService.updateProfilePicture(fileKey).subscribe(() => {
					this.currentUserService.setProfilePicture(fileKey);
					this.userLogo = apiPaths.files.getFile.replace('{file_key}', fileKey);
					this.userLogoLoadingError = false;
					this.toastService.show(
						this.translateService.instant('settings.admin.users.profile_picture_updated_successfully'),
						{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
					);
				});
			})
			.catch(() => {});
	}

	logout(): void {
		this.currentUserService.removeUserData();
		this.router.navigateByUrl('/auth');
		window.location.reload();
	}
}
