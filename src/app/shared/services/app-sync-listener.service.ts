import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GlobalSyncService } from './global-sync.service';
import { AuthService } from '@modules/auth/auth.service';

@Injectable({
	providedIn: 'root',
})
export class AppSyncListenerService {
	constructor(private router: Router, private globalSync: GlobalSyncService, private authService: AuthService) {}

	init() {
		this.globalSync.onMessage(async (type, payload) => {
			switch (type) {
				case 'auth-change':
					this.router.navigateByUrl(payload?.redirectTo ?? '/');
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
