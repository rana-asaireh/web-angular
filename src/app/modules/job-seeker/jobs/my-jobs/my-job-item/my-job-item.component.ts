import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-my-job-item',
	templateUrl: './my-job-item.component.html',
	styleUrls: ['./my-job-item.component.scss'],
})
export class MyJobItemComponent implements OnInit {
	constructor() {}

	@Input() jobItem = { stage: 'shortlisted' };
	public isCollapsed = true;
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

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: any) => {
			return this.jobItem.stage === stage.name;
		});
	}

	ngOnInit(): void {}
}
