import { Injectable, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { JobPost } from '@shared/models/job-post-item.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Injectable({
	providedIn: 'root',
})
export class JobDetailsService {
	@Input() jobPost!: JobPost;

	constructor(
		private localStorageService: LocalStorageService,
		private route: ActivatedRoute,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	routeToJobDetails(websiteSettings: WebsiteSettings, jobPostId: string): void {
		if (
			websiteSettings?.show_full_job_details &&
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER)
		) {
			this.openJobPostSubmit(jobPostId);
		} else {
			this.jobRequisitionsSentShowDetails(jobPostId);
		}
	}

	jobRequisitionsSentShowDetails(jobPostId: string): void {
		this.setPathToLocalStorage();
		this.router.navigate([`admin/man-power-plan/details`, { jobPostId }]);
	}

	setPathToLocalStorage(): void {
		const queryParams = this.route.snapshot.queryParams;
		this.localStorageService.setLocalStorageItem('path', location.pathname);
		this.localStorageService.setLocalStorageItem('queryParams', JSON.stringify(queryParams));
	}

	openJobPostSubmit(jobPostId: string): void {
		this.setPathToLocalStorage();
		this.router.navigate([`/admin/man-power-plan/edit-vacancy/${jobPostId}`]);
	}
}
