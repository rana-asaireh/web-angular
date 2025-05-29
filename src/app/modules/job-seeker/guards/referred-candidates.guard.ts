import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { JobSeekerJobsService } from '../jobs/job-seeker-jobs.service';

@Injectable({
	providedIn: 'root',
})
export class ReferredCandidatesGuard implements CanActivate {
	constructor(public jobSeekerJobsService: JobSeekerJobsService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return this.jobSeekerJobsService.shouldDisplayReferredCandidates();
	}
}
