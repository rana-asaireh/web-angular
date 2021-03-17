import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-application-stages',
	templateUrl: './application-stages.component.html',
	styleUrls: ['./application-stages.component.scss'],
})
export class ApplicationStagesComponent implements OnInit {
	@Input() jobItem = { stage: 'application' };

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

	constructor() {}

	ngOnInit(): void {}

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: any) => {
			return this.jobItem.stage === stage.name;
		});
	}

	stepSelected(step: number): void {
		console.log(step);
	}
}
