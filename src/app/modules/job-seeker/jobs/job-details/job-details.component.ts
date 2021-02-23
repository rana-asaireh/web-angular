import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-details',
	templateUrl: './job-details.component.html',
	styleUrls: ['./job-details.component.scss'],
})
export class JobDetailsComponent implements OnInit {
	mainInfo = [
		{ title: 'sector', value: 'IT Services' },
		{ title: 'functional area', value: 'Production' },
		{ title: 'experience level', value: 'Senior Level' },
		{ title: 'education requirement', value: '' },
		{ title: 'job type', value: 'Full-Time' },
		{ title: 'department', value: 'N/A' },
	];
	constructor() {}

	ngOnInit(): void {}
}
