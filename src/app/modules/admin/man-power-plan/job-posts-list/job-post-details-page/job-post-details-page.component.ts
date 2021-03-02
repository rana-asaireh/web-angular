import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Location } from '@angular/common';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../job-post-list.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-job-post-details-page',
	templateUrl: './job-post-details-page.component.html',
	styleUrls: ['./job-post-details-page.component.scss'],
})
export class JobPostDetailsPageComponent implements OnInit {
	jobPost!: JobPost;
	id = '';
	units: { unitName: string; levelName: string }[] = [];

	constructor(
		private route: ActivatedRoute,
		private location: Location,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('jobPostId') as string;
			this.loadJobPost();
		});
	}

	loadJobPost(): void {
		this.jobPostListService.getJobPostById(this.id).subscribe(
			(data: any) => {
				this.jobPost = data as JobPost;
				for (const unit of data.basic_details.org_structure_units) {
					this.units.push({ unitName: unit.name, levelName: unit.level.name });
				}
				console.log(this.units);
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	goBack(): void {
		this.location.back();
	}

	addFullDetails(): void {}
}
