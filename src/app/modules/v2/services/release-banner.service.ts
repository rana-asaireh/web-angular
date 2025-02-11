import { Injectable } from '@angular/core';
import { IS_BANNER_MESSAGE_CLOSED } from '@shared/constants/website-settings';
import { MaintenanceDetails } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Injectable({
	providedIn: 'root',
})
export class ReleaseBannerService {
	bannerMessage = '';
	currentLanguage = '';

	constructor(private currentUserService: CurrentUserService, private localStorageService: LocalStorageService) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	setMentenanceDetails({ maintenanceDetails }: { maintenanceDetails: MaintenanceDetails }): void {
		this.bannerMessage = !this.localStorageService.getLocalStorageItem(IS_BANNER_MESSAGE_CLOSED)
			? ''
			: maintenanceDetails?.message?.[this.currentLanguage] || '';
	}

	updateBannerVisibility(): void {
		this.bannerMessage = '';
		this.localStorageService.setLocalStorageItem(IS_BANNER_MESSAGE_CLOSED, 'true');
	}
}
