import { Component, Input, OnInit } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { apiPaths } from '../../api-paths';

@Component({
	selector: 'hyr-logo',
	templateUrl: './logo.component.html',
	styleUrls: ['./logo.component.scss'],
})
export class LogoComponent implements OnInit {
	@Input() clickable: boolean | string = true;
	@Input() moreinfo = '';
	logoName = '';
	logoFullPath: any;
	constructor(private themeService: ThemeService) {}

	ngOnInit(): void {
		console.log(this.moreinfo);
		// get logo on app load or update theme
		this.themeService.themeObservable$.subscribe(theme => {
			if (theme && theme.logo) {
				this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', theme.logo);
			}
		});
	}
}
