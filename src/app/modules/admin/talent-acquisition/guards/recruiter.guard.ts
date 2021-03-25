import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, UrlTree } from '@angular/router';
import { JobPost } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { JobPostListService } from '../../man-power-plan/job-posts-list/job-post-list.service';

@Injectable({
	providedIn: 'root',
})
export class RecruiterGuard implements CanActivate {
	recruiters: any[] = [];
	canAccess = false;
	constructor(private currentUserService: CurrentUserService, private jobPostListService: JobPostListService) {}
	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (!this.currentUserService.hasFixedRole('recruiter') || this.currentUserService.isSuperAdmin()) {
			return true;
		}

		// if the user is a recruiter, check if they are a recruiter of this job
		const jobId = route.params.jobId;
		return this.jobPostListService
			.getJobPostById(jobId)
			.toPromise()
			.then((data: JobPost) => {
				this.recruiters = data.basic_details.recruiters;
				console.log(this.recruiters);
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
}
