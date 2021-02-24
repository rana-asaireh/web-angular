import { Component, OnInit } from '@angular/core';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';

@Component({
	selector: 'hyr-all-jobs',
	templateUrl: './all-jobs.component.html',
	styleUrls: ['./all-jobs.component.scss'],
})
export class AllJobsComponent implements OnInit {
	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private toastService: ToastService,
		private translate: TranslateService,
	) {}
	jobPosts: any = [];
	ngOnInit(): void {
		this.getJobsList();
	}

	getJobsList(): any {
		this.jobSeekerJobsService.getJobsList().subscribe(
			(data: any) => {
				console.log(data);
				this.jobPosts = data.docs;
			},
			() => {
				this.toastService.show(this.translate.instant('job_seeker.error_in_jobs_fetching'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
