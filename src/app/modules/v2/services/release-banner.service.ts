import { Injectable } from '@angular/core';
import { IS_BANNER_MESSAGE_CLOSED } from '@shared/constants/website-settings';
import { MaintenanceDetailsMessage } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Injectable({
	providedIn: 'root',
})
export class MaintenanceBannerService {
	bannerMessage = '';
	currentLanguage = '';

	constructor(private currentUserService: CurrentUserService, private localStorageService: LocalStorageService) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	setMentenanceDetails({ message }: { message: MaintenanceDetailsMessage }): void {
		this.bannerMessage = this.localStorageService.getLocalStorageItem(IS_BANNER_MESSAGE_CLOSED)
			? ''
			: message?.[this.currentLanguage] || '';
	}

	closeBanner(): void {
		this.bannerMessage = '';
		this.localStorageService.setLocalStorageItem(IS_BANNER_MESSAGE_CLOSED, 'true');
	}
}
