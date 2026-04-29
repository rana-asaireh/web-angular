import { Injectable } from '@angular/core';
import { GlobalSyncService } from './global-sync.service';
import { AuthService } from '@modules/auth/auth.service';

@Injectable({
	providedIn: 'root',
})
export class AppSyncListenerService {
	constructor(private authService: AuthService, private globalSync: GlobalSyncService) {}

	init() {
		this.globalSync.onMessage(async (type, payload) => {
			switch (type) {
				case 'auth-change':
					const { redirectTo = '/' } = payload;
					this.authService.handleHybridRedirect({ redirectPath: redirectTo });
					break;

				case 'locale-change': {
					location.reload();
					break;
				}
			}
		});
	}
}
