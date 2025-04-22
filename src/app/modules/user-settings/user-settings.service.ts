import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable } from 'rxjs';
import { UserSettingsTabItem } from './user-settings.models';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';

@Injectable({
	providedIn: 'root',
})
export class UserSettingsService {
	constructor(
		private currentUserService: CurrentUserService,
		private http: HttpClient,
		private websiteSettingsService: WebsiteSettingsService,
		private modalService: NgbModal,
	) {}

	getLoginActivityList({ page }: { page: number }): Observable<any> {
		return this.http.get(
			apiPaths.auth.loginActivityList.replace('{id}', this.currentUserService.getUserData()?.user?._id),
			{ params: { page, sort: 'created_at:-1' } },
		);
	}
	openLogoutModal({
		title,
		body,
		submitLabel,
		onConfirm,
	}: {
		title: string;
		body: string;
		submitLabel: string;
		onConfirm: () => void;
	}): void {
		const modalRef = this.modalService.open(ModalComponent);
		const { componentInstance, result } = modalRef;

		componentInstance.header = title;
		componentInstance.body = body;
		componentInstance.submitLabel = submitLabel;
		componentInstance.confirmationType = 'submit';

		result.then(onConfirm).catch(() => {});
	}

	getUserSettingsTabs(): UserSettingsTabItem[] {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const isSiteEmployer = this.currentUserService.isSiteEmployer();
		const userType = this.currentUserService.getUserType();

		return [
			{
				id: '/user-settings/change-password',
				label: 'user_settings.change_password_v1',
				route: 'change-password',
				showCondition: !!websiteSettings?.login_and_signup_section_visibility,
			},
			{
				id: '/user-settings/change-profile-picture',
				label: 'user_settings.change_profile_picture',
				route: 'change-profile-picture',
				showCondition: !isSiteEmployer,
			},
			{
				id: '/user-settings/change-security-settings',
				label: 'technical_settings.security_settings_v1',
				route: 'change-security-settings',
				showCondition: !websiteSettings.enable_multi_factor_authentication_through_email,
			},
			{
				id: '/user-settings/change-privacy-settings',
				label: 'technical_settings.privacy_settings',
				route: 'change-privacy-settings',
				showCondition: userType === USER_TYPES.JOB_SEEKER,
			},
			{
				id: '/user-settings/integration-settings',
				label: 'user_settings.integration_settings',
				route: 'integration-settings',
				showCondition: userType === USER_TYPES.ADMIN && !!websiteSettings?.microsoft_settings?.enabled,
			},
			{
				id: '/user-settings/update-employer-profile',
				label: 'user_settings.update_profile',
				route: 'update-employer-profile',
				showCondition: isSiteEmployer,
			},
			{
				id: '/user-settings/login-activity',
				label: 'user_settings.login_activity',
				route: 'login-activity',
				showCondition: true,
			},
		];
	}
}
