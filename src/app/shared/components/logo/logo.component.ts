import { Component, Input, OnInit } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { apiPaths } from '../../api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-logo',
	templateUrl: './logo.component.html',
	styleUrls: ['./logo.component.scss'],
})
export class LogoComponent implements OnInit {
	@Input() clickable: boolean | string = true;
	@Input() logoUrl? = '';
	@Input() loadDefaultLogo = true;
	@Input() offline = false;
	failedToLoadImage = false;
	logoFullPath: any = undefined;
	currentLanguage = '';

	constructor(
		private themeService: ThemeService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private websiteSettingService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.loadImage();
	}

	navigate(event: MouseEvent, isClickable: boolean | string): void {
		if (isClickable && isClickable !== 'false') {
			const { logo_redirect_url } = this.websiteSettingService.getWebsiteSettings();
			this.currentLanguage = this.currentUserService.getCurrentLanguage();
			const logoRedirectUrl = logo_redirect_url?.replace('${Language}', this.currentLanguage);
			logo_redirect_url ? window.open(logoRedirectUrl, '_blank') : this.router.navigate(['/']);
		} else {
			event.preventDefault();
		}
	}
	loadImage() {
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		if (this.logoUrl?.length) {
			if (this.offline) {
				this.logoFullPath = this.logoUrl;
			} else {
				this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.logoUrl));
			}
		} else if (this.loadDefaultLogo) {
			this.themeService.themeObservable$.subscribe(theme => {
				if (theme && theme.logo) {
					this.logoFullPath = apiPaths.files.getFile.replace(
						'{file_key}',
						encodeURIComponent(theme.logo?.translations?.[language] || theme.logo?.logo),
					);
				}
			});
		}
	}
}
