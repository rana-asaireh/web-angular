import { Component, OnDestroy, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import {
	actions,
	MultiFactorAuthenticationModalComponent,
} from '@shared/components/multi-factor-authentication-modal/multi-factor-authentication-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { USER_TYPES } from '@shared/constants/users';
import { User } from '@shared/models/user.model';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { RecaptchaService } from 'src/app/modules/auth/recaptcha.service';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { GlobalSyncService } from '@shared/services/global-sync.service';

@Component({
	selector: 'hyr-change-multi-factor-form',
	templateUrl: './change-multi-factor-form.component.html',
	styleUrls: ['./change-multi-factor-form.component.scss'],
})
export class ChangeMultiFactorFormComponent implements OnInit, OnDestroy {
	webSiteSettingsMultiFactorIsEnabled = false;
	user!: User;
	userType = USER_TYPES;
	isLoading = false;
	constructor(
		private currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
		private modalService: NgbModal,
		private authService: AuthService,
		private recaptchaService: RecaptchaService,
		private usersService: UsersService,
		private globalSync: GlobalSyncService,
	) {}

	ngOnInit(): void {
		this.webSiteSettingsMultiFactorIsEnabled = this.websiteSettingsService.getWebsiteSettings().multi_factor_authentication;
		this.loadUserInfo();
		this.recaptchaService.loadScript();
	}

	loadUserInfo(): void {
		this.usersService.getMyProfile().subscribe(user => {
			this.user = user;
			this.currentUserService.setMultiFactorAuthentication({
				isMfaEnabled: this.user.multi_factor_authentication_enabled,
			});
		});
		this.globalSync.broadcast('auth-change', { redirectTo: this.currentUserService.getUserDefaultPage() });
	}

	enableMultiFactorAuthentication(): void {
		this.isLoading = true;
		this.authService.enableMultiFactorAuthentication({ user: this.user }).subscribe(
			data => {
				this.openMultiFactorAuthenticationModal(data, actions.verifyMultiFactorAuthentication);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	disableMultiFactorAuthentication(): void {
		this.openMultiFactorAuthenticationModal({ user: this.user }, actions.disableMultiFactorAuthentication);
	}

	openMultiFactorAuthenticationModal(data: any, action: actions): void {
		const model = this.modalService.open(MultiFactorAuthenticationModalComponent, { centered: true });
		model.componentInstance.qrCode = data?.qr_code;
		model.componentInstance.user = data?.user;
		model.componentInstance.action = action;
		model.result.then((result: any) => {
			if (result) {
				this.loadUserInfo();
			}
		});
		this.isLoading = false;
	}

	ngOnDestroy(): void {
		this.recaptchaService.removeRecaptchaScript();
	}
}
