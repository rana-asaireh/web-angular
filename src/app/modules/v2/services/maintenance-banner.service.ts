import { Injectable } from '@angular/core';
import { IS_BANNER_MESSAGE_CLOSED } from '@shared/constants/alert';
import { MaintenanceDetailsMessage } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Injectable({
	providedIn: 'root',
})
export class MaintenanceBannerService {
	maintenanceBannerMessage = '';
	currentLanguage = '';

	constructor(private currentUserService: CurrentUserService, private localStorageService: LocalStorageService) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	setMaintenanceDetails({ message }: { message: MaintenanceDetailsMessage }): void {
		this.maintenanceBannerMessage = this.localStorageService.getLocalStorageItem(IS_BANNER_MESSAGE_CLOSED)
			? ''
			: message?.[this.currentLanguage] || '';
	}

	closeBanner(): void {
		this.maintenanceBannerMessage = '';
		this.localStorageService.setLocalStorageItem(IS_BANNER_MESSAGE_CLOSED, 'true');
	}

	updateMaintenanceDetailsFromWebsiteSettings({ message }: { message: MaintenanceDetailsMessage }): void {
		if (!message) {
			this.localStorageService.removeLocalStorageItem(IS_BANNER_MESSAGE_CLOSED);
		}
		this.setMaintenanceDetails({
			message,
		});
	}
}
