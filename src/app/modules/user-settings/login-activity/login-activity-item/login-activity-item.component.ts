import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Session } from '@modules/user-settings/user-settings.models';
import { UserSettingsService } from '@modules/user-settings/user-settings.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-login-activity-item',
	templateUrl: './login-activity-item.component.html',
	styleUrls: ['./login-activity-item.component.scss'],
})
export class LoginActivityItemComponent {
	@Input() session!: Session;
	@Input() showBorder = true;
	@Output() logout = new EventEmitter<void>();

	constructor(private translateService: TranslateService, private userSettingsService: UserSettingsService) {}

	get isActiveSession(): boolean {
		return this.session?.status === 'active';
	}

	get isCurrentSession(): boolean {
		return this.session?.is_current;
	}

	logoutSession(): void {
		this.userSettingsService.openLogoutModal({
			title: this.translateService.instant('user_settings.logout_modal_title'),
			body: this.translateService.instant('user_settings.logout_modal_body'),
			submitLabel: this.translateService.instant('user_settings.logout'),
			onConfirm: () => this.logout.emit(),
		});
	}
}
