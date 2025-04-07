import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, UrlTree } from '@angular/router';
import { JobPost, JobPostHiringManager } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { JOB_STATUS } from '@shared/constants/jobs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class AccessGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		public websiteSettingsService: WebsiteSettingsService,
	) {}
	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (route.params.jobId) {
			// if this is the application list get the job
			return this.checkInJob(route.params.jobId);
		} else if (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST)
		) {
			return true;
		}
		if (route.params.applicationId) {
			// Recruter with job post assigned to him and superadmin are allowed to see the job application
			// hiring manager is not allowed to viewed the job application
			return this.checkInApplication();
		}
		// if we reach here, the user does not have access to this page
		return false;
	}

	checkInJob(jobId: string): Observable<boolean> {
		return this.talentAcquisitionService.getJobPostById({ id: jobId }).pipe(
			map((data: JobPost) => {
				if (!this.checkJobIfPublished(data.latest_status?.status?.name)) {
					return false;
				}
				if (
					this.currentUserService.isSuperAdmin() ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST)
				) {
					return true;
				}

				return (
					this.checkRecruiters(data.basic_details.recruiters) ||
					(this.websiteSettingsService.getWebsiteSettings()?.show_applications_by_hiring_manager &&
						this.checkHiringManagers(data.basic_details.hiring_managers))
				);
			}),
		);
	}

	checkJobIfPublished(status: string): boolean {
		return [
			JOB_STATUS.PUBLISHED_ACTIVE,
			JOB_STATUS.PUBLISHED_CANCELLED,
			JOB_STATUS.PUBLISHED_EXPIRED,
			JOB_STATUS.PUBLISHED_ON_HOLD,
			JOB_STATUS.PUBLISHED_CLOSED,
		].includes(status);
	}

	checkInApplication(): boolean {
		return this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER);
	}

	checkRecruiters(recruiters: any[]): boolean {
		// if the user is a recruiter check if they are assigned for this job or has permission to see all jobs
		if (
			!recruiters.length ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_RECRUITER_CAN_SEE_ALL_JOBS)
		) {
			// if no recruiters assigned or the recruiter has permission to see all jobs, allow recruiters to access
			return true;
		}
		const rec = recruiters.find(recruiter => {
			return (recruiter._id ? recruiter._id : recruiter) === this.currentUserService.getUserData().user._id;
		});
		if (rec) {
			return true;
		}
		// if we reach here, the user does not have access to this page
		return false;
	}

	checkHiringManagers(hiringManagers: JobPostHiringManager[]): boolean {
		if (this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER)) {
			// if the user is a hiring manager check if they are assigned for this job
			if (!hiringManagers.length) {
				// if no recruiters assigned, allow all recruiters to access
				return true;
			}
			return hiringManagers.some(({ admins }) => {
				return admins.some(({ _id }) => _id === this.currentUserService.getUserData().user._id);
			});
		}
		// if we reach here, the user does not have access to this page
		return false;
	}
}
