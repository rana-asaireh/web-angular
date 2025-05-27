import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class ReferredCandidatesGuard implements CanActivate {
	constructor(private websiteSettingsService: WebsiteSettingsService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return !!!this.websiteSettingsService.getWebsiteSettings()?.hide_referred_candidates_from_candidate_side;
	}
}
