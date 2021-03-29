import { Component, OnInit } from '@angular/core';
import { JobsService } from '../services/jobs.service';

@Component({
	selector: 'hyr-my-jobs',
	templateUrl: './my-jobs.component.html',
	styleUrls: ['./my-jobs.component.scss'],
})
export class MyJobsComponent implements OnInit {
	constructor(private jobsService: JobsService) {}

	myJobsList = [
		{ stage: 'shortlisted' },
		{ stage: 'interview' },
		{ stage: 'test' },
		{ stage: 'selected' },
		{ stage: 'under offer' },
	];

	ngOnInit(): void {
		this.loadJobs();
	}

	loadJobs(): void {
		this.jobsService.getJobs().subscribe(data => {
			console.log(data);
		});
	}
}
