import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-my-job-item',
	templateUrl: './my-job-item.component.html',
	styleUrls: ['./my-job-item.component.scss'],
})
export class MyJobItemComponent implements OnInit {
	constructor() {}

	public isCollapsed = true;
	activeStage = 'shortlisted';
	stages = [
		{ name: 'application' },
		{ name: 'reviewed' },
		{ name: 'shortlisted' },
		{ name: 'shared' },
		{ name: 'interview' },
		{ name: 'test' },
		{ name: 'selected' },
		{ name: 'under offer' },
		{ name: 'hired' },
		{ name: 'on boarding' },
		{ name: 'unsuccessful' },
	];
	myJobsList = [{ stage: '' }];

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: any) => {
			return this.activeStage === stage.name;
		});
	}

	ngOnInit(): void {}
}
