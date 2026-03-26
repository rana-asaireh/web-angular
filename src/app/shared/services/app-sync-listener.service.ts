import { Injectable } from '@angular/core';
import { GlobalSyncService } from './global-sync.service';
import { AuthService } from '@modules/auth/auth.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class AppSyncListenerService {
	constructor(
		private currentUserService: CurrentUserService,
		private globalSync: GlobalSyncService,
		private authService: AuthService,
	) {}

	init() {
		this.globalSync.onMessage(async (type, payload) => {
			switch (type) {
				case 'auth-change':
					this.currentUserService.handelNavigation({ route: payload?.redirectTo ?? '/' });
					break;

				case 'locale-change': {
					location.reload();
					break;
				}

				case 'user-type-change': {
					this.authService.toggleUser().subscribe();
					break;
				}

				case 'delegation-change':
					this.authService
						.switchToUsersDelegations({ delegation_user: payload?.delegationUserId })
						.subscribe();
					break;
			}
		});
	}
}
