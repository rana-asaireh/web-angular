import { Component } from '@angular/core';
import { ThemeService } from './modules/admin/settings/theme/theme.service';
import { CurrentUserService } from './shared/services/current-user/current-user.service';
@Component({
	selector: 'hyr-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
})
export class AppComponent {
	constructor(private currentUserService: CurrentUserService, private themeService: ThemeService) {}
	switchLanguage(): void {
		const currentLanguage = this.currentUserService.getCurrentLanguage();
		this.currentUserService.switchLanguage(currentLanguage === 'ar' ? 'en' : 'ar');
	}
}
