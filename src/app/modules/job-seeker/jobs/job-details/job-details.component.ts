import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';

@Component({
	selector: 'hyr-job-details',
	templateUrl: './job-details.component.html',
	styleUrls: ['./job-details.component.scss'],
})
export class JobDetailsComponent implements OnInit {
	constructor(private activatedRoute: ActivatedRoute, private jobSeekerJobsService: JobSeekerJobsService) {}

	mainInfo = [
		{ title: 'sector', value: 'IT Services' },
		{ title: 'functional area', value: 'Production' },
		{ title: 'experience level', value: 'Senior Level' },
		{ title: 'education requirement', value: '' },
		{ title: 'job type', value: 'Full-Time' },
		{ title: 'department', value: 'N/A' },
	];
	jobId: string | null = '';
	jobDetails = {};

	ngOnInit(): void {
		this.getJobDetails();
	}

	getJobDetails(): any {
		this.jobSeekerJobsService.getJobDetails(this.activatedRoute.snapshot.paramMap.get('id')).subscribe(
			(data: any) => {
				console.log(data);
				this.jobDetails = data;
			},
			() => {},
		);
	}
}
