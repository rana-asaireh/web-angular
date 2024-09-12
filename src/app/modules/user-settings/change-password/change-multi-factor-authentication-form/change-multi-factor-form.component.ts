import { Component, OnDestroy, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import {
	actions,
	MultiFactorAuthenticationModalComponent,
} from '@shared/components/multi-factor-authentication-modal/multi-factor-authentication-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { USER_TYPES } from '@shared/constants/users';
import { UserData } from '@shared/models/user.model';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { RecaptchaService } from 'src/app/modules/auth/recaptcha.service';

@Component({
	selector: 'hyr-change-multi-factor-form',
	templateUrl: './change-multi-factor-form.component.html',
	styleUrls: ['./change-multi-factor-form.component.scss'],
})
export class ChangeMultiFactorFormComponent implements OnInit, OnDestroy {
	webSiteSettingsMultiFactorIsEnabled = false;
	userData!: UserData;
	userType = USER_TYPES;
	isLoading = false;
	constructor(
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
		private modalService: NgbModal,
		private authService: AuthService,
		private recaptchaService: RecaptchaService,
	) {}

	ngOnInit(): void {
		this.webSiteSettingsMultiFactorIsEnabled = this.websiteSettingsService.getWebsiteSettings().multi_factor_authentication;
		this.userData = this.currentUserService.getUserData();
		this.recaptchaService.loadScript();
	}

	enableMultiFactorAuthentication(): void {
		this.isLoading = true;
		this.authService.enableMultiFactorAuthentication({ user: this.userData.user }).subscribe(data => {
			this.openMultiFactorAuthenticationModal(data, actions.verifyMultiFactorAuthentication);
		});
	}

	disableMultiFactorAuthentication(): void {
		this.openMultiFactorAuthenticationModal(this.userData, actions.disableMultiFactorAuthentication);
	}

	openMultiFactorAuthenticationModal(data: any, action: actions): void {
		const model = this.modalService.open(MultiFactorAuthenticationModalComponent, { centered: true });
		model.componentInstance.qrCode = data?.qr_code;
		model.componentInstance.user = data?.user;
		model.componentInstance.action = action;
		model.result.then((result: any) => {
			if (result) {
				if (result.action === 'enabled') {
					this.currentUserService.setMultiFactorAuthentication(true);
				} else if (result.action === 'disabled') {
					this.currentUserService.setMultiFactorAuthentication(false);
				}
			}
		});
		this.isLoading = false;
	}

	ngOnDestroy(): void {
		this.recaptchaService.removeRecaptchaScript();
	}
}
