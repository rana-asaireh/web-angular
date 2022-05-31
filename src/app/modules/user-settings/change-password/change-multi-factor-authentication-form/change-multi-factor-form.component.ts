import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { actions, MfaFormComponent } from '@shared/components/mfa-form/mfa-form.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { USER_TYPES } from '@shared/constants';
import { UserData } from '@shared/models/user.model';
import { AuthService } from 'src/app/modules/auth/auth.service';

@Component({
	selector: 'hyr-change-multi-factor-form',
	templateUrl: './change-multi-factor-form.component.html',
	styleUrls: ['./change-multi-factor-form.component.scss'],
})
export class ChangeMultiFactorFormComponent implements OnInit {
	webSiteSettingsMultiFactorIsEnabled = false;
	userData!: UserData;
	userType = USER_TYPES;
	constructor(
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
		private modalService: NgbModal,
		private authService: AuthService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.webSiteSettingsMultiFactorIsEnabled = settings.mfa;
		});
		this.userData = this.currentUserService.getUserData();
	}
	enableMultiFactorAuthentication(): void {
		this.authService.enableMultiFactorAuthentication({ user: this.userData.user }).subscribe(data => {
			this.openMfaModal(data, actions.verifyMultiFactorAuthentication);
		});
	}

	disableMultiFactorAuthentication(): void {
		this.openMfaModal(this.userData, actions.disableMultiFactorAuthentication);
	}

	openMfaModal(data: any, action: actions): void {
		const model = this.modalService.open(MfaFormComponent);
		model.componentInstance.qrCode = data?.qrcode;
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
	}
}
