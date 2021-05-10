import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-application-stages',
	templateUrl: './application-stages.component.html',
	styleUrls: ['./application-stages.component.scss'],
})
export class ApplicationStagesComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() stages: Stage[] = [];

	constructor() {}

	ngOnInit(): void {}

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: any) => {
			return this.application.current_stage.stage.name === stage.name;
		});
	}

	stepSelected(step: number): void {
		console.log(step);
	}
}
