import { Injectable } from '@angular/core';
import { USER_TYPES } from '@shared/constants/users';
import { SubscriptionExpiry } from '@shared/models/subscription-expiry.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class SubscriptionExpiryService {
	private readonly allowedUserTypes = [USER_TYPES.ADMIN, USER_TYPES.SYSTEM];

	constructor(private currentUserService: CurrentUserService) {}

	shouldShowSubscriptionExpiry(data?: SubscriptionExpiry): boolean {
		if (!data?.enable_expired_system || !data?.notification_enabled) {
			return false;
		}

		const userType = this.currentUserService.getUserType();
		if (this.allowedUserTypes.includes(userType)) {
			return true;
		}

		return this.currentUserService.hasAnyRequiredRole({ roles: data.roles });
	}
}
