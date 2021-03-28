import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, UrlTree } from '@angular/router';
import { JobPost } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';

@Injectable({
	providedIn: 'root',
})
export class RecruiterGuard implements CanActivate {
	recruiters: any[] = [];
	canAccess = false;
	constructor(
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}
	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this.currentUserService.isSuperAdmin()) {
			return true;
		} else if (this.currentUserService.hasFixedRole('recruiter')) {
			// if the user is a recruiter, check if they are a recruiter of this job
			if (route.params.jobId) {
				// if this is the application list, get the job and check if this is the recruiter of the job
				return this.checkRecruiterInJob(route.params.jobId);
			} else if (route.params.applicationId) {
				// if this is the application details, get the application and check if this is the recruiter of the job
				return this.checkRecruiterInApplication(route.params.applicationId);
			}
		} else if (this.currentUserService.hasFixedRole('hiring_manager')) {
			// if the user is a hiring manager, check if they are a hiring manager of this job
			if (route.params.jobId) {
				// if this is the application list, get the job and check if this is the hiring manager of the job
				return this.checkHiringManagerInJob(route.params.jobId);
			} else if (route.params.applicationId) {
				// if this is the application details, get the application and check if this is the hiring manager of the job
				return this.checkHiringManagerInApplication(route.params.applicationId);
			}
		}

		return false;
	}

	checkRecruiterInJob(jobId: string): Promise<boolean> {
		return this.talentAcquisitionService
			.getJobPostById(jobId)
			.toPromise()
			.then((data: JobPost) => {
				this.recruiters = data.basic_details.recruiters;
				if (!this.recruiters || !this.recruiters.length) {
					// if there are no recruiters for this job. any recruiter can access it and control it
					this.canAccess = true;
				} else {
					const rec = this.recruiters.find(recruiter => {
						return recruiter._id === this.currentUserService.getUserData().user._id;
					});
					if (rec) {
						this.canAccess = true;
					} else {
						this.canAccess = false;
					}
				}
				return this.canAccess;
			});
	}

	checkHiringManagerInJob(jobId: string): Promise<boolean> {
		return this.talentAcquisitionService
			.getJobPostById(jobId)
			.toPromise()
			.then((data: JobPost) => {
				const hiringMgrs = data.basic_details.hiring_managers;
				for (const hiringMgr of hiringMgrs) {
					for (const admin of hiringMgr.admins) {
						if (this.currentUserService.getUserData().user._id === admin._id) {
							return true;
						}
					}
				}

				return false;
			});
	}

	checkRecruiterInApplication(applicationId: string): Promise<boolean> {
		return this.talentAcquisitionService
			.getApplicationById(applicationId)
			.toPromise()
			.then(data => {
				this.recruiters = data.job_post.basic_details.recruiters;
				if (!this.recruiters || !this.recruiters.length) {
					// if there are no recruiters for this job. any recruiter can access it and control it
					this.canAccess = true;
				} else {
					const rec = this.recruiters.find(recruiter => {
						return recruiter === this.currentUserService.getUserData().user._id;
					});
					if (rec) {
						this.canAccess = true;
					} else {
						this.canAccess = false;
					}
				}
				return this.canAccess;
			});
	}

	checkHiringManagerInApplication(applicationId: string): Promise<boolean> {
		return this.talentAcquisitionService
			.getApplicationById(applicationId)
			.toPromise()
			.then(data => {
				const hiringMgrs = data.job_post.basic_details.hiring_managers;
				for (const hiringMgr of hiringMgrs) {
					for (const admin of hiringMgr.admins) {
						if (this.currentUserService.getUserData().user._id === admin) {
							return true;
						}
					}
				}

				return false;
			});
	}
}
