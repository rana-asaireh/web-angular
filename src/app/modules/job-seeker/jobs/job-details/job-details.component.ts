import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
import { apiPaths } from '@shared/api-paths';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';

@Component({
	selector: 'hyr-job-details',
	templateUrl: './job-details.component.html',
	styleUrls: ['./job-details.component.scss'],
})
export class JobDetailsComponent implements OnInit {
	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private route: ActivatedRoute,
		public router: Router,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
	) {}
	mainInfoList: any[] = [];
	jobId: string | null = '';
	jobStatus = 'pending';
	isLoading = false;
	jobDetails!: JobPostGETModel;
	apiPaths = apiPaths;
	type = '';
	iconUrl = '';
	showShareButton = false;

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('id') as string;
			this.getJobDetails(this.jobId);
		});
		// show the share button if it was on public pages, not jop seeker
		this.showShareButton = !this.currentUserService.isCurrentUserLoggedIn();
	}

	getJobDetails(id: null | string): any {
		this.jobSeekerJobsService.getJobDetails(id).subscribe(
			(data: any) => {
				this.jobDetails = data as JobPostGETModel;

				this.jobSeekerJobsService.resetMainInfoArray();

				if (data.extra_details) {
					// generate main job info details
					[
						'sector',
						'functional_area',
						'experience_level',
						'years_of_experience',
						'monthly_salary_range',
						'minimum_education',
						'languages',
						'gender',
						'job_type',
						'joining_date',
						'driving_license',
						'marital_status',
					].forEach(value => {
						this.jobSeekerJobsService.generateMainInfoData(value, data.extra_details, data.preferable);
					});

					this.getMainInfoList();
				}
			},
			() => {},
		);
	}

	getMainInfoList(): void {
		this.mainInfoList = [];
		this.jobSeekerJobsService.getMainInfoList().then((data: any) => {
			this.mainInfoList = data;
		});
	}

	applyJob(): void {
		// if it contains job-seeker, then we are authenticated and we are on job seeker account
		if (this.router.url.includes('job-seeker')) {
			this.isLoading = true;
			this.jobSeekerJobsService.applyForJob(this.jobId).subscribe(
				() => {
					this.jobDetails.applied = true;
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
		} else {
			const urlTree = this.router.createUrlTree(['/auth'], {
				queryParams: {
					returnUrl: `/job-seeker/jobs/details/${this.jobId}`,
				},
				queryParamsHandling: 'merge',
			});
			this.router.navigateByUrl(urlTree.toString());
		}
	}

	openSocialSharePopup(): void {
		const modal = this.modalService.open(SocialButtonsComponent);
		modal.componentInstance.url = window.location.href;
		modal.result.then(() => {}).catch(() => {});
	}
}
