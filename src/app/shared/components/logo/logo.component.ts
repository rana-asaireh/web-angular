import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { apiPaths } from '../../api-paths';

@Component({
	selector: 'hyr-logo',
	templateUrl: './logo.component.html',
	styleUrls: ['./logo.component.scss'],
})
export class LogoComponent implements OnInit {
	@Input() clickable: boolean | string = true;
	@Input() logoUrl? = '';
	@Output() failedToLoadImage = new EventEmitter();
	logoName = '';
	logoFullPath: any;
	constructor(private themeService: ThemeService) {}

	ngOnInit(): void {
		// get logo on app load or update theme
		if (this.logoUrl?.length) {
			this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.logoUrl));
		} else {
			this.themeService.themeObservable$.subscribe(theme => {
				if (theme && theme.logo) {
					this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(theme.logo));
				}
			});
		}
	}
	log(error: any): void {
		console.log(error);
	}
}
