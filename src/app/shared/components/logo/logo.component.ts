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
			event.preventDefault();
			const { logo_redirect_url } = this.websiteSettingService.getWebsiteSettings();
			if (logo_redirect_url) {
				let logoRedirectiUrl = logo_redirect_url;
				if (!logoRedirectiUrl.startsWith('http://') && !logoRedirectiUrl.startsWith('https://')) {
					logoRedirectiUrl = `https://${logoRedirectiUrl}`;
				}
				window.open(logoRedirectiUrl, '_blank');
			} else {
				this.router.navigate(['/']);
			}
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
