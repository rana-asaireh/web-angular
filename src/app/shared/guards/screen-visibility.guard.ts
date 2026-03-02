import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isScreenVisible } from '@shared/utilities/screen-visibility.util';

/**
 * Generic screen-visibility guard.
 *
 * Usage in route config:
 * ```
 * {
 *   path: 'dashboard',
 *   canActivate: [ScreenVisibilityGuard],
 *   data: { screenKey: 'dashboard' }
 * }
 * ```
 *
 * For sub-screen checks:
 * ```
 * {
 *   path: 'interviews',
 *   canActivate: [ScreenVisibilityGuard],
 *   data: { screenKey: 'interviews_screen', parentScreenKey: 'job' }
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class ScreenVisibilityGuard implements CanActivate {
	constructor(private websiteSettingsService: WebsiteSettingsService, private router: Router) {}

	canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
		const screenVisibility = this.websiteSettingsService.getWebsiteSettings()?.screen_visibility;
		const screenKey: string | undefined = route.data?.screenKey;

		if (!screenKey) {
			return true;
		}

		if (isScreenVisible({ screenVisibility, key: screenKey })) {
			return true;
		}

		return this.router.parseUrl('/admin/no-permission');
	}
}
