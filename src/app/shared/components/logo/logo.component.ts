import { Component, Input, OnInit } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer } from '@angular/platform-browser';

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
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
	) {}

	ngOnInit(): void {
		this.loadImage();
	}

	navigate(event: MouseEvent, isClickable: boolean | string): void {
		if (isClickable && isClickable !== 'false') {
			const { logo_redirect_url } = this.websiteSettingService.getWebsiteSettings();
			const language = this.currentUserService.getCurrentLanguage();
			const logoRedirectUrl = logo_redirect_url?.replace('${Language}', language);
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
				this.filesService.getFile(this.logoUrl).subscribe(res => {
					const objectURL = URL.createObjectURL(res);
					this.logoFullPath = this.sanitizer.bypassSecurityTrustUrl(objectURL);
				});
			}
		} else if (this.loadDefaultLogo) {
			this.themeService.themeObservable$.subscribe(theme => {
				if (theme && theme.logo) {
					this.filesService
						.getFile(theme.logo?.translations?.[language] || theme.logo?.logo)
						.subscribe(res => {
							const objectURL = URL.createObjectURL(res);
							this.logoFullPath = this.sanitizer.bypassSecurityTrustUrl(objectURL);
						});
				}
			});
		}
	}
}
