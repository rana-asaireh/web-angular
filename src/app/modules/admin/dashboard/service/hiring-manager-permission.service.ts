import { Injectable } from '@angular/core';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class HiringManagerPermissionService {
	showApplicationsByHiringManager = false;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.showApplicationsByHiringManager = data.show_applications_by_hiring_manager;
		});
	}

	hiringManagerPermission(job_id: number = 0, applicant_id: string = '') {
		if (
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SHOW_PROFILE) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isRecruiter()
		) {
			return `/admin/talent-acquisition/application-details/${applicant_id}`;
		} else if (this.showApplicationsByHiringManager && this.currentUserService.isHiringManager()) {
			return `/admin/talent-acquisition/application/${job_id}`;
		}
		return `admin/man-power-plan/published-jobs`;
	}
}
