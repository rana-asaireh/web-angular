import { Component, OnInit } from '@angular/core';
import { ThemeService } from './theme.service';
import { FormGroup } from '@angular/forms';
import { ADMIN_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-theme',
	templateUrl: './theme.component.html',
	styleUrls: ['./theme.component.scss'],
})
export class ThemeComponent implements OnInit {
	isDisabled = false;
	formGroup: FormGroup = new FormGroup({});
	canUpdateTheme = false;
	canUpdateSiteSettings = false;

	constructor(
		private themeService: ThemeService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.initRoles();
	}

	initRoles(): void {
		this.canUpdateTheme = this.currentUserService.hasPermission(ADMIN_ROLES.THEME_SETTINGS_UPDATE);
		this.canUpdateSiteSettings = this.currentUserService.hasPermission(ADMIN_ROLES.WEBSITE_SETTINGS_CREATE_UPDATE);
	}

	updateTheme(themeData: any): void {
		this.isDisabled = true;

		this.themeService.updateTheme(themeData).subscribe(
			() => {
				this.isDisabled = false;
				// trigger update theme
				this.websiteSettingsService.getWebsiteSettings().subscribe(() => {});
				this.toastService.show(this.translateService.instant('settings.theme.theme_updated_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
			() => {
				this.isDisabled = false;
			},
		);
	}

	updateWebsiteSettings(websiteSettings: WebsiteSettings): void {
		this.isDisabled = true;
		this.websiteSettingsService.updateWebsiteSettings(websiteSettings).subscribe(
			() => {
				this.isDisabled = false;
				// trigger update theme
				this.websiteSettingsService.getWebsiteSettings().subscribe(() => {});
				this.toastService.show(this.translateService.instant('settings.dropdown_values.created_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
			() => {
				this.isDisabled = false;
			},
		);
	}
}
