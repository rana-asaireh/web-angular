import { Component, Input, OnInit } from '@angular/core';
import { APPLICATION_STAGES } from '@shared/constants';

@Component({
	selector: 'hyr-application-stages',
	templateUrl: './application-stages.component.html',
	styleUrls: ['./application-stages.component.scss'],
})
export class ApplicationStagesComponent implements OnInit {
	@Input() jobItem = { stage: 'application' };

	stages: { name: string }[] = APPLICATION_STAGES;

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
