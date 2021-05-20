import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, UrlTree } from '@angular/router';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants';
import { JobPost } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';

@Injectable({
	providedIn: 'root',
})
export class AccessGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}
	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST)
		) {
			return true;
		}
		if (route.params.jobId) {
			// if this is the application list get the job
			return this.checkInJob(route.params.jobId);
		} else if (route.params.applicationId) {
			// if this is the application details get the application
			return this.checkInApplication(route.params.applicationId);
		}
		// if we reach here, the user does not have access to this page
		return false;
	}

	checkInJob(jobId: string): Observable<boolean> {
		return this.talentAcquisitionService.getJobPostById(jobId).pipe(
			map((data: JobPost) => {
				return (
					this.checkRecruiters(data.basic_details.recruiters) ||
					this.checkHiringManagers(data.basic_details.hiring_managers)
				);
			}),
		);
	}

	checkInApplication(applicationId: string): Observable<boolean> {
		return this.talentAcquisitionService.getApplicationById(applicationId).pipe(
			map(data => {
				return this.checkRecruiters(data.job_post.basic_details.recruiters);
			}),
		);
	}

	checkRecruiters(recruiters: any[]): boolean {
		if (this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)) {
			// if the user is a recruiter check if they are assigned for this job
			if (!recruiters.length) {
				// if no recruiters assigned, allow all recruiters to access
				return true;
			}
			const rec = recruiters.find(recruiter => {
				return (recruiter._id ? recruiter._id : recruiter) === this.currentUserService.getUserData().user._id;
			});
			if (rec) {
				return true;
			}
		}
		// if we reach here, the user does not have access to this page
		return false;
	}

	checkHiringManagers(hiringManagers: any[]): boolean {
		if (this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER)) {
			// if the user is a hiring manager check if they are assigned for this job
			if (!hiringManagers.length) {
				// if no recruiters assigned, allow all recruiters to access
				return true;
			}
			return !!hiringManagers.find(hiringManager => {
				return (
					(hiringManager.admins[0] ? hiringManager.admins[0]._id : hiringManager._id) ===
					this.currentUserService.getUserData().user._id
				);
			});
		}
		// if we reach here, the user does not have access to this page
		return false;
	}
}
