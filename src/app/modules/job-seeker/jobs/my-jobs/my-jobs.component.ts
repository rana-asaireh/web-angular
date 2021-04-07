import { Component, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { Stage } from '@shared/models/stage.model';
import { JobsService } from '../services/jobs.service';

@Component({
	selector: 'hyr-my-jobs',
	templateUrl: './my-jobs.component.html',
	styleUrls: ['./my-jobs.component.scss'],
})
export class MyJobsComponent implements OnInit {
	constructor(private jobsService: JobsService) {}

	myJobsList: Applicant[] = [];
	stages: Stage[] = [];

	ngOnInit(): void {
		this.loadMyJobs();
		this.loadStages();
	}

	loadMyJobs(): void {
		this.jobsService.getJobs().subscribe(data => {
			this.myJobsList = data;
		});
	}

	loadStages(): void {
		this.jobsService.getStagesList().subscribe(data => {
			this.stages = data;
		});
	}
}
