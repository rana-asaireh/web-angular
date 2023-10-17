import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { apiPaths } from '../../api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-logo',
	templateUrl: './logo.component.html',
	styleUrls: ['./logo.component.scss'],
})
export class LogoComponent implements OnInit, OnChanges {
	@Input() clickable: boolean | string = true;
	@Input() logoUrl? = '';
	logoFullPath: any;
	constructor(private themeService: ThemeService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		// get logo on app load or update theme
		if (this.logoUrl?.length) {
			this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.logoUrl));
		} else {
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
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.logoUrl?.currentValue && this.logoUrl) {
			this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.logoUrl));
		}
	}
}
