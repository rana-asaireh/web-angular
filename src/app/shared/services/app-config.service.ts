import { Injectable } from '@angular/core';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';

import { Theme } from '../models/theme.model';

@Injectable({
	providedIn: 'root',
})
export class AppConfigService {
	constructor(private themeService: ThemeService) {}

	loadTheme(): any {
		this.themeService.getTheme().subscribe(
			data => {
				// apply theme the app
				this.themeService.applyTheme(data as Theme);
			},
			() => {},
		);
	}
}
