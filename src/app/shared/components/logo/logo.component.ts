import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { apiPaths } from '../../api-paths';

@Component({
	selector: 'hyr-logo',
	templateUrl: './logo.component.html',
	styleUrls: ['./logo.component.scss'],
})
export class LogoComponent implements OnInit, OnChanges {
	@Input() clickable: boolean | string = true;
	@Input() logoUrl? = '';
	@Input() loadDefaultLogo = false;
	failedToLoadImage = false;
	logoName = '';
	logoFullPath: any = undefined;
	constructor(private themeService: ThemeService) {}
	ngOnChanges(): void {
		this.loadImage();
	}

	ngOnInit(): void {
		// get logo on app load or update theme
		this.loadImage();
	}

	loadImage() {
		if (this.logoUrl?.length) {
			this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.logoUrl));
		} else if (this.loadDefaultLogo) {
			this.themeService.themeObservable$.subscribe(theme => {
				if (theme && theme.logo) {
					this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(theme.logo));
				}
			});
		}
	}
}
