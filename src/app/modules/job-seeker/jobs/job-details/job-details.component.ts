import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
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
	) {}
	jobDetails!: JobPostGETModel;
	jobId: string | null = '';

	encodeURIComponent = encodeURIComponent;
	currentUserLanguage = '';

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('id') as string;
			this.getJobDetails(this.jobId);
		});

		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	getJobDetails(id: null | string): any {
		this.jobSeekerJobsService.getJobDetails(id).subscribe(
			(data: any) => {
				this.jobDetails = data as JobPostGETModel;
			},
			() => {},
		);
	}
}
