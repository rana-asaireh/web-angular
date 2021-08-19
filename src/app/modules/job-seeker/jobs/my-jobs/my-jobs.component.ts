import { Component, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobsService } from '../services/jobs.service';
@Component({
	selector: 'hyr-my-jobs',
	templateUrl: './my-jobs.component.html',
	styleUrls: ['./my-jobs.component.scss'],
})
export class MyJobsComponent implements OnInit {
	myJobsList: Applicant[] = [];

	constructor(private jobsService: JobsService, private userService: CurrentUserService) {}

	ngOnInit(): void {
		this.loadMyJobs();
	}

	loadMyJobs(): void {
		this.jobsService.getMyJobs(this.userService.getUserData().user._id).subscribe(data => {
			this.myJobsList = data;
		});
	}
}
