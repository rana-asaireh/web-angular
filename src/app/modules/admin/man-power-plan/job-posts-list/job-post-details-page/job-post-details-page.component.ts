import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Location } from '@angular/common';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-job-post-details-page',
	templateUrl: './job-post-details-page.component.html',
	styleUrls: ['./job-post-details-page.component.scss'],
})
export class JobPostDetailsPageComponent implements OnInit {
	jobPost!: JobPost;

	constructor(private route: ActivatedRoute, private location: Location) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			const jobPostStr = params.get('jobPost');
			this.jobPost = JSON.parse(jobPostStr ? jobPostStr : '') as JobPost;
		});
	}

	goBack(): void {
		this.location.back();
	}
}
