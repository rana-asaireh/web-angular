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
	logoName: string = '';
	logoFullPath: any;
	constructor(private themeService: ThemeService, private sanitizer: DomSanitizer) {
		this.themeService.settingsObservable.subscribe(theme => {
			this.themeService.loadLogo(theme.logo || theme.fileName).subscribe(response => {
				this.logoFullPath = this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(response));
			});
		});
	}

	ngOnInit(): void {}
}
