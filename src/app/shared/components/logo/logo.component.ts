import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { apiPaths } from '../../api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-logo',
	templateUrl: './logo.component.html',
	styleUrls: ['./logo.component.scss'],
})
export class LogoComponent implements OnChanges, OnInit {
	@Input() clickable: boolean | string = true;
	@Input() logoUrl? = '';
	@Input() loadDefaultLogo = false;
	failedToLoadImage = false;
	logoName = '';
	ngOnChangedCalled = false;
	logoFullPath: any = undefined;
	constructor(private themeService: ThemeService, private currentUserService: CurrentUserService) {}
	ngOnChanges(): void {
		this.ngOnChangedCalled = true;
		this.loadImage();
	}
	ngOnInit(): void {
		// To Handle case where no inputs sent to logo component such as Evaluation Form
		if (!this.ngOnChangedCalled) {
			this.loadDefaultLogo = true;
			this.loadImage();
		}
	}

	loadImage() {
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		if (this.logoUrl?.length) {
			this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.logoUrl));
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
