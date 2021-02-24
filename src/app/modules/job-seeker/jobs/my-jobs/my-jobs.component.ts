import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-my-jobs',
	templateUrl: './my-jobs.component.html',
	styleUrls: ['./my-jobs.component.scss'],
})
export class MyJobsComponent implements OnInit {
	constructor() {}

	myJobsList = [
		{ stage: 'shortlisted' },
		{ stage: 'interview' },
		{ stage: 'test' },
		{ stage: 'selected' },
		{ stage: 'under offer' },
	];

	ngOnInit(): void {}
}
