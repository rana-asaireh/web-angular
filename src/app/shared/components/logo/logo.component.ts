import { Component, OnInit } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { apiPaths } from '../../api-paths';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
	selector: 'hyr-logo',
	templateUrl: './logo.component.html',
	styleUrls: ['./logo.component.scss'],
})
export class LogoComponent implements OnInit {
	logoName = '';
	logoFullPath: any;
	constructor(private themeService: ThemeService, private sanitizer: DomSanitizer) {
	}

	ngOnInit(): void {
		// get logo on app load or update theme
		this.themeService.themeObservable$.subscribe(theme => {
			if (theme && theme.logo) {
				this.themeService.loadLogo(theme.logo).subscribe(response => {
					console.log(theme.logo)
					this.logoFullPath = this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(response));
				});
			}
		});
	}
}
